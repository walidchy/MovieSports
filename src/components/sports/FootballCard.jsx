import React from 'react';
import MatchCard from './MatchCard';
import { footballMatch } from '../../utils/schedule';

export default function FootballCard({ fixture, match = footballMatch(fixture) }) {
  return <MatchCard match={match} original={fixture} sport="football" />;
}
