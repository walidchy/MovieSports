import React, { useEffect, useId, useRef, useState } from 'react';
import MovieCard from './MovieCard';
import useCarouselPlayback from '../../hooks/useCarouselPlayback';

function posterStep(track) {
  const [first, second] = track.children;
  return second ? second.offsetLeft - first.offsetLeft : 0;
}

export default function MovieRow({ title, movies, onViewCollection }) {
  const titleId = useId();
  const trackId = useId();
  const section = useRef(null);
  const track = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: true });
  const { playing, setPlaying, setHovered, reduced, active } = useCarouselPlayback(section);

  const updateEdges = () => {
    const { clientWidth, scrollLeft, scrollWidth } = track.current;
    const start = scrollLeft < 2;
    const end = scrollLeft + clientWidth >= scrollWidth - 2;
    setEdges((previous) => previous.start === start && previous.end === end ? previous : { start, end });
  };

  useEffect(() => {
    const observer = new ResizeObserver(updateEdges);
    observer.observe(track.current);
    updateEdges();
    return () => observer.disconnect();
  }, [movies]);

  const move = (direction) => {
    const node = track.current;
    setPlaying(false);
    const step = posterStep(node);
    if (!step) return;
    const count = Math.max(1, Math.floor(node.clientWidth / step));
    node.scrollBy({ left: direction * count * step, behavior: reduced ? 'instant' : 'smooth' });
  };

  useEffect(() => {
    if (!active || (edges.start && edges.end)) return;
    const timer = setInterval(() => {
      const node = track.current;
      if (node.scrollLeft + node.clientWidth >= node.scrollWidth - 2) {
        node.scrollTo({ left: 0, behavior: 'instant' });
      } else node.scrollBy({ left: posterStep(node), behavior: 'smooth' });
    }, 4500);
    return () => clearInterval(timer);
  }, [active, edges.start, edges.end]);

  return (
    <section ref={section} className="mb-8 min-w-0" aria-labelledby={titleId}>
      <header className="movie-row-heading">
        <h2 id={titleId} className="text-xl font-bold text-white md:text-2xl">{title}</h2>
        <div className="movie-carousel-controls">
          {onViewCollection && <button type="button" onClick={onViewCollection} aria-label={'See all ' + title}>See all <span aria-hidden="true">↗</span></button>}
          {!(edges.start && edges.end) && !reduced && <button type="button" aria-controls={trackId} aria-label={(playing ? 'Pause ' : 'Auto-scroll ') + title}
            onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Auto-scroll'}</button>}
          {!(edges.start && edges.end) && <div className="movie-carousel-navigation">
            <button type="button" aria-label={'Previous ' + title} aria-controls={trackId} aria-disabled={edges.start}
              onFocus={() => setPlaying(false)} onClick={() => !edges.start && move(-1)}>←</button>
            <button type="button" aria-label={'Next ' + title} aria-controls={trackId} aria-disabled={edges.end}
              onFocus={() => setPlaying(false)} onClick={() => !edges.end && move(1)}>→</button>
          </div>}
        </div>
      </header>
      <div ref={track} id={trackId}
        className="movie-track"
        onScroll={updateEdges}
        onPointerEnter={(event) => event.pointerType === 'mouse' && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onPointerDown={() => setPlaying(false)}
        onFocus={() => setPlaying(false)}
        tabIndex={edges.start && edges.end ? undefined : 0}
        role="group"
        aria-label={title + ' posters'}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
          event.preventDefault();
          move(event.key === 'ArrowLeft' ? -1 : 1);
        }}
      >
        {movies.map((movie, index) => (
          <div key={movie.imdbID + '-' + index} className="movie-track-item w-32 shrink-0 snap-start sm:w-40">
            <MovieCard movie={movie} />
          </div>
        ))}
      </div>
    </section>
  );
}
