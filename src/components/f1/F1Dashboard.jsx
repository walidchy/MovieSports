import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useSearchParams } from 'react-router-dom';
import { useSportsFavorites } from '../../hooks/useSportsFavorites';
import { matchesSearch, raceTimestamp } from '../../utils/schedule';
import RaceCard from './RaceCard';
import DriverCard from './DriverCard';

const extractRaces = (data) => data?.MRData?.RaceTable?.Races;
const extractStandings = (data) => {
  const lists = data?.MRData?.StandingsTable?.StandingsLists;
  return lists?.length === 0 ? [] : lists?.[0]?.DriverStandings;
};

function useSeasonFeed(path, select, enabled) {
  const [feed, setFeed] = useState({ data: [], status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return;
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

export default function F1Dashboard() {
  const [params, setParams] = useSearchParams();
  const isCalendar = params.get('tab') !== 'standings';
  const calendar = useSeasonFeed('current.json', extractRaces, isCalendar);
  const standings = useSeasonFeed('current/driverstandings.json', extractStandings, !isCalendar);
  const { checkIsFavorite, toggleFavorite } = useSportsFavorites('formula1');
  const feed = isCalendar ? calendar : standings;
  const query = params.get('q') || '';
  const status = params.get('status') || '';
  const now = Date.now();
  const nextRace = calendar.data.reduce((next, race) => (
    raceTimestamp(race) > now && (!next || raceTimestamp(race) < raceTimestamp(next)) ? race : next
  ), null);
  const update = (name, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next, { replace: name === 'q' });
  };

  const results = isCalendar
    ? feed.data.filter((race) => {
      const time = raceTimestamp(race);
      const phase = !Number.isFinite(time) ? 'tbd' : time < now ? 'past' : 'upcoming';
      return (!status || status === phase) && matchesSearch(query, race.raceName, race.Circuit?.circuitName,
        race.Circuit?.Location?.locality, race.Circuit?.Location?.country);
    })
    : feed.data.filter(({ Driver, Constructors }) => matchesSearch(query,
      Driver?.givenName, Driver?.familyName, Driver?.code, ...(Constructors || []).map((team) => team.name)));

  return (
    <section className="sport-page" aria-labelledby="f1-heading">
      <header className="sport-heading">
        <h1 id="f1-heading">Formula 1</h1>
        <p>Race weekends and the driver championship.</p>
      </header>
      <nav className="sport-tabs" aria-label="Formula 1 views">
        <button type="button" aria-pressed={isCalendar} onClick={() => !isCalendar && setParams({})}>Race calendar</button>
        <button type="button" aria-pressed={!isCalendar} onClick={() => isCalendar && setParams({ tab: 'standings' })}>Driver standings</button>
      </nav>
      <div className="sport-filters">
        <label>{isCalendar ? 'Search races' : 'Search drivers or teams'}
          <input type="search" value={query} onChange={(event) => update('q', event.target.value)}
            placeholder={isCalendar ? 'Grand Prix, circuit or country' : 'Driver or constructor'} />
        </label>
        {isCalendar && <label><span id="race-status">Race status</span><select aria-labelledby="race-status" value={status} onChange={(event) => update('status', event.target.value)}>
          <option value="">All races</option><option value="upcoming">Upcoming</option>
          <option value="past">Past</option><option value="tbd">Date TBD</option>
        </select></label>}
        {(query || (isCalendar && status)) && <button type="button" className="sport-control"
          onClick={() => setParams(isCalendar ? {} : { tab: 'standings' })}>Clear filters</button>}
      </div>
      {feed.status === 'loading' ? <p className="sport-notice" role="status">Loading Formula 1 data…</p>
        : feed.status === 'error' ? <div className="sport-notice" role="alert">
          <p>{isCalendar ? 'The race calendar could not load.' : 'Driver standings could not load.'}</p>
          <button className="sport-control" type="button" onClick={feed.retry}>Try again</button>
        </div>
        : <>
          <p className="sport-count" role="status">
            {results.length}{results.length !== feed.data.length ? ' of ' + feed.data.length : ''} {isCalendar ? 'race' : 'driver'}{feed.data.length === 1 ? '' : 's'}
          </p>
          {!results.length ? <p className="sport-notice">{feed.data.length ? 'No results match your filters.' : 'No entries published yet.'}</p>
            : isCalendar ? <div className="sport-grid">
              {results.map((race) => {
                const item = { ...race, circuit: race.Circuit?.circuitName,
                  location: [race.Circuit?.Location?.locality, race.Circuit?.Location?.country].filter(Boolean).join(', ') };
                return <RaceCard key={race.round} race={race} next={race === nextRace}
                  saved={checkIsFavorite(item)} onSave={() => toggleFavorite(item)} />;
              })}
            </div>
            : <ol className="sport-standings">
              {results.map((standing) => (
                <DriverCard key={standing.Driver?.driverId || standing.position} standing={standing} />
              ))}
            </ol>}
        </>}
    </section>
  );
}
