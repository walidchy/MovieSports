import React, { useEffect, useState } from 'react';
import { Clock, Heart, Play, Star } from 'lucide-react';
import { useFavorites } from '../../hooks/useFavorites';
import { getCollection } from '../../services/movieApi';
import { runtimeMinutes } from '../../utils/collection';
import { formatDate } from '../../utils/schedule';
import DetailDialog, { DetailFacts, DetailLink } from '../common/DetailDialog';

const available = (value) => Boolean(value && value !== 'N/A');
// Providers write "2024-03-01" or "01 Mar 2024".
const releaseDate = (value) => (/^\d{4}-\d{2}-\d{2}$/.test(value ?? '') ? formatDate(value, { dateStyle: 'long', timeZone: 'UTC' }) : value);
const split = (value) => (available(value) ? value.split(',').map((item) => item.trim()).filter(Boolean) : []);
// A film's genre leads to the collection that holds similar ones.
const shelves = { 'Sci-Fi': 'scifi', Animation: 'animation', Horror: 'horror', Sport: 'sport', Comedy: 'comedy', Action: 'action' };

function formatRuntime(runtime) {
  const minutes = runtimeMinutes(runtime);
  if (!minutes) return null;
  return [Math.floor(minutes / 60) && `${Math.floor(minutes / 60)}h`, minutes % 60 && `${minutes % 60}m`].filter(Boolean).join(' ');
}

function Trailer({ id, title }) {
  return (
    <div className="trailer">
      <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`} title={`Trailer for ${title}`} allow="autoplay; encrypted-media; fullscreen" allowFullScreen />
    </div>
  );
}

function Similar({ movie, onOpen }) {
  const [films, setFilms] = useState([]);
  const shelf = shelves[split(movie.Genre).find((genre) => shelves[genre])] ?? 'top_rated';

  useEffect(() => {
    const controller = new AbortController();
    getCollection(shelf, controller.signal)
      .then((found) => !controller.signal.aborted && setFilms(found.filter(({ imdbID, Poster }) => imdbID !== movie.imdbID && available(Poster)).slice(0, 6)))
      .catch(() => { /* The film's own details are what matters here. */ });
    return () => controller.abort();
  }, [shelf, movie.imdbID]);

  return films.length > 0 && (
    <section className="similar" aria-label="More like this">
      <h3>More like this</h3>
      <div>
        {films.map((film) => (
          <button type="button" key={film.imdbID} aria-label={`View details for ${film.Title}`} onClick={() => onOpen(film)}>
            <img src={film.Poster} alt="" width="120" height="180" loading="lazy" />
          </button>
        ))}
      </div>
    </section>
  );
}

export default function MovieOverlay({ movie, onClose, onOpen }) {
  const [posterFailed, setPosterFailed] = useState(null);
  const [playing, setPlaying] = useState(null);
  const { favorites, toggleFavorite } = useFavorites();
  const saved = favorites.some(({ imdbID }) => imdbID === movie.imdbID);
  const length = formatRuntime(movie.Runtime);
  const ratings = Array.isArray(movie.Ratings) ? movie.Ratings.filter(({ Value }) => available(Value)) : [];
  const website = /^https?:\/\//i.test(movie.Website ?? '') ? movie.Website : null;
  const external = /^tt\d+$/i.test(movie.imdbID ?? '') ? `https://www.imdb.com/title/${movie.imdbID}/` : null;
  const showTrailer = movie.Trailer && playing === movie.imdbID;

  return (
    <DetailDialog title={movie.Title} subtitle={split(movie.Genre).join(' · ')} tone="movies" backdrop={movie.Backdrop} closeLabel="Close movie details" onClose={onClose}
      banner={(
        <ul className="film-facts">
          {available(movie.imdbRating) && <li className="rating"><Star aria-hidden="true" size={20} fill="currentColor" /><b>{movie.imdbRating}</b> on IMDb</li>}
          {length && <li><Clock aria-hidden="true" size={19} />{length}</li>}
          {available(movie.Year) && <li>{movie.Year}</li>}
          {available(movie.Rated) && <li>{movie.Rated}</li>}
        </ul>
      )}>
      {showTrailer && <Trailer id={movie.Trailer} title={movie.Title} />}
      <div className="film-detail">
        <div className="poster-art">
          {available(movie.Poster) && posterFailed !== movie.Poster
            ? <img src={movie.Poster} alt="" width="216" height="324" onError={() => setPosterFailed(movie.Poster)} />
            : <span className="poster-title">{movie.Title}</span>}
        </div>
        <div>
          <div className="button-row">
            {movie.Trailer && !showTrailer && (
              <button type="button" className="button button-primary" onClick={() => setPlaying(movie.imdbID)}>
                <Play aria-hidden="true" size={18} fill="currentColor" />Play trailer
              </button>
            )}
            <button type="button" className={`button${movie.Trailer ? '' : ' button-primary'}`} aria-pressed={saved} onClick={() => toggleFavorite(movie)}>
              <Heart aria-hidden="true" size={18} fill={saved ? 'currentColor' : 'none'} />{saved ? 'Saved' : 'Save movie'}
            </button>
            <DetailLink href={external}>IMDb</DetailLink>
          </div>
          <p className="film-plot">{available(movie.Plot) ? movie.Plot : 'No synopsis is available.'}</p>
          {split(movie.Actors).length > 0 && (
            <>
              <h3>Cast</h3>
              <ul className="cast">{split(movie.Actors).slice(0, 8).map((actor) => <li key={actor}>{actor}</li>)}</ul>
            </>
          )}
        </div>
      </div>
      <DetailFacts rows={[
        ['Director', movie.Director], ['Writer', movie.Writer],
        ...ratings.map(({ Source, Value }) => [Source, Value]),
        ['Released', releaseDate(movie.Released)], ['Country', movie.Country], ['Language', movie.Language],
        ['Awards', movie.Awards], ['Box office', movie.BoxOffice], ['Production', movie.Production],
      ]} />
      {website && <div className="button-row"><DetailLink href={website}>Official website</DetailLink></div>}
      {onOpen && <Similar key={movie.imdbID} movie={movie} onOpen={onOpen} />}
    </DetailDialog>
  );
}
