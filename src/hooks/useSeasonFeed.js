import { useEffect, useState } from 'react';
import axios from 'axios';
import { readSeason } from '../services/formula1';

const empty = { data: [], season: null, waiting: false };

// Reads one list of the running season, or of the last one while the new season is still empty.
export default function useSeasonFeed(path, select, enabled) {
  const [feed, setFeed] = useState({ ...empty, status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return undefined;
    const controller = new AbortController();
    const { signal } = controller;
    const get = (address) => axios.get('https://api.jolpi.ca/ergast/f1/' + address, { signal, timeout: 10000 }).then(({ data }) => data);
    readSeason(get, path, select)
      .then(({ records, season, waiting }) => {
        if (!signal.aborted) setFeed({ data: records, season, waiting, status: 'ready' });
      })
      .catch(() => {
        if (!signal.aborted) setFeed({ ...empty, status: 'error' });
      });
    return () => controller.abort();
  }, [attempt, path, select, enabled]);

  return {
    ...feed,
    retry: () => {
      setFeed({ ...empty, status: 'loading' });
      setAttempt((previous) => previous + 1);
    },
  };
}
