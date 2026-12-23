import React from 'react';
import { teamStyle } from '../../data/teams';
import Flag from './Flag';
import Helmet from './Helmet';

const countWins = (wins) => (Number(wins) > 0 ? `${wins} ${Number(wins) === 1 ? 'win' : 'wins'}` : '');

function Name({ driver }) {
  const name = <>{driver?.givenName} <b>{driver?.familyName || 'Driver'}</b></>;
  return /^https?:/i.test(driver?.url ?? '')
    ? <a href={driver.url} target="_blank" rel="noopener noreferrer">{name}</a>
    : <span>{name}</span>;
}

// The podium stands in team colours. The bar under everyone else is their share of the leader's points.
export default function DriverStandings({ standings, leader, podium }) {
  return (
    <ol className="standings">
      {standings.map(({ Driver: driver, Constructors: constructors, position, points, wins }, index) => {
        const team = constructors?.at(-1);
        const top = podium && index < 3;
        return (
          <li key={driver?.driverId || position} className={top ? 'podium' : undefined} style={{ ...teamStyle(team), '--share': leader ? Number(points) / leader : 0 }}>
            <span className="place">{position}</span>
            <Helmet number={driver?.permanentNumber} />
            <div className="who">
              <Name driver={driver} />
              <small><Flag of={driver?.nationality} />{team?.name}</small>
            </div>
            <span className="wins">{countWins(wins)}</span>
            <strong className="points">{points}<small> {Number(points) === 1 ? 'pt' : 'pts'}</small></strong>
          </li>
        );
      })}
    </ol>
  );
}
