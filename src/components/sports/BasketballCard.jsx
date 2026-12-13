import React from 'react';
import MatchCard from './MatchCard';
import { basketballMatch } from '../../utils/schedule';

export default function BasketballCard({ game, match = basketballMatch(game) }) {
  return <MatchCard match={match} original={game} sport="basketball" />;
}
