import { ArrowLeft, ArrowRight, Heart, Pause, Play } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import useCarouselPlayback from '../../hooks/useCarouselPlayback';
import useMovieDetails from '../../hooks/useMovieDetails';
import { useFavorites } from '../../hooks/useFavorites';
import MovieOverlay from './MovieOverlay';

const playbackDelay = 7500;

function FeatureArtwork({ movie }) {
  const [failed, setFailed] = useState(false);
  return <div className="feature-art">
    {!failed
      ? <img src={movie.Poster} alt="" width="300" height="450" onError={() => setFailed(true)} />
      : <span className="poster-title">{movie.Title}</span>}
  </div>;
}

export default function FeaturedCarousel({ movies }) {
  const [failedBackdrop, setFailedBackdrop] = useState(null);
  const [movieId, setMovieId] = useState(null);
  const section = useRef(null);
  const choices = useRef(null);
  const swipeStart = useRef(null);
  const { playing, setPlaying, setHovered, reduced, active } = useCarouselPlayback(section, true);
  const { favorites, toggleFavorite } = useFavorites();
  const { details, loading, openDetails, closeDetails } = useMovieDetails();
  const slides = movies.slice(0, 5);
  const total = slides.length;
  const current = Math.max(0, slides.findIndex((movie) => movie.imdbID === movieId));
  const movie = slides[current];
  const nextId = slides[(current + 1) % total]?.imdbID;

  useEffect(() => {
    if (!active || total < 2) return;
    const timer = setTimeout(() => setMovieId(nextId), playbackDelay);
    return () => clearTimeout(timer);
  }, [active, nextId, total]);

  useEffect(() => {
    const rail = choices.current;
    const selected = rail?.children[current];
    if (!selected) return;
    const frame = rail.getBoundingClientRect();
    const item = selected.getBoundingClientRect();
    const offset = item.left < frame.left ? item.left - frame.left : Math.max(0, item.right - frame.right);
    if (offset) rail.scrollBy({ left: offset, behavior: reduced ? 'instant' : 'smooth' });
  }, [current, reduced, total]);

  if (!movie) return null;

  const backdrop = movie.Backdrop && movie.Backdrop !== failedBackdrop;
  const saved = favorites.some(({ imdbID }) => imdbID === movie.imdbID);
  const select = (index) => {
    setPlaying(false);
    setMovieId(slides[(index + total) % total].imdbID);
  };

  return (
    <section ref={section} aria-label="Featured movies" className="movie-feature"
      onKeyDown={(event) => {
        if (total > 1 && event.currentTarget.contains(event.target) && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
          event.preventDefault();
          select(current + (event.key === 'ArrowLeft' ? -1 : 1));
        }
      }}>
      <div className="featured-slide feature-stage"
        onPointerEnter={(event) => event.pointerType === 'mouse' && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setPlaying(false)}
        onTouchStart={(event) => {
          const { clientX, clientY } = event.touches[0];
          swipeStart.current = { clientX, clientY };
          setPlaying(false);
        }}
        onTouchCancel={() => { swipeStart.current = null; }}
        onTouchEnd={(event) => {
          const start = swipeStart.current;
          swipeStart.current = null;
          if (!start || total < 2) return;
          const touch = event.changedTouches[0];
          const deltaX = touch.clientX - start.clientX;
          const deltaY = touch.clientY - start.clientY;
          if (Math.abs(deltaX) > Math.max(45, Math.abs(deltaY))) select(current + (deltaX < 0 ? 1 : -1));
        }}>
        <img key={movie.imdbID} src={backdrop ? movie.Backdrop : movie.Poster} alt=""
          className={backdrop ? 'feature-panorama' : 'feature-atmosphere'}
          onError={() => setFailedBackdrop(movie.Backdrop)} />
        <div className="feature-heading">
          <h2 aria-live={playing && !reduced ? 'off' : 'polite'}>{movie.Title}</h2>
          <p className="feature-year">{[movie.Year, movie.Genre, movie.Runtime].filter(Boolean).join('  ·  ')}</p>
          <div className="feature-actions">
            <button type="button" className="button button-primary" aria-busy={loading}
              onClick={() => { setPlaying(false); openDetails(movie); }}>
              {loading ? 'Opening…' : 'Movie details'}
            </button>
            <button type="button" className="button button-glass" aria-pressed={saved} onClick={() => toggleFavorite(movie)}>
              <Heart aria-hidden="true" size={18} fill={saved ? 'currentColor' : 'none'} />{saved ? 'Saved' : 'Save movie'}
            </button>
          </div>
        </div>
        {!backdrop && <FeatureArtwork key={movie.imdbID + movie.Poster} movie={movie} />}
      </div>
      {total > 1 && <div className="feature-rail">
        <div ref={choices} className="feature-choices" aria-label="Select a featured movie" role="group">
          {slides.map((slide, index) => <button type="button" key={slide.imdbID}
            aria-pressed={index === current} onFocus={() => setPlaying(false)} onClick={() => select(index)}>
            <img src={slide.Poster} alt="" width="40" height="60" loading="lazy" />
            <span><strong>{slide.Title}</strong><small>{slide.Year}</small></span>
          </button>)}
        </div>
        <div className="feature-navigation">
          {!reduced && <button type="button" className="icon-button"
            aria-label={playing ? 'Pause featured movies' : 'Play featured movies'} onClick={() => setPlaying(!playing)}>
            {playing ? <Pause aria-hidden="true" size={18} /> : <Play aria-hidden="true" size={18} />}
          </button>}
          <button type="button" className="icon-button" aria-label="Previous movie"
            onFocus={() => setPlaying(false)} onClick={() => select(current - 1)}><ArrowLeft aria-hidden="true" size={20} /></button>
          <button type="button" className="icon-button" aria-label="Next movie"
            onFocus={() => setPlaying(false)} onClick={() => select(current + 1)}><ArrowRight aria-hidden="true" size={20} /></button>
        </div>
      </div>}
      {details && <MovieOverlay movie={details} onClose={closeDetails} onOpen={openDetails} />}
    </section>
  );
}
