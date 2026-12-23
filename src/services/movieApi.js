import axios from 'axios';

const movieApi = axios.create({ timeout: 10000, params: { feed: 'movies' } });

async function list(params, signal) {
  let response;
  try {
    response = await movieApi.get('/api/catalog', { signal, params });
  } catch (error) {
    throw new Error(error.response?.data?.Error || 'Could not reach the movie service. Please try again.');
  }
  const { data } = response;
  if (data.Response === 'False' && data.Error !== 'Movie not found!' && data.Error !== 'Too many results.') {
    throw new Error(data.Error || 'The movie service returned an error.');
  }
  return data.Search ?? [];
}

export const searchMovies = (query, signal) => list({ s: query, page: 1, type: 'movie' }, signal);
export const getCollection = (category, signal) => list({ category }, signal);

// Get movie details by ID
export const getMovieDetails = async (imdbID, signal) => {
  try {
    const { data } = await movieApi.get('/api/catalog', {
      params: { i: imdbID, plot: 'full' },
      signal,
    });
    if (data.Response === 'True') return data;
  } catch {
    throw new Error('Failed to get movie details');
  }
  throw new Error('Movie details are unavailable');
};

// Get enhanced movie details with additional data processing
export const getEnhancedMovieDetails = async (imdbID, signal) => {
  const movie = await getMovieDetails(imdbID, signal);
  return {
    ...movie,
    Ratings: movie.Ratings || [],
    imdbRatingNum: Number.parseFloat(movie.imdbRating) || null,
    MetascoreNum: movie.Metascore === 'N/A' ? null : Number.parseInt(movie.Metascore, 10),
    Plot: movie.Plot || 'Plot information not available.',
  };
};
