import { isCollection, movieCatalog } from '../server/cinemeta.js';
import { scoreboard } from '../server/scoreboard.js';

// OMDb has no lists, only a title search, so each collection becomes a word to look for.
const searchWords = {
  trending: 'dune', top_rated: 'godfather', action: 'mission', scifi: 'star', comedy: 'hangover',
  horror: 'conjuring', animation: 'toy story', sport: 'champion',
};

export async function serveCatalog(req, res, env) {
  function send(status, data) {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(data));
  }
  if (req.method !== 'GET') return send(405, { error: 'GET required' });
  const query = Object.fromEntries(new URL(req.url, 'http://localhost').searchParams);
  const { feed, date, i, category } = query;
  let { s } = query;
  const movies = env.OMDB_API_KEY?.trim();
  const sports = env.SPORTS_API_KEY?.trim();
  if (feed === 'mode') return send(200, { movies: movies ? 'OMDb' : 'Cinemeta', sports: sports ? 'API-Sports' : 'ESPN' });

  async function fromPublic(request) {
    try {
      const data = await request;
      res.setHeader('Cache-Control', 'public, s-maxage=' + (feed === 'movies' ? 300 : 60));
      return send(200, data);
    } catch {
      return send(502, { error: 'Provider unavailable' });
    }
  }

  let url;
  const headers = {};
  if (feed === 'movies') {
    if (i ? !/^(tt\d{5,12})$/.test(i) : s === undefined ? !isCollection(category) : !s.trim() || s.length > 120) {
      return send(400, { error: 'Invalid movie request' });
    }
    if (!movies) return fromPublic(movieCatalog(query));
    s ??= searchWords[category];
    url = new URL('https://www.omdbapi.com/');
    url.search = new URLSearchParams({
      apikey: movies, ...(i ? { i, plot: 'full' } : { s, type: 'movie', page: /^([1-9]\d{0,2}|1000)$/.test(query.page) ? query.page : '1' }),
    });
  } else if (['basketball', 'football'].includes(feed) && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    if (!sports) return fromPublic(scoreboard(feed, date));
    url = new URL(feed === 'football' ? 'https://v3.football.api-sports.io/fixtures'
      : 'https://v1.basketball.api-sports.io/games');
    url.searchParams.set('date', date);
    headers['x-apisports-key'] = sports;
  } else return send(400, { error: 'Invalid feed or date' });

  try {
    const response = await fetch(url, { headers, signal: AbortSignal.timeout(8000), redirect: 'error' });
    if (!response.ok) throw new Error();
    const data = await response.json();
    if (!data.Error && !Object.keys(data.errors || {}).length) {
      res.setHeader('Cache-Control', 'public, s-maxage=300');
    }
    return send(200, data);
  } catch {
    return send(502, { error: 'Provider unavailable' });
  }
}

export default function catalog(req, res) {
  return serveCatalog(req, res, process.env);
}
