// Public metadata is mapped to the same fields as the optional OMDb adapter.
// Cinemeta keeps its lists on a sibling host, so a redirect is followed within the same domain only.
const domain = url => new URL(url).hostname.split('.').slice(-2).join('.');

export async function publicJSON(url, redirects = 2) {
  const response = await fetch(url, { signal: AbortSignal.timeout(7500), redirect: 'manual' });
  const location = response.status >= 300 && response.status < 400 && response.headers.get('location');
  if (location && redirects > 0) {
    const next = new URL(location, url);
    if (next.protocol === 'https:' && domain(next) === domain(url)) return publicJSON(next.href, redirects - 1);
  }
  if (!response.ok) throw new Error('Catalog unavailable');
  return response.json();
}

const list = value => Array.isArray(value) ? value.join(', ') : value;

function movie(record) {
  return {
    imdbID: record.imdb_id || record.id,
    Title: record.name,
    Year: record.releaseInfo || record.year,
    Poster: record.poster || 'N/A',
    Backdrop: record.background,
    Type: 'movie',
    Plot: record.description,
    Genre: list(record.genres || record.genre),
    Director: list(record.director),
    Writer: list(record.writer),
    Actors: list(record.cast),
    Country: record.country,
    Awards: record.awards,
    Runtime: record.runtime,
    Released: record.released?.slice(0, 10),
    imdbRating: record.imdbRating,
    Trailer: record.trailers?.find(({ type, source }) => type === 'Trailer' && /^[\w-]{11}$/.test(source))?.source,
  };
}

// Ready-made lists. Without them a collection would be whatever matches one search word.
const collections = {
  trending: 'top',
  top_rated: 'imdbRating',
  action: 'top/genre=Action',
  scifi: 'top/genre=Sci-Fi',
  comedy: 'top/genre=Comedy',
  horror: 'top/genre=Horror',
  animation: 'top/genre=Animation',
  sport: 'top/genre=Sport',
};
export const isCollection = category => Object.hasOwn(collections, category);

export async function movieCatalog({ i, s, category }) {
  const base = 'https://v3-cinemeta.strem.io/';
  if (i) {
    const { meta } = await publicJSON(base + 'meta/movie/' + i + '.json');
    if (!meta?.name) throw new Error('No movie metadata');
    return { ...movie(meta), Response: 'True' };
  }
  const list = s ? 'top/search=' + encodeURIComponent(s.trim()) : collections[category];
  const { metas } = await publicJSON(base + 'catalog/movie/' + list + '.json');
  const Search = metas.filter(item => item.name && /^tt\d+$/.test(item.id)).slice(0, 40).map(movie);
  return { Search, totalResults: String(Search.length), Response: 'True' };
}
