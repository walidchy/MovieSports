import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useFavorites } from '../hooks/useFavorites';
import { useSportsFavorites } from '../hooks/useSportsFavorites';
import { describeFilms, sortFilms } from '../utils/collection';
import MovieCard from '../components/movies/MovieCard';
import RaceTicket from '../components/f1/RaceTicket';
import MatchTicket from '../components/sports/MatchTicket';
import RemoveAll from '../components/common/RemoveAll';

const newestFirst = (a, b) => new Date(b.dateAdded) - new Date(a.dateAdded);

export default function Saved() {
  const { favorites: films, clearAllFavorites } = useFavorites();
  const { allFavorites, clearAllFavorites: clearGames } = useSportsFavorites();
  const [order, setOrder] = useState('added');
  const { hash } = useLocation();
  const games = [...allFavorites].sort(newestFirst);

  useEffect(() => {
    if (hash === '#games') document.getElementById('games')?.scrollIntoView();
  }, [hash]);

  return (
    <div className="frame saved">
      <h1 className="page-title">Your night in</h1>
      <p className="saved-lede">Everything you save stays in this browser.</p>

      <section aria-labelledby="films-title">
        <header>
          <h2 id="films-title">{films.length === 1 ? '1 film' : `${films.length || 'No'} films`}</h2>
          {films.length > 0 && <p>{describeFilms(films)}</p>}
          {films.length > 1 && (
            <div className="saved-tools">
              <label className="select">
                Sort by
                <select value={order} onChange={(event) => setOrder(event.target.value)}>
                  <option value="added">Last saved</option>
                  <option value="title">Title</option>
                  <option value="year">Newest film</option>
                  <option value="rating">Best rated</option>
                </select>
              </label>
              <RemoveAll count={films.length} noun="films" onRemove={clearAllFavorites} />
            </div>
          )}
        </header>
        {films.length > 0
          ? <div className="poster-grid">{sortFilms(films, order).map((film) => <MovieCard key={film.imdbID} movie={film} />)}</div>
          : (
            <div className="empty">
              <div className="empty-posters" aria-hidden="true"><i /><i /><i /></div>
              <div>
                <p>Tap the heart on a poster and the film waits for you here.</p>
                <Link className="button button-primary" to="/">Browse movies</Link>
              </div>
            </div>
          )}
      </section>

      <section id="games" aria-labelledby="games-title">
        <header>
          <h2 id="games-title">{games.length === 1 ? '1 ticket' : `${games.length || 'No'} tickets`}</h2>
          {games.length > 1 && <div className="saved-tools"><RemoveAll count={games.length} noun="tickets" onRemove={() => clearGames()} /></div>}
        </header>
        {games.length > 0
          ? (
            <div className="ticket-grid">
              {games.map((item) => (item.sport === 'formula1'
                ? <RaceTicket key={item.id} race={item} />
                : <MatchTicket key={item.id} record={item} sport={item.sport} />))}
            </div>
          )
          : (
            <div className="empty">
              <div className="empty-ticket" aria-hidden="true" />
              <div>
                <p>Save a match or a race and its ticket is kept here.</p>
                <div className="button-row">
                  <Link className="button" to="/football">Football</Link>
                  <Link className="button" to="/basketball">Basketball</Link>
                  <Link className="button" to="/formula1">Formula 1</Link>
                </div>
              </div>
            </div>
          )}
      </section>
    </div>
  );
}
