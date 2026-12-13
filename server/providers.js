/* eslint-env node */

function movieRequest(params, key) {
  const terms = params.getAll('s');
  const ids = params.getAll('i');
  const page = params.get('page') ?? '1';
  const query = terms[0]?.trim();
  const search = terms.length === 1 && ids.length === 0 && query && query.length <= 100
    && [...params.keys()].every(name => name === 's' || name === 'page') && params.getAll('page').length <= 1
    && /^[1-9]\d{0,2}$/.test(page) && Number(page) <= 100;
  const detail = params.size === 1 && ids.length === 1 && /^tt\d{7,12}$/.test(ids[0]);
  if (!search && !detail) return null;

  const url = new URL('https://www.omdbapi.com/');
  url.search = new URLSearchParams(search
    ? { s: query, page, type: 'movie', apikey: key }
    : { i: ids[0], plot: 'full', apikey: key });
  return { url };
}

const sportsRoutes = {
  'football-fixtures': ['https://v3.football.api-sports.io/fixtures', {}, true],
  'football-standings': ['https://v3.football.api-sports.io/standings', { league: '39', season: '2024' }],
  'nba-games': ['https://v1.basketball.api-sports.io/games', { league: '12' }, true],
  'nba-standings': ['https://v1.basketball.api-sports.io/standings', { league: '12', season: '2024-2025' }],
};

function sportsRequest(route, params, key) {
  const [endpoint, filters, usesDate] = sportsRoutes[route];
  const url = new URL(endpoint);
  url.search = new URLSearchParams(filters);
  if (usesDate) {
    const dates = params.getAll('date');
    const day = dates[0] ?? '';
    const instant = new Date(day + 'T00:00:00Z');
    if (params.size !== 1 || dates.length !== 1 || !/^\d{4}-\d{2}-\d{2}$/.test(day)
      || Number.isNaN(instant.getTime()) || instant.toISOString().slice(0, 10) !== day) return null;
    url.searchParams.set('date', day);
  } else if (params.size) return null;
  return { url, headers: { 'x-apisports-key': key } };
}

export async function providers(request, response, env = process.env, fetchUpstream = fetch) {
  function send(status, payload, cache = 'no-store') {
    response.statusCode = status;
    response.setHeader('Content-Type', 'application/json; charset=utf-8');
    response.setHeader('Cache-Control', cache);
    response.end(JSON.stringify(payload));
  }

  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return send(405, { Error: 'Method not allowed.' });
  }
  const input = new URL(request.url, 'http://localhost');
  const route = input.pathname.slice('/api/'.length);
  const movies = route === 'movies';
  if (!input.pathname.startsWith('/api/') || (!movies && !Object.hasOwn(sportsRoutes, route))) {
    return send(404, { Error: 'Unknown data endpoint.' });
  }
  const key = movies ? env.OMDB_API_KEY : env.API_SPORTS_KEY;
  if (!key) return send(503, { Error: 'This data source is temporarily unavailable.' });

  const upstream = movies ? movieRequest(input.searchParams, key) : sportsRequest(route, input.searchParams, key);
  if (!upstream) return send(400, { Error: 'Invalid search parameters.' });

  try {
    const result = await fetchUpstream(upstream.url, {
      headers: upstream.headers,
      redirect: 'error',
      signal: AbortSignal.timeout(8_000),
    });
    if (!result.ok) return send(502, { Error: 'The data provider is temporarily unavailable.' });
    const data = await result.json();
    if (movies ? data?.Response === 'True' : Array.isArray(data?.response) && !Object.keys(data.errors ?? {}).length) {
      return send(200, data, movies ? 'public, s-maxage=300' : 'public, s-maxage=60');
    }
    if (movies && data?.Response === 'False' && ['Movie not found!', 'Too many results.'].includes(data.Error)) {
      return send(200, { Response: 'False', Error: data.Error });
    }
  } catch {
    // Return a generic error without exposing provider URLs or credentials.
  }
  return send(502, { Error: 'The data provider is temporarily unavailable.' });
}
