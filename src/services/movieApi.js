import axios from 'axios';
import { API_KEYS, API_URLS } from '../utils/constants';

const movieApi = axios.create({
  baseURL: API_URLS.OMDB,
  timeout: 10000,
  params: {
    apikey: API_KEYS.OMDB
  }
});

// Search movies by title
export const searchMovies = async (query, page = 1, signal) => {
  let response;
  try {
    response = await movieApi.get('/', {
      signal,
      params: {
        s: query,
        page,
        type: 'movie'
      }
    });
  } catch (error) {
    if (error.response?.data?.Error) throw new Error(error.response.data.Error);
    throw new Error('Could not reach the movie service. Please try again.');
  }
  const { data } = response;
  if (data.Response === 'False' && data.Error !== 'Movie not found!' && data.Error !== 'Too many results.') {
    throw new Error(data.Error || 'The movie service returned an error.');
  }
  return data;
};

// Get movie details by ID
export const getMovieDetails = async (imdbID, signal) => {
  try {
    const { data } = await movieApi.get('/', {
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

// Get movies by category (using popular search terms)
export const getMoviesByCategory = async (category, page = 1, signal) => {
  const categorySearchTerms = {
    trending: ['avengers', 'batman', 'spider', 'star wars', 'marvel'],
    top_rated: ['godfather', 'shawshank', 'dark knight', 'pulp fiction', 'inception'],
    action: ['fast furious', 'mission impossible', 'john wick', 'terminator'],
    comedy: ['hangover', 'anchorman', 'dumb dumber', 'step brothers'],
    horror: ['conjuring', 'halloween', 'friday 13th', 'nightmare elm']
  };

  const searchTerms = categorySearchTerms[category] || ['movie'];
  const term = searchTerms[new Date().getUTCDate() % searchTerms.length];
  return searchMovies(term, page, signal);
};

// Get popular movies (trending)
export const getTrendingMovies = async (signal) => {
  const searches = ['dune', 'batman', 'interstellar'];
  const requests = await Promise.allSettled(searches.map((term) => searchMovies(term, 1, signal)));
  const lists = requests.filter((result) => result.status === 'fulfilled').map(({ value }) => value.Search ?? []);
  if (!lists.length) throw requests[0].reason;
  const longest = Math.max(...lists.map((movies) => movies.length));
  const movies = [];
  for (let index = 0; index < longest; index += 1) {
    for (const list of lists) {
      if (list[index]) movies.push(list[index]);
    }
  }
  const uniqueMovies = [...new Map(movies.map((movie) => [movie.imdbID, movie])).values()].slice(0, 20);
  return { Search: uniqueMovies, totalResults: uniqueMovies.length };
};
