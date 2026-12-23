import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { useFavorites } from '../../hooks/useFavorites';
import useMovieDetails from '../../hooks/useMovieDetails';
import SaveButton from '../common/SaveButton';
import MovieOverlay from './MovieOverlay';

const known = (value) => Boolean(value && value !== 'N/A');

export default function MovieCard({ movie }) {
  const [failedPoster, setFailedPoster] = useState(null);
  const { favorites, toggleFavorite } = useFavorites();
  const { details, loading, openDetails, closeDetails } = useMovieDetails();
  const saved = favorites.some(({ imdbID }) => imdbID === movie.imdbID);
  const title = known(movie.Year) ? `${movie.Title} (${movie.Year})` : movie.Title;

  return (
    <article className="poster">
      <button type="button" className="poster-open" aria-label={`View details for ${title}`} aria-busy={loading} onClick={() => openDetails(movie)}>
        <span className="poster-art">
          {known(movie.Poster) && movie.Poster !== failedPoster
            ? <img src={movie.Poster} alt="" width="220" height="330" loading="lazy" onError={() => setFailedPoster(movie.Poster)} />
            : <span className="poster-title">{movie.Title}</span>}
        </span>
        <h3>{movie.Title}</h3>
        <p>
          <span>{loading ? 'Opening…' : movie.Year}</span>
          {!loading && known(movie.imdbRating) && (
            <span className="rating" aria-label={`IMDb rating ${movie.imdbRating}`}>
              <Star aria-hidden="true" size={13} fill="currentColor" />{movie.imdbRating}
            </span>
          )}
        </p>
      </button>
      <SaveButton saved={saved} title={title} onToggle={() => toggleFavorite(movie)} />
      {details && <MovieOverlay movie={details} onClose={closeDetails} onOpen={openDetails} />}
    </article>
  );
}
