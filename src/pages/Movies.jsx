import { Heart } from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useMovies, useMovieSearch } from '../hooks/useMovies';
import { MOVIE_CATEGORIES } from '../utils/constants';
import SearchBar from '../components/common/SearchBar';
import MovieRow from '../components/movies/MovieRow';
import MovieCard from '../components/movies/MovieCard';
import FeaturedCarousel from '../components/movies/FeaturedCarousel';
import Loading, { SkeletonMovieRow } from '../components/common/Loading';
import ErrorMessage, { NoDataMessage } from '../components/common/ErrorMessage';
import '../movies-home.css';

const labels = { trending: 'Popular picks', top_rated: 'Modern classics', action: 'Action', comedy: 'Comedy', horror: 'Horror' };
const collections = MOVIE_CATEGORIES.map(({ id, title }) => ({ id, title: labels[id] ?? title }));
const featuredIds = ['tt15239678', 'tt1877830', 'tt0816692', 'tt1375666', 'tt0110912', 'tt0068646', 'tt0111161', 'tt0468569'];

function getSpotlight(movies) {
  const candidates = new Map(
    [...(movies.trending || []), ...(movies.top_rated || []), ...(movies.action || [])]
      .filter(({ imdbID, Poster }) => imdbID && Poster && Poster !== 'N/A')
      .map((movie) => [movie.imdbID, movie]),
  );
  const picks = [...featuredIds.map((id) => candidates.get(id)), ...candidates.values()].filter(Boolean);
  return [...new Map(picks.map((movie) => [movie.imdbID, movie])).values()];
}

function MovieGrid({ movies }) {
  return <div className="film-grid">{movies.map((movie) => <MovieCard key={movie.imdbID} movie={movie} />)}</div>;
}

export default function Movies() {
  const { movies, failures, loading, retry } = useMovies();
  const { searchResults, loading: searchLoading, error, search, clearSearch } = useMovieSearch();
  const [params, setParams] = useSearchParams();
  const activeQuery = params.get('q')?.trim() ?? '';
  const collection = collections.find(({ id }) => id === params.get('collection'));
  const [query, setQuery] = useState(activeQuery);
  const browse = useRef(null);

  useEffect(() => setQuery(activeQuery), [activeQuery]);
  useEffect(() => {
    if (activeQuery) search(activeQuery);
    else clearSearch();
  }, [activeQuery, search, clearSearch]);

  const handleSearch = useCallback((value) => {
    if (value === activeQuery) return;
    const next = new URLSearchParams(params);
    if (value) next.set('q', value);
    else next.delete('q');
    setParams(next, { replace: Boolean(activeQuery && value) });
  }, [activeQuery, params, setParams]);

  const selectCollection = (id, fromRow = false) => {
    const next = new URLSearchParams(params);
    if (id) next.set('collection', id);
    else next.delete('collection');
    setParams(next);
    if (fromRow) {
      browse.current?.scrollIntoView({ block: 'start' });
      browse.current?.focus({ preventScroll: true });
    }
  };

  const featured = getSpotlight(movies);
  const availableCollections = collections.filter(({ id }) => movies[id]?.length > 0);
  const selectedMovies = collection ? movies[collection.id] ?? [] : [];
  const selectedFailure = failures.find(({ id }) => id === collection?.id);
  const featuredReady = featured.length > 0 && (movies.trending !== undefined || !loading || failures.some(({ id }) => id === 'trending'));

  return (
    <div className="movies-home">
      <div className="movies-frame">
        <header className="movies-masthead">
          <h1>Discover movies</h1>
          <div className="movies-tools">
            <SearchBar value={query} onChange={setQuery} onSearch={handleSearch} placeholder="Search movies by title" />
            <Link to="/favorites" className="film-button film-button-subtle" aria-label="Saved movies">
              <span aria-hidden="true"><Heart aria-hidden="true" size="1em" className="inline-block" /></span>
              <span className="saved-label-wide">Saved movies</span><span className="saved-label-compact">Saved</span>
            </Link>
          </div>
        </header>

        {activeQuery ? <section className="film-results" aria-labelledby="film-results-title">
          <h2 id="film-results-title">Results for “{activeQuery}”</h2>
          {searchLoading ? <Loading text="Searching movies…" />
            : error ? <ErrorMessage message={error} onRetry={() => search(activeQuery)} />
            : searchResults.length ? <MovieGrid movies={searchResults} />
            : <NoDataMessage message="No movies found" suggestion="Try a different title." />}
        </section> : <>
          {featuredReady ? <FeaturedCarousel movies={featured} />
            : loading && <div className="feature-skeleton" role="status" aria-label="Loading featured movies" />}
          <section ref={browse} className="movie-catalog" tabIndex={-1} aria-label="Browse movies">
            <nav className="collection-nav" aria-label="Movie collections">
              <button type="button" aria-pressed={!collection} onClick={() => selectCollection('')}>All collections</button>
              {collections.map(({ id, title }) => <button type="button" key={id}
                aria-pressed={collection?.id === id} onClick={() => selectCollection(id)}>{title}</button>)}
            </nav>
            {collection ? <section className="film-results" aria-labelledby="selected-collection-title">
              <h2 id="selected-collection-title">{collection.title}</h2>
              {selectedMovies.length > 0 ? <MovieGrid movies={selectedMovies} />
                : selectedFailure ? <ErrorMessage message={selectedFailure.message} onRetry={retry} />
                : loading ? <Loading text="Loading movies…" />
                : <NoDataMessage message="No movies in this collection yet" suggestion="Choose another collection." />}
            </section> : <>
              {availableCollections.map(({ id, title }) => <MovieRow key={id} title={title} movies={movies[id]}
                onViewCollection={() => selectCollection(id, true)} />)}
              {loading && availableCollections.length === 0 && <SkeletonMovieRow />}
              {!loading && failures.length > 0 && <ErrorMessage
                message={availableCollections.length ? 'Some movie collections could not load.' : failures[0].message}
                onRetry={retry} />}
              {!loading && !failures.length && !availableCollections.length && (
                <NoDataMessage message="The movie catalog is empty" suggestion="Try searching for a title." />
              )}
            </>}
          </section>
        </>}
      </div>
    </div>
  );
}
