import { Heart } from 'lucide-react';
import React, { useState } from 'react';
import DetailDialog, { DetailFacts, DetailLink } from '../common/DetailDialog';
import { raceDate, raceTimestamp } from '../../utils/schedule';

const sessions = {
  FirstPractice: 'Practice 1', SecondPractice: 'Practice 2', ThirdPractice: 'Practice 3',
  SprintQualifying: 'Sprint qualifying', SprintShootout: 'Sprint shootout',
  Sprint: 'Sprint', Qualifying: 'Qualifying',
};

export default function RaceCard({ race, next = false, saved, onSave }) {
  const [open, setOpen] = useState(false);
  const location = race.Circuit?.Location;
  const place = [location?.locality, location?.country].filter(Boolean).join(', ') || race.location;
  const circuit = race.Circuit?.circuitName || race.circuit;
  const scheduled = Number.isFinite(raceTimestamp(race));
  const state = next ? 'Next race' : !scheduled ? 'Date TBD' : raceTimestamp(race) < Date.now() ? 'Past race' : 'Upcoming';
  const schedule = Object.entries(sessions).filter(([key]) => race[key]?.date)
    .map(([key, label]) => ({ label, data: race[key] }));
  if (race.date) schedule.push({ label: 'Grand Prix', data: race });
  schedule.sort((a, b) => raceTimestamp(a.data) - raceTimestamp(b.data));

  return <article className="sport-card race-card record-card" data-tone="formula1">
    <div className="sport-card-meta">
      <span>{race.round ? 'Round ' + race.round : 'Formula 1'}</span>
      <span className={'sport-status ' + (next ? 'sport-status-upcoming' : '')}>{state}</span>
    </div>
    <h2>{race.raceName}</h2>
    <div className="race-location">
      {circuit && <p>{circuit}</p>}
      {place && <p>{place}</p>}
    </div>
    <div className="sport-card-footer">
      <time dateTime={race.date ? race.date + (race.time ? 'T' + race.time : '') : undefined}>{raceDate(race)}</time>
      <div className="record-actions">
        <button type="button" className="record-button" onClick={() => setOpen(true)}>Race details</button>
        <button type="button" className="record-button record-favorite" aria-label={'Favorite ' + race.raceName}
          aria-pressed={saved} onClick={onSave}><span aria-hidden="true"><Heart aria-hidden="true" size="1em" className="inline-block" fill={saved ? "currentColor" : "none"} /></span></button>
      </div>
    </div>
    {open && <DetailDialog title={race.raceName} subtitle={[race.season, race.round && 'Round ' + race.round].filter(Boolean).join(' · ')}
      tone="formula1" closeLabel="Close race details" onClose={() => setOpen(false)}>
      <DetailFacts rows={[[ 'Circuit', circuit ], [ 'Location', place ], [ 'Status', state ]]} />
      {schedule.length > 0 && <section className="record-section">
        <h3>Weekend sessions</h3>
        <ol className="record-timeline">{schedule.map(({ label, data }) => (
          <li key={label}><strong>{label}</strong><time dateTime={data.date + (data.time ? 'T' + data.time : '')}>{raceDate(data)}</time></li>
        ))}</ol>
      </section>}
      <div className="record-actions record-section">
        <DetailLink href={race.url}>Race info</DetailLink>
        <DetailLink href={race.Circuit?.url}>Circuit info</DetailLink>
      </div>
    </DetailDialog>}
  </article>;
}
