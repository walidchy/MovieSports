import { Plus, Check } from 'lucide-react';
import React, { useState } from 'react';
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
  const metadata = [movie.Year, formatRuntime(movie.Runtime), movie.Rated].filter(available).join(' · ');
  const genres = available(movie.Genre) ? movie.Genre.split(',').map((genre) => genre.trim()).filter(Boolean) : [];
  const ratings = Array.isArray(movie.Ratings) ? movie.Ratings.filter(({ Value }) => available(Value)) : [];
  const showPoster = available(movie.Poster) && !posterFailed;
  const info = [
    ['Release date', movie.Released], ['Language', movie.Language], ['Country', movie.Country],
    ['Awards', movie.Awards], ['Box office', movie.BoxOffice], ['Production', movie.Production],
  ];
  const website = /^https?:\/\//i.test(movie.Website ?? '') ? movie.Website : null;
  const external = /^[a-z]{2}\d+$/i.test(movie.imdbID ?? '') ? 'https://www.imdb.com/title/' + movie.imdbID + '/' : null;

  return <DetailDialog title={movie.Title} subtitle={metadata} tone="movies" closeLabel="Close movie details" onClose={onClose}>
    <div className="film-detail-intro">
      <div className="film-detail-art">
        {showPoster ? <img src={movie.Poster} alt="" width="216" height="324" onError={() => setPosterFailed(true)} />
          : <span>Poster unavailable</span>}
      </div>
      <div className="film-detail-copy">
        {genres.length > 0 && <ul className="film-detail-genres" aria-label="Genres">
          {genres.map((genre) => <li key={genre}>{genre}</li>)}
        </ul>}
        <div className="record-actions">
          <button type="button" className="record-button record-button-strong" aria-pressed={saved} onClick={() => toggleFavorite(movie)}>
            <span aria-hidden="true">{saved ? <Check aria-hidden="true" size="1em" className="inline-block" /> : <Plus aria-hidden="true" size="1em" className="inline-block" />}</span>{saved ? 'Saved to favorites' : 'Save to favorites'}
          </button>
          <DetailLink href={external}>IMDb</DetailLink>
        </div>
        {available(movie.Plot) ? <section>
          <h3>Synopsis</h3><p className="film-plot">{movie.Plot}</p>
        </section> : <p className="record-muted">Synopsis unavailable.</p>}
      </div>
    </div>
    {ratings.length > 0 && <section className="record-section">
      <h3>Ratings</h3>
      <DetailFacts rows={ratings.map(({ Source, Value }) => [Source, Value])} />
    </section>}
    {(available(movie.Director) || available(movie.Writer) || available(movie.Actors)) && <section className="record-section">
      <h3>Cast and crew</h3>
      <DetailFacts rows={[[ 'Director', movie.Director ], [ 'Writer', movie.Writer ], [ 'Cast', movie.Actors ]]} />
    </section>}
    {(info.some(([, value]) => available(value)) || website) && <details className="record-section record-more">
      <summary>More film information</summary>
      <DetailFacts rows={info} />
      <DetailLink href={website}>Official website</DetailLink>
    </details>}
  </DetailDialog>;
}
