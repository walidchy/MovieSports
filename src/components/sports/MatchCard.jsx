import { Heart } from 'lucide-react';
import React, { useState } from 'react';
import { useSportsFavorites } from '../../hooks/useSportsFavorites';
import { formatDate, matchStatuses } from '../../utils/schedule';
import DetailDialog, { DetailFacts } from '../common/DetailDialog';

function TeamMark({ team, name }) {
  const [failed, setFailed] = useState(false);
  return <span className="match-mark" aria-hidden="true">
    {team?.logo && !failed
      ? <img src={team.logo} alt="" width="36" height="36" loading="lazy" onError={() => setFailed(true)} />
      : <span>{team?.code || name.slice(0, 2).toUpperCase()}</span>}
  </span>;
}

function Scoreboard({ match, showScore }) {
  return <div className="match-teams">{[
    ['Home', match.home, match.homeScore], ['Away', match.away, match.awayScore],
  ].map(([side, team, score]) => {
    const name = team?.name || side + ' team';
    return <div className="match-team" key={side}>
      <TeamMark key={team?.logo ?? name} team={team} name={name} />
      <div><span className="match-side">{side}</span><strong>{name}</strong></div>
      {showScore && <span className="match-score" aria-label={side + ' score ' + (score ?? 'unavailable')}>{score ?? '–'}</span>}
    </div>;
  })}</div>;
}

export default function MatchCard({ match, original, sport }) {
  const [open, setOpen] = useState(false);
  const { checkIsFavorite, toggleFavorite } = useSportsFavorites(sport);
  const saved = checkIsFavorite(original);
  const title = (match.home?.name || 'Home') + ' vs ' + (match.away?.name || 'Away');
  const date = formatDate(match.date, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  const fullDate = formatDate(match.date, { dateStyle: 'full', timeStyle: 'short' });
  const competition = match.competition || (sport === 'football' ? 'Football' : 'NBA');
  const status = match.state === 'delayed' ? match.status || 'Delayed' : matchStatuses[match.state];
  const showScore = !['upcoming', 'delayed'].includes(match.state) && (match.homeScore != null || match.awayScore != null);
  const details = [['Start time', fullDate], ['Venue', match.venue], ['Status', match.status || status], ...match.details];

  return <article className="sport-card match-card record-card" data-tone={sport}>
    <div className="sport-card-meta">
      <span className="sport-competition">{competition}</span>
      <span className={'sport-status sport-status-' + match.state}>
        {status}{match.state === 'live' && match.clock ? ' · ' + match.clock : ''}
      </span>
    </div>
    <Scoreboard match={match} showScore={showScore} />
    <div className="sport-card-footer">
      <time dateTime={match.date}>{date}</time>
      <div className="record-actions">
        <button type="button" className="record-button" onClick={() => setOpen(true)}>Details</button>
        <button type="button" className="record-button record-favorite" aria-label={'Favorite ' + title} aria-pressed={saved}
          onClick={() => toggleFavorite(original)}><span aria-hidden="true"><Heart aria-hidden="true" size="1em" className="inline-block" fill={saved ? "currentColor" : "none"} /></span></button>
      </div>
    </div>
    {open && <DetailDialog title={title} subtitle={competition} tone={sport} closeLabel="Close match details" onClose={() => setOpen(false)}>
      <div className="record-scoreboard">
        <Scoreboard match={match} showScore={showScore} />
      </div>
      <section className="record-section">
        <h3>{sport === 'basketball' ? 'Game information' : 'Match information'}</h3>
        <DetailFacts rows={details} />
      </section>
    </DetailDialog>}
  </article>;
}
