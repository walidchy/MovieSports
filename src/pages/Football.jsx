import React from 'react';
import SchedulePage from '../components/sports/SchedulePage';
import FootballCard from '../components/sports/FootballCard';
import { getFootballFixtures } from '../services/sportsApi';
import { footballMatch } from '../utils/schedule';

export default function Football() {
  return <SchedulePage title="Football" noun="fixtures" load={getFootballFixtures} normalize={footballMatch}
    renderMatch={(fixture, match) => <FootballCard key={match.id} fixture={fixture} match={match} />} />;
}
