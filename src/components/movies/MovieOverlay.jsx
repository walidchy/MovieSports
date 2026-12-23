import React, { useState } from 'react';
import { Heart } from 'lucide-react';
import { useFavorites } from '../../hooks/useFavorites';
import DetailDialog, { DetailFacts, DetailLink } from '../common/DetailDialog';

const available = (value) => Boolean(value && value !== 'N/A');

function formatRuntime(runtime) {
  if (!available(runtime)) return null;
  const minutes = Number.parseInt(runtime, 10);
  if (!Number.isFinite(minutes) || minutes < 60) return runtime;
  const remainder = minutes % 60;
  return Math.floor(minutes / 60) + 'h' + (remainder ? ' ' + remainder + 'm' : '');
}

export default function MovieOverlay({ movie, onClose }) {
  const [posterFailed, setPosterFailed] = useState(false);
  const { favorites, toggleFavorite } = useFavorites();
  const saved = favorites.some(({ imdbID }) => imdbID === movie.imdbID);
  const rating = available(movie.imdbRating) ? `${movie.imdbRating} on IMDb` : null;
  const metadata = [movie.Year, formatRuntime(movie.Runtime), movie.Rated, rating].filter(available).join(' · ');
  const ratings = Array.isArray(movie.Ratings) ? movie.Ratings.filter(({ Value }) => available(Value)) : [];
  const website = /^https?:\/\//i.test(movie.Website ?? '') ? movie.Website : null;
  const external = /^tt\d+$/i.test(movie.imdbID ?? '') ? `https://www.imdb.com/title/${movie.imdbID}/` : null;

  return (
    <DetailDialog title={movie.Title} subtitle={metadata} tone="movies" backdrop={movie.Backdrop} closeLabel="Close movie details" onClose={onClose}>
      <div className="film-detail">
        <div className="poster-art">
          {available(movie.Poster) && !posterFailed
            ? <img src={movie.Poster} alt="" width="216" height="324" onError={() => setPosterFailed(true)} />
            : <span className="poster-title">{movie.Title}</span>}
        </div>
        <div>
          {available(movie.Genre) && <p className="film-genres">{movie.Genre}</p>}
          <p className="film-plot">{available(movie.Plot) ? movie.Plot : 'No synopsis is available.'}</p>
          <div className="button-row">
            <button type="button" className="button button-primary" aria-pressed={saved} onClick={() => toggleFavorite(movie)}>
              <Heart aria-hidden="true" size={18} fill={saved ? 'currentColor' : 'none'} />{saved ? 'Saved' : 'Save movie'}
            </button>
            <DetailLink href={external}>IMDb</DetailLink>
            <DetailLink href={website}>Official website</DetailLink>
          </div>
        </div>
      </div>
      <DetailFacts rows={[
        ['Director', movie.Director], ['Writer', movie.Writer], ['Cast', movie.Actors],
        ...ratings.map(({ Source, Value }) => [Source, Value]),
        ['Released', movie.Released], ['Country', movie.Country], ['Language', movie.Language],
        ['Awards', movie.Awards], ['Box office', movie.BoxOffice], ['Production', movie.Production],
      ]} />
    </DetailDialog>
  );
}
