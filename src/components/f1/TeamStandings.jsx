import React from 'react';
import { teamStyle } from '../../data/teams';
import Car from './Car';
import Flag from './Flag';

// Every team has a lane. Its car stands as far along it as its share of the leader's points.
export default function TeamStandings({ standings, leader }) {
  return (
    <ol className="lanes">
      {standings.map(({ Constructor: team, position, points, wins }) => (
        <li key={team?.constructorId || position} style={{ ...teamStyle(team), '--share': leader ? Number(points) / leader : 0 }}>
          <span className="place">{position}</span>
          <div className="who">
            <b>{team?.name}</b>
            <small><Flag of={team?.nationality} />{Number(wins) > 0 ? `${wins} ${Number(wins) === 1 ? 'win' : 'wins'}` : team?.nationality}</small>
          </div>
          <div className="lane"><i><Car /></i></div>
          <strong className="points">{points}<small> {Number(points) === 1 ? 'pt' : 'pts'}</small></strong>
        </li>
      ))}
    </ol>
  );
}
