import test from 'node:test';
import assert from 'node:assert/strict';
import { serveCatalog } from '../api/catalog.js';

async function call(query, env = {}) {
  const res = { setHeader() {}, end(body) { this.data = JSON.parse(body); } };
  await serveCatalog({ method: 'GET', url: '/api/catalog?' + query }, res, env);
  return res;
}

test('sample search and favorites work without keys', async () => {
  const { data } = await call('feed=movies&s=light');
  assert.equal(data.Search.length, 1);
  const details = await call('feed=movies&i=' + data.Search[0].imdbID);
  assert.equal(details.data.Title, 'Last Light');
  assert.ok(details.data.Plot);
});

test('both sample schedules honor the chosen day and invalid requests fail', async () => {
  for (const feed of ['football', 'basketball']) {
    const { data } = await call('feed=' + feed + '&date=2026-03-10');
    const game = data.response[0];
    assert.equal((game.fixture ?? game).date.slice(0, 10), '2026-03-10');
  }
  assert.equal((await call('feed=football')).statusCode, 400);
  assert.equal((await call('feed=other')).statusCode, 400);
});

test('mode reports availability without disclosing credentials', async () => {
  const { data } = await call('feed=mode', { OMDB_API_KEY: 'local-test' });
  assert.deepEqual(data, { movies: true, sports: false });
});

test('configured feeds forward only allowed parameters to their providers', async t => {
  const seen = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    seen.push([url, options.headers]);
    return Response.json({ response: [] });
  });
  const env = { OMDB_API_KEY: 'fixture-movies', SPORTS_API_KEY: 'fixture-games' };
  await call('feed=movies&s=copper&page=2&extra=ignored', env);
  await call('feed=basketball&date=2026-01-02', env);
  assert.equal(seen[0][0].hostname, 'www.omdbapi.com');
  assert.equal(seen[0][0].searchParams.get('page'), '2');
  assert.equal(seen[0][0].searchParams.has('extra'), false);
  assert.equal(seen[1][0].hostname, 'v1.basketball.api-sports.io');
  assert.equal(seen[1][1]['x-apisports-key'], 'fixture-games');
});
