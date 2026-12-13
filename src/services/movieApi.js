import axios from 'axios';

const movieApi = axios.create({
  timeout: 10000,
});

// Search movies by title
export const searchMovies = async (query, page = 1, signal) => {
  let response;
  try {
    response = await movieApi.get('/api/movies', {
      signal,
      params: {
        s: query,
        page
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
export const getMovieDetails = async (imdbID) => {
  try {
    console.log('🎬 Fetching full movie details for:', imdbID);
    const response = await movieApi.get('/api/movies', {
      params: {
        i: imdbID
      }
    });
    
    if (response.data.Response === 'True') {
      console.log('🎬 Full movie details loaded:', response.data.Title);
      return response.data;
    } else {
      throw new Error(response.data.Error || 'Movie not found');
    }
  } catch (error) {
    console.error('🎬 Movie Details API Error:', error);
    throw new Error('Failed to get movie details');
  }
};

// Get enhanced movie details with additional data processing
export const getEnhancedMovieDetails = async (imdbID) => {
  try {
    console.log('🎬 Fetching enhanced movie details for:', imdbID);
    
    // Get the full movie details
    const movieDetails = await getMovieDetails(imdbID);
    
    // Add any additional processing or data enhancement
    return {
      ...movieDetails,
      // Ensure we have proper data structure
      Ratings: movieDetails.Ratings || [],
      // Parse numeric ratings for better display
      imdbRatingNum: movieDetails.imdbRating !== 'N/A' ? parseFloat(movieDetails.imdbRating) : null,
      MetascoreNum: movieDetails.Metascore !== 'N/A' ? parseInt(movieDetails.Metascore) : null,
      // Ensure plot is full
      Plot: movieDetails.Plot || 'Plot information not available.',
    };
  } catch (error) {
    console.error('🎬 Enhanced Movie Details Error:', error);
    throw error;
  }
};

// Get movies by category (using popular search terms)
export const getMoviesByCategory = async (category, page = 1, signal) => {
  const categorySearchTerms = {
    trending: ['avengers', 'batman', 'spider', 'star wars', 'marvel'],
    top_rated: ['godfather', 'shawshank', 'dark knight', 'pulp fiction', 'inception'],
    action: ['action', 'fast furious', 'mission impossible', 'john wick', 'terminator'],
    comedy: ['comedy', 'hangover', 'anchorman', 'dumb dumber', 'step brothers'],
    horror: ['horror', 'conjuring', 'halloween', 'friday 13th', 'nightmare elm']
  };

  const searchTerms = categorySearchTerms[category] || ['movie'];
  const randomTerm = searchTerms[Math.floor(Math.random() * searchTerms.length)];
  return searchMovies(randomTerm, page, signal);
};

// Get popular movies (trending)
export const getTrendingMovies = async (signal) => {
  const searches = ['avengers', 'batman', 'star wars'];
  const results = await Promise.all(searches.map((term) => searchMovies(term, 1, signal)));
  const movies = results.flatMap(({ Search = [] }) => Search);
  const uniqueMovies = [...new Map(movies.map((movie) => [movie.imdbID, movie])).values()].slice(0, 20);
  return { Search: uniqueMovies, totalResults: uniqueMovies.length };
};
