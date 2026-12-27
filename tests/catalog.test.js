import test from 'node:test';
import assert from 'node:assert/strict';
import { serveCatalog } from '../api/catalog.js';

async function call(query, env = {}) {
  const res = { setHeader() {}, end(body) { this.data = JSON.parse(body); } };
  await serveCatalog({ method: 'GET', url: '/api/catalog?' + query }, res, env);
  return res;
}

test('keyless searches and detail requests return provider records', async t => {
  const meta = { name: 'Dune', id: 'tt1160419', genres: ['Sci-Fi'], trailers: [{ type: 'Clip', source: 'clip_clip_1' }, { type: 'Trailer', source: 'n9xhJrPXop4' }] };
  t.mock.method(globalThis, 'fetch', async url => {
    assert.equal(new URL(url).hostname, 'v3-cinemeta.strem.io');
    return Response.json(url.includes('/catalog/') ? { metas: [meta] } : { meta });
  });
  const { data } = await call('feed=movies&s=Dune');
  const details = await call('feed=movies&i=' + data.Search[0].imdbID);
  assert.equal(details.data.Title, 'Dune');
  assert.equal(details.data.Genre, 'Sci-Fi');
  assert.equal(details.data.Trailer, 'n9xhJrPXop4');
});

test('collections come from ready-made lists, or a search when OMDb is configured', async t => {
  const asked = [];
  t.mock.method(globalThis, 'fetch', async url => {
    asked.push(String(url));
    return Response.json(String(url).includes('omdbapi') ? { Search: [], Response: 'True' } : { metas: [{ name: 'Rocky', id: 'tt0075148' }, { name: 'No ID' }] });
  });
  const { data } = await call('feed=movies&category=sport');
  assert.deepEqual(data.Search.map(({ Title }) => Title), ['Rocky']);
  assert.match(asked[0], /catalog\/movie\/top\/genre=Sport\.json$/);
  await call('feed=movies&category=horror', { OMDB_API_KEY: 'local-test' });
  assert.equal(new URL(asked[1]).searchParams.get('s'), 'conjuring');
  assert.equal((await call('feed=movies&category=constructor')).statusCode, 400);
});

test('best rated sorts popular films by rating, once each, and survives a failed list', async t => {
  t.mock.method(globalThis, 'fetch', async url => {
    if (url.endsWith('genre=Crime.json')) return new Response(null, { status: 503 });
    if (url.endsWith('genre=Drama.json')) return Response.json({ metas: [{ name: 'The Godfather', id: 'tt0068646', imdbRating: '9.2' }] });
    return Response.json({ metas: [
      { name: 'Not out yet', id: 'tt9999999', imdbRating: '' },
      { name: 'Dune', id: 'tt1160419', imdbRating: '8.0' },
    ] });
  });
  const { data } = await call('feed=movies&category=top_rated');
  assert.deepEqual(data.Search.map(({ Title }) => Title), ['The Godfather', 'Dune']);
});

test('a list may move to a sibling host but never to another domain', async t => {
  let target = 'https://lists.strem.io/sport.json';
  t.mock.method(globalThis, 'fetch', async url => (String(url).startsWith('https://v3-cinemeta')
    ? new Response(null, { status: 307, headers: { location: target } })
    : Response.json({ metas: [{ name: 'Rocky', id: 'tt0075148' }] })));
  assert.equal((await call('feed=movies&category=sport')).data.Search[0].Title, 'Rocky');
  target = 'https://strem.io.example.com/sport.json';
  assert.equal((await call('feed=movies&category=sport')).statusCode, 502);
});

test('keyless schedules preserve home order and hide pregame scores', async t => {
  t.mock.method(globalThis, 'fetch', async url => {
    assert.match(url, /dates=20260310$/);
    const competitors = ['away', 'home'].map(homeAway => ({ homeAway, team: { name: homeAway }, score: '0' }));
    return Response.json({ events: [{ id: 1, date: '2026-03-10', competitions: [{ competitors }],
      status: { type: { state: 'pre' } } }] });
  });
  for (const feed of ['football', 'basketball']) {
    const { data } = await call('feed=' + feed + '&date=2026-03-10');
    const game = data.response[0];
    assert.equal(game.teams.home.name, 'home');
    assert.equal(game.goals ? game.goals.home : game.scores.home.total, null);
  }
});

test('invalid requests fail and outages never produce invented data', async t => {
  t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 503 }));
  assert.equal((await call('feed=movies&s=Dune')).statusCode, 502);
  assert.equal((await call('feed=movies&i=demo-1')).statusCode, 400);
  assert.equal((await call('feed=football')).statusCode, 400);
  assert.equal((await call('feed=other')).statusCode, 400);
});

test('mode reports availability without disclosing credentials', async () => {
  const { data } = await call('feed=mode', { OMDB_API_KEY: 'local-test' });
  assert.deepEqual(data, { movies: 'OMDb', sports: 'ESPN' });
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
