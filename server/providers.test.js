/* eslint-env node */
import assert from 'node:assert/strict';
import test from 'node:test';
import { providers } from './providers.js';

async function request(url, fetchUpstream, env = { OMDB_API_KEY: 'test-movie-key', API_SPORTS_KEY: 'test-sports-key' }, method = 'GET') {
  const headers = {};
  let body;
  const response = {
    setHeader: (key, value) => { headers[key] = value; },
    end: value => { body = JSON.parse(value); },
  };
  await providers({ url, method }, response, env, fetchUpstream);
  return { status: response.statusCode, headers, body };
}

test('only the server adds movie credentials to search and detail requests', async () => {
  for (const [path, expected] of [
    ['/api/movies?s=Example&page=2', { s: 'Example', page: '2', type: 'movie' }],
    ['/api/movies?i=tt1234567', { i: 'tt1234567', plot: 'full' }],
  ]) {
    const payload = { Response: 'True', Title: 'Example' };
    const result = await request(path, async (url, options) => {
      assert.equal(url.origin, 'https://www.omdbapi.com');
      assert.deepEqual(Object.fromEntries(url.searchParams), { ...expected, apikey: 'test-movie-key' });
      assert.equal(options.redirect, 'error');
      return Response.json(payload);
    });
    assert.equal(result.status, 200);
    assert.deepEqual(result.body, payload);
  }
});

test('sports routes keep credentials in an upstream header and enforce their fixed league', async () => {
  const result = await request('/api/nba-games?date=2026-12-13', async (url, options) => {
    assert.equal(url.origin + url.pathname, 'https://v1.basketball.api-sports.io/games');
    assert.deepEqual(Object.fromEntries(url.searchParams), { date: '2026-12-13', league: '12' });
    assert.equal(options.headers['x-apisports-key'], 'test-sports-key');
    return Response.json({ response: [] });
  });
  assert.equal(result.status, 200);
  assert.deepEqual(result.body, { response: [] });
});

test('invalid input, missing credentials, and upstream errors get controlled responses', async () => {
  const unused = () => { throw new Error('Unexpected provider request'); };
  const statuses = [
    await request('/api/nba-games?date=2026-02-30', unused),
    await request('/api/movies?s=Example&apikey=client-key', unused),
    await request('/api/movies?s=Example', unused, {}),
    await request('/api/movies', unused, {}, 'POST'),
    await request('/api/other', unused),
  ];
  assert.deepEqual(statuses.map(result => result.status), [400, 400, 503, 405, 404]);

  const failure = await request('/api/movies?s=Example', () => Response.json({
    Response: 'False',
    Error: 'upstream diagnostics',
  }));
  assert.equal(failure.status, 502);
  assert.equal(failure.headers['Cache-Control'], 'no-store');
  assert.deepEqual(failure.body, { Error: 'The data provider is temporarily unavailable.' });
});
