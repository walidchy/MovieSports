import { useCallback, useEffect, useRef, useState } from 'react';
import { getCollection, searchMovies } from '../services/movieApi';
import { MOVIE_CATEGORIES } from '../utils/constants';

export function useMovies() {
  const [movies, setMovies] = useState({});
  const [failures, setFailures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    Promise.all(MOVIE_CATEGORIES.map(async ({ id }) => {
      try {
        const found = await getCollection(id, signal);
        if (!signal.aborted) setMovies((previous) => ({ ...previous, [id]: found }));
      } catch (error) {
        if (!signal.aborted) setFailures((previous) => [...previous, { id, message: error.message }]);
      }
    })).then(() => {
      if (!signal.aborted) setLoading(false);
    });

    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setFailures([]);
    setLoading(true);
    setAttempt((previous) => previous + 1);
  }

  return { movies, failures, loading, retry };
}

export function useMovieSearch() {
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const request = useRef(null);

  useEffect(() => () => request.current?.abort(), []);

  const clearSearch = useCallback(() => {
    request.current?.abort();
    setSearchResults([]);
    setError(null);
    setLoading(false);
  }, []);

  const search = useCallback(async (query) => {
    request.current?.abort();
    request.current = new AbortController();
    const { signal } = request.current;
    setLoading(true);
    setError(null);
    setSearchResults([]);

    try {
      const found = await searchMovies(query, signal);
      if (!signal.aborted) setSearchResults(found);
    } catch (error) {
      if (!signal.aborted) setError(error.message);
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, []);

  return { searchResults, loading, error, search, clearSearch };
}
