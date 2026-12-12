import React, { useCallback, useState } from 'react';
import { useFavorites } from '../../hooks/useFavorites';
import { getEnhancedMovieDetails } from '../../services/movieApi';
import MovieOverlay from './MovieOverlay';

export default function MovieCard({ movie }) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const { favorites, addFavorite, removeFavorite } = useFavorites();
  const saved = favorites.some(({ imdbID }) => imdbID === movie.imdbID);
  const closeDetails = useCallback(() => setDetails(null), []);

  async function openDetails() {
    if (loading) return;
    setLoading(true);
    try {
      setDetails(await getEnhancedMovieDetails(movie.imdbID));
    } catch {
      setDetails(movie);
    } finally {
      setLoading(false);
    }
  }

  return (
    <article className="relative min-w-0 overflow-hidden rounded-xl border border-white/10 bg-gray-900">
      <button
        type="button"
        aria-label={`View details for ${movie.Title}`}
        aria-busy={loading}
        aria-disabled={loading}
        onClick={openDetails}
        className="group block w-full rounded-xl text-left focus-visible:outline-offset-[-3px]"
      >
        {movie.Poster && movie.Poster !== 'N/A' && !posterFailed ? (
          <img
            src={movie.Poster}
            alt=""
            loading="lazy"
            onError={() => setPosterFailed(true)}
            className="aspect-[2/3] w-full object-cover group-hover:opacity-90"
          />
        ) : (
          <span className="grid aspect-[2/3] place-items-center bg-gray-800 px-2 text-center text-sm text-gray-300">Poster unavailable</span>
        )}
        <div className="px-3 py-3">
          <h3 className="line-clamp-2 min-h-[2.5em] text-sm font-semibold leading-tight">{movie.Title}</h3>
          <p className="mt-1 text-xs text-gray-300">
            {loading ? 'Loading details…' : movie.Year}
            {!loading && movie.imdbRating && movie.imdbRating !== 'N/A' && ` · ★ ${movie.imdbRating}`}
          </p>
        </div>
      </button>
      <button
        type="button"
        aria-label={`${saved ? 'Remove' : 'Save'} ${movie.Title} ${saved ? 'from' : 'to'} favorites`}
        aria-pressed={saved}
        onClick={() => saved ? removeFavorite(movie.imdbID) : addFavorite(movie)}
        className={`absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-full text-xl ${saved ? 'bg-red-700' : 'bg-black/75 hover:bg-black'}`}
      >
        <span aria-hidden="true">{saved ? '♥' : '♡'}</span>
      </button>
      {details && <MovieOverlay movie={details} onClose={closeDetails} />}
    </article>
  );
}
