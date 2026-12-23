import React, { useEffect, useId, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import MovieCard from './MovieCard';

export default function MovieRow({ title, movies, onViewCollection }) {
  const titleId = useId();
  const trackId = useId();
  const track = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: true });
  const fits = edges.start && edges.end;

  const updateEdges = () => {
    const { clientWidth, scrollLeft, scrollWidth } = track.current;
    const start = scrollLeft < 2;
    const end = scrollLeft + clientWidth >= scrollWidth - 2;
    setEdges((previous) => (previous.start === start && previous.end === end ? previous : { start, end }));
  };

  useEffect(() => {
    const observer = new ResizeObserver(updateEdges);
    observer.observe(track.current);
    updateEdges();
    return () => observer.disconnect();
  }, [movies]);

  // A page is as many whole posters as fit, so none is skipped or cut.
  const turn = (direction) => {
    const [first, second] = track.current.children;
    if (!second) return;
    const step = second.offsetLeft - first.offsetLeft;
    const count = Math.max(1, Math.floor(track.current.clientWidth / step));
    track.current.scrollBy({ left: direction * count * step });
  };

  return (
    <section className="movie-row" aria-labelledby={titleId}>
      <header>
        <h2 id={titleId}>{title}</h2>
        <button type="button" className="text-button" onClick={onViewCollection} aria-label={`See all ${title}`}>See all</button>
        {!fits && (
          <div className="movie-row-turn">
            <button type="button" className="icon-button" aria-label={`Previous ${title}`} aria-controls={trackId} disabled={edges.start} onClick={() => turn(-1)}>
              <ArrowLeft aria-hidden="true" size={20} />
            </button>
            <button type="button" className="icon-button" aria-label={`Next ${title}`} aria-controls={trackId} disabled={edges.end} onClick={() => turn(1)}>
              <ArrowRight aria-hidden="true" size={20} />
            </button>
          </div>
        )}
      </header>
      <div ref={track} id={trackId} className="movie-track" onScroll={updateEdges} tabIndex={fits ? undefined : 0} role="group" aria-label={`${title} posters`}>
        {movies.map((movie) => <MovieCard key={movie.imdbID} movie={movie} />)}
      </div>
    </section>
  );
}
