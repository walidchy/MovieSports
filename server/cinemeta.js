// Public metadata is mapped to the same fields as the optional OMDb adapter.
export async function publicJSON(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(7500), redirect: 'error' });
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
  };
}

export async function movieCatalog({ i, s }) {
  const base = 'https://v3-cinemeta.strem.io/';
  if (i) {
    const { meta } = await publicJSON(base + 'meta/movie/' + i + '.json');
    if (!meta?.name) throw new Error('No movie metadata');
    return { ...movie(meta), Response: 'True' };
  }
  const { metas } = await publicJSON(base + 'catalog/movie/top/search=' + encodeURIComponent(s.trim()) + '.json');
  const Search = metas.filter(item => item.name && /^tt\d+$/.test(item.id)).map(movie);
  return { Search, totalResults: String(Search.length), Response: 'True' };
}
