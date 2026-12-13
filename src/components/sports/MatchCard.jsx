import React, { useId, useRef } from 'react';
import { useSportsFavorites } from '../../hooks/useSportsFavorites';
import { formatDate, matchStatuses } from '../../utils/schedule';

function Team({ team, side, score, showScore }) {
  const name = team?.name || side + ' team';
  return (
    <div className="match-team">
      {team?.logo
        ? <img src={team.logo} alt="" width="32" height="32" loading="lazy" />
        : <span className="match-initials" aria-hidden="true">{team?.code || name.slice(0, 2).toUpperCase()}</span>}
      <div>
        <span className="match-side">{side}</span>
        <strong>{name}</strong>
      </div>
      {showScore && <span className="match-score">{score ?? '–'}</span>}
    </div>
  );
}

export default function MatchCard({ match, original, sport }) {
  const dialog = useRef(null);
  const titleId = useId();
  const { checkIsFavorite, toggleFavorite } = useSportsFavorites(sport);
  const saved = checkIsFavorite(original);
  const title = (match.home?.name || 'Home') + ' vs ' + (match.away?.name || 'Away');
  const time = formatDate(match.date, { hour: 'numeric', minute: '2-digit' });
  const fullDate = formatDate(match.date, { dateStyle: 'full', timeStyle: 'short' });
  const showScore = !['upcoming', 'delayed'].includes(match.state)
    && (match.homeScore != null || match.awayScore != null);
  const detailRows = [
    ['Start time', fullDate], ['Competition', match.competition], ['Venue', match.venue], ...match.details,
  ].filter(([, value]) => value != null && value !== '');

  return (
    <article className="sport-card match-card">
      <div className="sport-card-meta">
        <span className="sport-competition">{match.competition || (sport === 'football' ? 'Football' : 'NBA')}</span>
        <span className={'sport-status sport-status-' + match.state}>
          {match.state === 'delayed' ? match.status || 'Delayed' : matchStatuses[match.state]}
          {match.state === 'live' && match.clock ? ' · ' + match.clock : ''}
        </span>
      </div>
      <div className="match-teams">
        <Team team={match.home} side="Home" showScore={showScore} score={match.homeScore} />
        <Team team={match.away} side="Away" showScore={showScore} score={match.awayScore} />
      </div>
      <div className="sport-card-footer">
        <time dateTime={match.date}>{time}</time>
        <button type="button" onClick={() => dialog.current.showModal()}>Details</button>
        <button type="button" aria-label={'Favorite ' + title} aria-pressed={saved} onClick={() => toggleFavorite(original)}>
          <span aria-hidden="true">{saved ? '♥' : '♡'}</span>
        </button>
      </div>
      <dialog ref={dialog} className="sport-dialog" aria-labelledby={titleId}>
        <div className="sport-card-meta">
          <h2 id={titleId}>{title}</h2>
          <form method="dialog"><button type="submit" className="sport-control" aria-label="Close match details">Close</button></form>
        </div>
        <p>{match.status || matchStatuses[match.state]}</p>
        <dl>{detailRows.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}</dl>
      </dialog>
    </article>
  );
}
