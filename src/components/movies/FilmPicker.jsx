import React, { useState } from 'react';
import { Dices, Star } from 'lucide-react';
import useMovieDetails from '../../hooks/useMovieDetails';
import { cutReel } from '../../utils/collection';
import DetailDialog from '../common/DetailDialog';
import MovieOverlay from './MovieOverlay';

const known = (value) => Boolean(value && value !== 'N/A');

// The strip runs past the gate and slows down until the chosen film stands in it.
function Reel({ strip, stop, stopped, onStop }) {
  return (
    <div className="reel" aria-hidden="true">
      <div className="reel-strip" style={{ '--stop': stop }} onAnimationEnd={onStop}>
        {strip.map((film, index) => (
          <img key={index} className={stopped && index === stop ? 'chosen' : undefined} src={film.Poster} alt="" width="144" height="216" />
        ))}
      </div>
    </div>
  );
}

export default function FilmPicker({ films }) {
  const [reel, setReel] = useState(null);
  const [stopped, setStopped] = useState(0);
  const { details, loading, openDetails, closeDetails } = useMovieDetails();
  const pool = films.filter(({ Poster }) => known(Poster));
  const film = reel && stopped === reel.turn ? reel.film : null;
  const close = () => { setReel(null); closeDetails(); };
  const spin = () => setReel({ ...cutReel(pool, reel?.film.imdbID), turn: stopped + 1 });

  return (
    <>
      <button type="button" className="button picker" disabled={pool.length < 3} onClick={spin}>
        <Dices aria-hidden="true" size={20} />Pick for me
      </button>
      {details ? <MovieOverlay movie={details} onClose={close} onOpen={openDetails} /> : reel && (
        <DetailDialog title={film ? film.Title : 'Rolling…'} subtitle="Tonight’s film" closeLabel="Close" onClose={close}>
          <Reel key={reel.turn} strip={reel.strip} stop={reel.stop} stopped={Boolean(film)} onStop={() => setStopped(reel.turn)} />
          <p className="reel-facts" role="status">
            {film && <span className="sr-only">{film.Title}</span>}
            {film && known(film.Year) && film.Year}
            {film && known(film.imdbRating) && <span className="rating"><Star aria-hidden="true" size={15} fill="currentColor" />{film.imdbRating}</span>}
          </p>
          <div className="button-row">
            <button type="button" className="button button-primary" disabled={!film || loading} onClick={() => openDetails(film)}>{loading ? 'Opening…' : 'Tell me more'}</button>
            <button type="button" className="button" disabled={!film} onClick={spin}>Not this one</button>
          </div>
        </DetailDialog>
      )}
    </>
  );
}
