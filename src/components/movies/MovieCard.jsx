import { Heart, Star } from 'lucide-react';
import React, { useState } from 'react';
import { useFavorites } from '../../hooks/useFavorites';
import useMovieDetails from '../../hooks/useMovieDetails';
import MovieOverlay from './MovieOverlay';

export default function MovieCard({ movie }) {
  const [failedPoster, setFailedPoster] = useState(null);
  const { favorites, addFavorite, removeFavorite } = useFavorites();
  const { details, loading, openDetails, closeDetails } = useMovieDetails();
  const saved = favorites.some(({ imdbID }) => imdbID === movie.imdbID);
  const title = movie.Year && movie.Year !== 'N/A' ? movie.Title + ' (' + movie.Year + ')' : movie.Title;

  return (
    <article className="movie-poster-card relative min-w-0 overflow-hidden rounded-xl border border-white/10 bg-gray-900">
      <button
        type="button"
        aria-label={`View details for ${title}`}
        aria-busy={loading}
        aria-disabled={loading}
        onClick={() => openDetails(movie)}
        className="film-card-open"
      >
        <span className="film-card-art">
          {movie.Poster && movie.Poster !== 'N/A' && movie.Poster !== failedPoster ? (
            <img src={movie.Poster} alt="" width="220" height="330" loading="lazy" onError={() => setFailedPoster(movie.Poster)} />
          ) : <span>Poster unavailable</span>}
        </span>
        <div className="film-card-caption">
          <h3 className="line-clamp-2 min-h-[2.5em] text-sm font-semibold leading-tight">{movie.Title}</h3>
          <div className="film-card-meta">
            <p>{loading ? 'Loading details…' : movie.Year}</p>
            {!loading && movie.imdbRating && movie.imdbRating !== 'N/A' && <span className="film-card-rating" aria-label={'IMDb rating ' + movie.imdbRating}><Star aria-hidden="true" size="1em" className="inline-block" /> {movie.imdbRating}</span>}
          </div>
        </div>
      </button>
      <button
        type="button"
        aria-label={`${saved ? 'Remove' : 'Save'} ${title} ${saved ? 'from' : 'to'} favorites`}
        aria-pressed={saved}
        onClick={() => saved ? removeFavorite(movie.imdbID) : addFavorite(movie)}
        className="film-card-save"
      >
        <span aria-hidden="true"><Heart aria-hidden="true" size="1em" className="inline-block" fill={saved ? "currentColor" : "none"} /></span>
      </button>
      {details && <MovieOverlay movie={details} onClose={closeDetails} />}
    </article>
  );
}
