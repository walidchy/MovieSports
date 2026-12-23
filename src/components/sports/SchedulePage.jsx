import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { localToday, matchesSearch, matchStatuses } from '../../utils/schedule';
import Notice, { Placeholders, Retry } from '../common/Notice';
import DayStrip from './DayStrip';
import MatchTicket from './MatchTicket';
import SportHead from './SportHead';

const pageSize = 18;
const ordering = ['live', 'upcoming', 'finished', 'delayed', 'unknown'];
const headings = { live: 'On now', upcoming: 'Coming up', finished: 'Full time', delayed: 'Delayed or cancelled', unknown: 'Waiting for a status' };

export default function SchedulePage({ sport, title, noun, load, normalize }) {
  const [params, setParams] = useSearchParams();
  const [request, setRequest] = useState(0);
  const [result, setResult] = useState({});
  const today = localToday();
  const rawDate = params.get('date');
  const date = /^\d{4}-\d{2}-\d{2}$/.test(rawDate ?? '') && !Number.isNaN(Date.parse(rawDate)) ? rawDate : today;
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

  const listed = items.filter(({ match }) => (
    (!competition || match.competitionId === competition)
    && matchesSearch(query, match.home?.name, match.away?.name, match.competition, match.venue)
  ));
  const matches = listed.filter(({ match }) => !status || match.state === status)
    .sort((a, b) => ordering.indexOf(a.match.state) - ordering.indexOf(b.match.state)
      || (Date.parse(a.match.date) || Infinity) - (Date.parse(b.match.date) || Infinity));
  const leagues = [...new Map(items.filter(({ match }) => match.competitionId && match.competition)
    .map(({ match }) => [match.competitionId, match.competition]))].sort((a, b) => a[1].localeCompare(b[1]));
  const pages = Math.max(1, Math.ceil(matches.length / pageSize));
  const page = Math.min(pages, Math.max(1, Number.parseInt(params.get('page'), 10) || 1));
  const shown = matches.slice((page - 1) * pageSize, page * pageSize);

  const update = (name, value) => {
    const next = new URLSearchParams(params);
    if (name !== 'page') next.delete('page');
    if (name === 'date') next.delete('league');
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next, { replace: name === 'q' });
  };
  const goTo = (day) => update('date', day === today ? '' : day);
  const reset = () => setParams(date === today ? {} : { date });

  return (
    <div data-tone={sport}>
      <SportHead sport={sport} title={title} id="schedule-title">
        <DayStrip date={date} today={today} onChange={goTo} />
      </SportHead>
      <section className="frame schedule" aria-labelledby="schedule-title">
        <div className="schedule-tools">
          <label className="search">
            <Search aria-hidden="true" size={20} />
            <input type="search" value={query} aria-label="Search matches" placeholder="Team, competition or venue" onChange={(event) => update('q', event.target.value)} />
          </label>
          {(leagues.length > 1 || competition) && (
            <label className="select">
              <span className="sr-only">Competition</span>
              <select value={competition} onChange={(event) => update('league', event.target.value)}>
                <option value="">All competitions</option>
                {competition && !leagues.some(([id]) => id === competition) && <option value={competition}>Selected competition</option>}
                {leagues.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
            </label>
          )}
          <label className="select">
            <span className="sr-only">Another date</span>
            <input type="date" value={date} required onChange={(event) => event.target.value && goTo(event.target.value)} />
          </label>
        </div>

        {!loading && !error && items.length > 0 && (
          <div className="chips" role="group" aria-label="Match status">
            <button type="button" aria-pressed={!status} onClick={() => update('status', '')}>All<small>{listed.length}</small></button>
            {Object.entries(matchStatuses).map(([value, label]) => {
              const count = listed.filter(({ match }) => match.state === value).length;
              return (count > 0 || status === value) && (
                <button type="button" key={value} aria-pressed={status === value} onClick={() => update('status', value)}>{label}<small>{count}</small></button>
              );
            })}
          </div>
        )}

        {loading ? <Placeholders label={`Loading ${noun}`} shape="ticket" />
          : error ? (error.code === 'DATE_UNAVAILABLE'
            ? <Notice role="alert" action={date !== today && <button type="button" className="button" onClick={() => goTo(today)}>Go to today</button>}>{error.message}</Notice>
            : <Retry onRetry={() => setRequest((value) => value + 1)}>Could not load {noun} for this day.</Retry>)
          : !items.length ? <Notice>No {noun} on this day. Pick another one above.</Notice>
          : !matches.length ? <Notice action={<button type="button" className="button" onClick={reset}>Clear filters</button>}>No {noun} match your filters.</Notice>
          : ordering.map((state) => {
            const group = shown.filter(({ match }) => match.state === state);
            return group.length > 0 && (
              <section key={state} aria-label={headings[state]}>
                <h2 className="group-title">{headings[state]}</h2>
                <div className="ticket-grid">
                  {group.map(({ raw, match }) => <MatchTicket key={match.id} record={raw} match={match} sport={sport} />)}
                </div>
              </section>
            );
          })}

        {!loading && pages > 1 && (
          <nav aria-label="Schedule pages" className="pages">
            <button type="button" className="button" disabled={page <= 1} onClick={() => update('page', page - 1)}>Previous</button>
            <span>Page {page} of {pages}</span>
            <button type="button" className="button" disabled={page >= pages} onClick={() => update('page', page + 1)}>Next</button>
          </nav>
        )}
      </section>
    </div>
  );
}
