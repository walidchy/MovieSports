import React from 'react';
import SchedulePage from '../components/sports/SchedulePage';
import { getFootballFixtures } from '../services/sportsApi';
import { footballMatch } from '../utils/schedule';

export default function Football() {
  return <SchedulePage sport="football" title="Football" noun="matches" load={getFootballFixtures} normalize={footballMatch} />;
}
