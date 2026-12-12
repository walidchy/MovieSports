import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useFavorites } from '../../hooks/useFavorites';

export default function FeaturedCarousel({ movies }) {
  const [index, setIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(false);
  const swipeStart = useRef(null);
  const reducedMotion = useReducedMotion();
  const { favorites, addFavorite, removeFavorite } = useFavorites();
  const slides = movies.filter(({ Poster }) => Poster && Poster !== 'N/A').slice(0, 8);
  const total = slides.length;
  const current = index % total;
  const movie = slides[current];

  useEffect(() => {
    if (!autoplay || reducedMotion || total < 2) return;
    const timer = setInterval(() => setIndex((previous) => (previous + 1) % total), 5000);
    return () => clearInterval(timer);
  }, [autoplay, reducedMotion, total]);

  if (!movie) return null;

  const saved = favorites.some(({ imdbID }) => imdbID === movie.imdbID);
  const move = (step) => setIndex((previous) => (previous + step + total) % total);

  return (
    <section
      aria-label="Featured movies"
      className="relative isolate overflow-hidden rounded-2xl border border-white/10 bg-gray-900"
      onFocus={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setAutoplay(false);
      }}
      onTouchStart={(event) => {
        const { clientX, clientY } = event.touches[0];
        swipeStart.current = { clientX, clientY };
      }}
      onTouchEnd={(event) => {
        const start = swipeStart.current;
        swipeStart.current = null;
        if (!start || total < 2) return;
        const touch = event.changedTouches[0];
        const deltaX = touch.clientX - start.clientX;
        const deltaY = touch.clientY - start.clientY;
        if (Math.abs(deltaX) > Math.max(45, Math.abs(deltaY))) move(deltaX < 0 ? 1 : -1);
      }}
      onKeyDown={(event) => {
        if (total > 1 && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
          event.preventDefault();
          move(event.key === 'ArrowLeft' ? -1 : 1);
        }
      }}
    >
      <img src={movie.Poster} alt="" className="pointer-events-none absolute inset-0 -z-20 h-full w-full scale-110 object-cover opacity-25 blur-xl" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-gray-950 via-gray-950/80 to-gray-950/30" />
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(4.75rem,29%)] items-center gap-3 p-4 sm:gap-8 sm:p-8 lg:px-12">
        <div aria-live={autoplay ? 'off' : 'polite'}>
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-red-300">Featured movie</p>
          <h2 className="break-words text-xl font-bold leading-tight sm:text-4xl lg:text-5xl">{movie.Title}</h2>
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
          className="aspect-[2/3] w-full max-w-48 justify-self-end rounded-lg bg-gray-800 object-cover shadow-xl"
        />
      </div>
      {total > 1 && (
        <div className="flex flex-wrap items-center gap-2 border-t border-white/10 px-4 py-2 sm:px-8 lg:px-12">
          <button type="button" aria-label="Previous movie" onClick={() => move(-1)} className="h-11 w-11 rounded-lg bg-white/10 hover:bg-white/20">←</button>
          <button type="button" aria-label="Next movie" onClick={() => move(1)} className="h-11 w-11 rounded-lg bg-white/10 hover:bg-white/20">→</button>
          <span className="px-2 text-sm tabular-nums text-gray-300">{current + 1} / {total}</span>
          {!reducedMotion && (
            <button type="button" onClick={() => setAutoplay(!autoplay)} className="ml-auto min-h-[44px] rounded-lg px-3 text-sm text-gray-200 hover:bg-white/10">
              {autoplay ? 'Pause' : 'Auto-play'}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
