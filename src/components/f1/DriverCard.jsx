import React, { useState } from 'react';
import DetailDialog, { DetailFacts, DetailLink } from '../common/DetailDialog';

export default function DriverCard({ standing }) {
  const [open, setOpen] = useState(false);
  const { Driver, Constructors, position, points, wins } = standing;
  const name = [Driver?.givenName, Driver?.familyName].filter(Boolean).join(' ') || 'Driver';
  const teams = Constructors?.map(({ name: team }) => team).filter(Boolean).join(', ');
  return <li className="sport-card record-card driver-card" data-tone="formula1">
    <div className="driver-summary">
      <span className="driver-rank">#{position}</span>
      <div className="standings-driver"><h2>{name}</h2>{teams && <p>{teams}</p>}</div>
      <div className="standings-score"><strong>{points} pts</strong><span>{wins} wins</span></div>
    </div>
    <div className="sport-card-footer">
      {Driver?.nationality && <span>{Driver.nationality}</span>}
      <button type="button" className="record-button" onClick={() => setOpen(true)}>Driver details <span aria-hidden="true">↗</span></button>
    </div>
    {open && <DetailDialog title={name} subtitle={teams} tone="formula1" closeLabel="Close driver details" onClose={() => setOpen(false)}>
      <DetailFacts rows={[[ 'Championship position', position ], [ 'Points', points ], [ 'Wins', wins ], [ 'Nationality', Driver?.nationality ]]} />
      {Driver?.url && <div className="record-actions record-section"><DetailLink href={Driver.url}>Driver info</DetailLink></div>}
    </DetailDialog>}
  </li>;
}
