import { useEffect, useState } from 'react';
import axios from 'axios';

// Reads one list from the public Jolpica (Ergast) Formula 1 service.
export default function useSeasonFeed(path, select, enabled) {
  const [feed, setFeed] = useState({ data: [], status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return undefined;
    const controller = new AbortController();
    const { signal } = controller;
    axios.get('https://api.jolpi.ca/ergast/f1/' + path, { signal, timeout: 10000 })
      .then(({ data }) => {
        const records = select(data);
        if (!Array.isArray(records)) throw new Error('Unexpected Formula 1 response');
        if (!signal.aborted) setFeed({ data: records, status: 'ready' });
      })
      .catch(() => {
        if (!signal.aborted) setFeed({ data: [], status: 'error' });
      });
    return () => controller.abort();
  }, [attempt, path, select, enabled]);

  return {
    ...feed,
    retry: () => {
      setFeed({ data: [], status: 'loading' });
      setAttempt((previous) => previous + 1);
    },
  };
}
