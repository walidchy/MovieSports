import { useCallback, useEffect, useRef, useState } from 'react';
import { getEnhancedMovieDetails } from '../services/movieApi';

export default function useMovieDetails() {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const request = useRef(null);
  const closeDetails = useCallback(() => setDetails(null), []);

  useEffect(() => () => request.current?.abort(), []);

  async function openDetails(movie) {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);

    let result;
    try {
      result = await getEnhancedMovieDetails(movie.imdbID, controller.signal);
    } catch {
      result = movie;
    } finally {
      request.current = null;
    }
    if (!controller.signal.aborted) {
      setDetails(result);
      setLoading(false);
    }
  }

  return { details, loading, openDetails, closeDetails };
}
