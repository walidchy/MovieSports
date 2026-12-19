import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { matchesSearch, matchStatuses } from '../../utils/schedule';

const PAGE_SIZE = 18;
const ordering = ['live', 'upcoming', 'finished', 'delayed', 'unknown'];

export default function SchedulePage({ title, noun, load, normalize, renderMatch }) {
  const [params, setParams] = useSearchParams();
  const [request, setRequest] = useState(0);
  const [result, setResult] = useState({});
  const today = new Date().toISOString().slice(0, 10);
  const rawDate = params.get('date');
  const date = /^\d{4}-\d{2}-\d{2}$/.test(rawDate ?? '') ? rawDate : today;
  const query = params.get('q') || '';
  const status = params.get('status') || '';
  const competition = params.get('league') || '';
  const loading = result.date !== date || result.request !== request;
  const error = !loading && result.error;
  const items = useMemo(() => (result.items ?? []).map((raw) => ({ raw, match: normalize(raw) })), [result.items, normalize]);

  useEffect(() => {
    const controller = new AbortController();
    load(date, controller.signal).then(
      (items) => {
        if (!controller.signal.aborted) setResult({ date, request, items });
      },
      (error) => {
        if (!controller.signal.aborted) setResult({ date, request, error });
      },
    );
    return () => controller.abort();
  }, [date, load, request]);

  const matches = items.filter(({ match }) => (
    (!status || match.state === status)
    && (!competition || match.competitionId === competition)
    && matchesSearch(query, match.home?.name, match.away?.name, match.competition, match.venue)
  )).sort((a, b) => ordering.indexOf(a.match.state) - ordering.indexOf(b.match.state)
    || (Date.parse(a.match.date) || Infinity) - (Date.parse(b.match.date) || Infinity));

  const leagues = [...new Map(items.filter(({ match }) => match.competitionId && match.competition)
    .map(({ match }) => [match.competitionId, match.competition]))].sort((a, b) => a[1].localeCompare(b[1]));
  const pages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Number.parseInt(params.get('page'), 10) || 1));
  const update = (name, value) => {
    const next = new URLSearchParams(params);
    if (name !== 'page') next.delete('page');
    if (name === 'date') next.delete('league');
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next, { replace: name === 'q' });
  };
  const reset = () => setParams(date === today ? {} : { date });

  return (
    <section className="sport-page" aria-labelledby="schedule-title">
      <header className="sport-heading">
        <span className="scoreboard-label">Match centre</span>
        <h1 id="schedule-title">{title}</h1>
        <p>Select a date to check fixtures and scores. Times shown in your local time zone.</p>
      </header>
      <div className="sport-filters">
        <label>Search<input type="search" value={query} onChange={(event) => update('q', event.target.value)} placeholder="Team, competition or venue" /></label>
        <label>Schedule date<input type="date" value={date} required onChange={(event) => {
          if (event.target.value) update('date', event.target.value);
        }} /></label>
        <label><span id="schedule-status">Status</span><select aria-labelledby="schedule-status" value={status} onChange={(event) => update('status', event.target.value)}>
          <option value="">All statuses</option>
          {Object.entries(matchStatuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select></label>
        {(leagues.length > 1 || competition) && <label><span id="schedule-competition">Competition</span><select aria-labelledby="schedule-competition" value={competition} onChange={(event) => update('league', event.target.value)}>
          <option value="">All competitions</option>
          {competition && !leagues.some(([id]) => id === competition) && <option value={competition}>Selected competition</option>}
          {leagues.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select></label>}
        {(query || status || competition) && <button type="button" className="sport-control" onClick={reset}>Clear filters</button>}
      </div>
      {loading ? <p className="sport-notice" role="status">Loading {noun}…</p>
        : error ? <div className="sport-notice" role="alert">
          {error.code === 'DATE_UNAVAILABLE' ? <>
            <p>{error.message}</p>
            {date !== today && <button className="sport-control" type="button" onClick={() => update('date', '')}>Go to today</button>}
          </> : <>
            <p>Could not load {noun} for this date.</p>
            <button className="sport-control" type="button" onClick={() => setRequest((value) => value + 1)}>Try again</button>
          </>}
        </div>
        : <>
          <p className="sport-count" role="status">
            {matches.length}{matches.length !== items.length ? ' of ' + items.length : ''} {items.length === 1 ? noun.slice(0, -1) : noun}
          </p>
          {items.length === 0 ? <p className="sport-notice">No {noun} listed for this date.</p>
            : matches.length === 0 ? <p className="sport-notice">No {noun} match your filters.</p>
            : <div className="sport-grid">
              {matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map(({ raw, match }) => renderMatch(raw, match))}
            </div>}
          {pages > 1 && <nav aria-label="Schedule pages" className="sport-pagination">
            <button type="button" className="sport-control" disabled={page <= 1} onClick={() => update('page', page - 1)}>Previous</button>
            <span>Page {page} of {pages}</span>
            <button type="button" className="sport-control" disabled={page >= pages} onClick={() => update('page', page + 1)}>Next</button>
          </nav>}
        </>}
    </section>
  );
}
