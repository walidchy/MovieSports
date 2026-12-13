import React, { useEffect, useRef, useState } from 'react';
import useCarouselPlayback from '../../hooks/useCarouselPlayback';
import { useFavorites } from '../../hooks/useFavorites';

export default function FeaturedCarousel({ movies }) {
  const [index, setIndex] = useState(0);
  const section = useRef(null);
  const swipeStart = useRef(null);
  const { playing, setPlaying, setHovered, reduced, active } = useCarouselPlayback(section, true);
  const { favorites, addFavorite, removeFavorite } = useFavorites();
  const slides = movies.slice(0, 8);
  const total = slides.length;
  const current = index % total;
  const movie = slides[current];

  useEffect(() => {
    if (!active || total < 2) return;
    const timer = setTimeout(() => setIndex((previous) => (previous + 1) % total), 6500);
    return () => clearTimeout(timer);
  }, [active, total, current]);

  if (!movie) return <div ref={section} hidden />;

  const saved = favorites.some(({ imdbID }) => imdbID === movie.imdbID);
  const move = (step) => {
    setPlaying(false);
    setIndex((previous) => (previous + step + total) % total);
  };

  return (
    <section ref={section}
      aria-label="Featured movies"
      className="relative isolate overflow-hidden rounded-2xl border border-white/10 bg-gray-900"
      onKeyDown={(event) => {
        if (total > 1 && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
          event.preventDefault();
          move(event.key === 'ArrowLeft' ? -1 : 1);
        }
      }}
    >
      <img src={movie.Poster} alt="" className="pointer-events-none absolute inset-0 -z-20 h-full w-full scale-110 object-cover opacity-25 blur-xl" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-gray-950 via-gray-950/80 to-gray-950/30" />
      <div className="featured-slide grid grid-cols-[minmax(0,1fr)_minmax(4.75rem,29%)] items-center gap-3 p-4 sm:gap-8 sm:p-8 lg:px-12"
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
          if (Math.abs(deltaX) > Math.max(45, Math.abs(deltaY))) move(deltaX < 0 ? 1 : -1);
        }}
      >
        <div>
          <h2 className="break-words text-xl font-bold leading-tight sm:text-4xl lg:text-5xl" aria-live={playing && !reduced ? 'off' : 'polite'}>{movie.Title}</h2>
          <p className="mt-2 text-sm text-gray-300">{movie.Year}</p>
          <button
            type="button"
            aria-pressed={saved}
            onClick={() => saved ? removeFavorite(movie.imdbID) : addFavorite(movie)}
            className="mt-4 min-h-[44px] rounded-lg bg-red-700 px-3 text-sm font-semibold hover:bg-red-600 sm:px-5"
          >
            {saved ? 'Remove favorite' : 'Save movie'}
          </button>
        </div>
        <img
          key={movie.imdbID}
          src={movie.Poster}
          alt=""
          className="featured-poster aspect-[2/3] w-full max-w-48 justify-self-end rounded-lg bg-gray-800 object-cover shadow-xl"
        />
      </div>
      {total > 1 && (
        <div className="movie-carousel-controls border-t border-white/10 px-4 py-2 sm:px-8 lg:px-12">
          {!reduced && <button type="button" onClick={() => setPlaying(!playing)}>
            {playing ? 'Pause' : 'Play featured movies'}
          </button>}
          <div className="movie-carousel-navigation">
            <button type="button" aria-label="Previous movie" onFocus={() => setPlaying(false)} onClick={() => move(-1)}>←</button>
            <span className="px-1 text-sm tabular-nums text-gray-300">{current + 1} / {total}</span>
            <button type="button" aria-label="Next movie" onFocus={() => setPlaying(false)} onClick={() => move(1)}>→</button>
          </div>
        </div>
      )}
    </section>
  );
}
