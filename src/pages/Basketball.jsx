import React from 'react';
import SchedulePage from '../components/sports/SchedulePage';
import BasketballCard from '../components/sports/BasketballCard';
import { getNBAGames } from '../services/sportsApi';
import { basketballMatch } from '../utils/schedule';

export default function Basketball() {
  return <SchedulePage title="NBA Basketball" noun="games" load={getNBAGames} normalize={basketballMatch}
    renderMatch={(game, match) => <BasketballCard key={match.id} game={game} match={match} />} />;
}
