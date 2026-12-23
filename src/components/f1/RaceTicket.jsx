import React, { useState } from 'react';
import { useSportsFavorites } from '../../hooks/useSportsFavorites';
import { daysUntil, formatDate, raceDate, raceTimestamp } from '../../utils/schedule';
import DetailDialog, { DetailFacts, DetailLink } from '../common/DetailDialog';
import SaveButton from '../common/SaveButton';
import Circuit, { circuitLength } from './Circuit';
import Flag from './Flag';

const sessions = {
  FirstPractice: 'Practice 1', SecondPractice: 'Practice 2', ThirdPractice: 'Practice 3',
  SprintQualifying: 'Sprint qualifying', SprintShootout: 'Sprint shootout',
  Sprint: 'Sprint', Qualifying: 'Qualifying',
};

export default function RaceTicket({ race, next = false }) {
  const [open, setOpen] = useState(false);
  const { checkIsFavorite, toggleFavorite } = useSportsFavorites('formula1');
  const location = race.Circuit?.Location;
  const place = [location?.locality, location?.country].filter(Boolean).join(', ') || race.location;
  const circuit = race.Circuit?.circuitName || race.circuit;
  const track = race.Circuit?.circuitId;
  const record = { ...race, circuit, location: place };
  const start = raceTimestamp(race);
  const past = start < Date.now();
  const state = next ? 'Next race' : !Number.isFinite(start) ? 'Date to be confirmed' : past ? 'Raced' : 'Upcoming';
  const moment = race.time ? `${race.date}T${race.time}` : race.date;
  const zone = race.time ? undefined : 'UTC';
  const weekend = Object.entries(sessions).filter(([key]) => race[key]?.date).map(([key, label]) => ({ label, data: race[key] }));
  if (race.date) weekend.push({ label: 'Grand Prix', data: race });
  weekend.sort((a, b) => raceTimestamp(a.data) - raceTimestamp(b.data));

  return (
    <article className={`ticket race${next ? ' race-next' : ''}`} data-tone="formula1" data-state={past ? 'finished' : 'upcoming'}>
      <div className="ticket-body">
        <p className="ticket-line">{race.round ? `Round ${race.round}` : 'Formula 1'}{next && ` · Next race, ${daysUntil(start)}`}</p>
        <h3>{race.raceName}</h3>
        <p>{circuit}</p>
        <Circuit id={track} lap={next} />
        <p className="ticket-line ticket-foot">
          <span><Flag of={location?.country} />{place}</span>
          <button type="button" className="ticket-open" aria-label={`Details for the ${race.raceName}`} onClick={() => setOpen(true)}>Details</button>
        </p>
      </div>
      <div className="ticket-stub">
        <b>{race.date ? formatDate(moment, { day: 'numeric', timeZone: zone }) : '?'}</b>
        <time dateTime={race.date ? moment : undefined}>
          {race.date ? formatDate(moment, { month: 'long', timeZone: zone }) : 'Date to come'}
          {race.time && <><br />{formatDate(moment, { hour: '2-digit', minute: '2-digit' })}</>}
        </time>
        <SaveButton saved={checkIsFavorite(record)} title={race.raceName} onToggle={() => toggleFavorite(record)} />
      </div>
      {open && (
        <DetailDialog title={race.raceName} subtitle={[race.season, race.round && `Round ${race.round}`, state].filter(Boolean).join(' · ')}
          tone="formula1" closeLabel="Close race details" onClose={() => setOpen(false)} banner={<Circuit id={track} lap />}>
          <DetailFacts rows={[['Circuit', circuit], ['One lap', circuitLength(track)], ['Location', place]]} />
          {weekend.length > 0 && (
            <>
              <h3>Race weekend</h3>
              <DetailFacts rows={weekend.map(({ label, data }) => [label, raceDate(data)])} />
            </>
          )}
          <div className="button-row">
            <DetailLink href={race.url}>About this race</DetailLink>
            <DetailLink href={race.Circuit?.url}>About the circuit</DetailLink>
          </div>
        </DetailDialog>
      )}
    </article>
  );
}
