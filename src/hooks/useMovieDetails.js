import { useCallback, useEffect, useRef, useState } from 'react';
import { getEnhancedMovieDetails } from '../services/movieApi';

export default function useMovieDetails() {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const request = useRef(null);
  const closeDetails = useCallback(() => setDetails(null), []);

  useEffect(() => () => request.current?.abort(), []);

  // Opening another film replaces a request that is still on its way.
  async function openDetails(movie) {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);

    let result;
    try {
      result = await getEnhancedMovieDetails(movie.imdbID, controller.signal);
    } catch {
      result = movie;
    }
    if (!controller.signal.aborted) {
      request.current = null;
      setDetails(result);
      setLoading(false);
    }
  }

  return { details, loading, openDetails, closeDetails };
}
