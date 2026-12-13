import React, { useState } from 'react';
import { useMovies, useMovieSearch } from '../hooks/useMovies';
import { MOVIE_CATEGORIES } from '../utils/constants';
import SearchBar from '../components/common/SearchBar';
import MovieRow from '../components/movies/MovieRow';
import MovieCard from '../components/movies/MovieCard';
import FeaturedCarousel from '../components/movies/FeaturedCarousel';
import Loading, { SkeletonMovieRow } from '../components/common/Loading';
import ErrorMessage, { NoDataMessage } from '../components/common/ErrorMessage';

export default function Movies() {
  const { movies, failures, loading, retry } = useMovies();
  const { searchResults, loading: searchLoading, error, search, clearSearch } = useMovieSearch();
  const [query, setQuery] = useState('');
  const [activeQuery, setActiveQuery] = useState('');

  const handleSearch = React.useCallback((value) => {
    const title = value.trim();
    setActiveQuery(title);
    if (title) search(title);
    else clearSearch();
  }, [search, clearSearch]);

  const featured = [...(movies.trending || []), ...(movies.top_rated || []), ...(movies.action || [])];
  const featuredMovies = [...new Map(
    featured.filter(({ Poster }) => Poster && Poster !== 'N/A').map((movie) => [movie.imdbID, movie]),
  ).values()];
  const categoriesWithMovies = MOVIE_CATEGORIES.filter(({ id }) => movies[id]?.length > 0);

  return (
    <div className="min-h-screen">
      <section className="border-b border-white/10 bg-gradient-to-b from-gray-900 to-black">
        <div className="container mx-auto px-4 py-8 sm:px-8 sm:py-12">
          <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">Discover movies</h1>
          <div className="mt-5 max-w-xl">
            <SearchBar
              value={query}
              onChange={setQuery}
              onSearch={handleSearch}
              placeholder="Search movies by title"
            />
          </div>
          {!activeQuery && featuredMovies.length > 0 && (
            <div className="mt-7">
              <FeaturedCarousel movies={featuredMovies} />
            </div>
          )}
        </div>
      </section>

      <section className="container mx-auto py-8">
        {activeQuery ? (
          <>
            <h2 className="mb-5 break-words px-4 text-xl font-semibold sm:px-8 sm:text-2xl">
              Results for “{activeQuery}”
            </h2>
            {searchLoading ? (
              <Loading text="Searching movies…" />
            ) : error ? (
              <div className="px-4 sm:px-8"><ErrorMessage message={error} onRetry={() => search(activeQuery)} /></div>
            ) : searchResults.length ? (
              <div className="grid grid-cols-2 gap-3 px-4 sm:grid-cols-3 sm:gap-5 sm:px-8 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                {searchResults.map((movie, index) => (
                  <MovieCard key={movie.imdbID} movie={movie} index={index} />
                ))}
              </div>
            ) : (
              <NoDataMessage message="No movies found" suggestion="Try a different title." />
            )}
          </>
        ) : (
          <>
            <h2 className="mb-5 px-4 text-2xl font-bold sm:px-8">Browse movies</h2>
            {categoriesWithMovies.map(({ id, title }) => (
              <MovieRow key={id} title={title} movies={movies[id]} />
            ))}
            {loading && categoriesWithMovies.length === 0 && <SkeletonMovieRow />}
            {!loading && failures.length > 0 && (
              <div className="px-4 sm:px-8">
                <ErrorMessage
                  message={categoriesWithMovies.length ? 'Some movie collections could not load.' : failures[0].message}
                  onRetry={retry}
                />
              </div>
            )}
            {!loading && !failures.length && !categoriesWithMovies.length && (
              <NoDataMessage message="The movie catalog is empty" suggestion="Try searching for a title." />
            )}
          </>
        )}
      </section>
    </div>
  );
}
