import React from 'react';
import SchedulePage from '../components/sports/SchedulePage';
import { getNBAGames } from '../services/sportsApi';
import { basketballMatch } from '../utils/schedule';

export default function Basketball() {
  return <SchedulePage sport="basketball" title="NBA basketball" noun="games" load={getNBAGames} normalize={basketballMatch} />;
}
