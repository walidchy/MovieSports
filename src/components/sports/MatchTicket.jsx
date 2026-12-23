import React, { useState } from 'react';
import { useSportsFavorites } from '../../hooks/useSportsFavorites';
import { basketballMatch, footballMatch, formatDate, matchStatuses } from '../../utils/schedule';
import DetailDialog, { DetailFacts } from '../common/DetailDialog';
import SaveButton from '../common/SaveButton';

const readers = { football: footballMatch, basketball: basketballMatch };

function TeamMark({ team, name }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="team-mark" aria-hidden="true">
      {team?.logo && !failed
        ? <img src={team.logo} alt="" width="36" height="36" loading="lazy" onError={() => setFailed(true)} />
        : team?.code || name.slice(0, 2).toUpperCase()}
    </span>
  );
}

function Teams({ match, showScore }) {
  const { homeScore, awayScore } = match;
  const over = match.state === 'finished' && showScore;
  return (
    <div className="teams">
      {[['Home', match.home, homeScore, awayScore], ['Away', match.away, awayScore, homeScore]].map(([side, team, score, other]) => {
        const name = team?.name || `${side} team`;
        return (
          <div className={`team${over && Number(score) < Number(other) ? ' is-behind' : ''}`} key={side}>
            <TeamMark key={team?.logo ?? name} team={team} name={name} />
            <strong>{name}</strong>
            {showScore && <span className="score" aria-label={`${side} score ${score ?? 'unavailable'}`}>{score ?? '–'}</span>}
          </div>
        );
      })}
    </div>
  );
}

function Stub({ match }) {
  const day = formatDate(match.date, { weekday: 'short', day: 'numeric', month: 'short' });
  if (match.state === 'live') return <><b>{match.clock || 'Live'}</b><span className="live">Live</span></>;
  if (match.state === 'finished') return <><b>FT</b><time dateTime={match.date}>{day}</time></>;
  if (match.state === 'delayed') return <><b>Off</b><span>{match.status || 'Delayed'}</span></>;
  return <><b><time dateTime={match.date}>{formatDate(match.date, { hour: '2-digit', minute: '2-digit' })}</time></b><span>{day}</span></>;
}

export default function MatchTicket({ record, sport, match = readers[sport](record) }) {
  const [open, setOpen] = useState(false);
  const { checkIsFavorite, toggleFavorite } = useSportsFavorites(sport);
  const title = `${match.home?.name || 'Home'} vs ${match.away?.name || 'Away'}`;
  const competition = match.competition || (sport === 'football' ? 'Football' : 'NBA');
  const showScore = !['upcoming', 'delayed'].includes(match.state) && (match.homeScore != null || match.awayScore != null);

  return (
    <article className="ticket" data-tone={sport} data-state={match.state}>
      <div className="ticket-body">
        <p className="ticket-line">{competition}</p>
        <Teams match={match} showScore={showScore} />
        <p className="ticket-line ticket-foot">
          <span>{match.venue}</span>
          <button type="button" className="ticket-open" aria-label={`Details for ${title}`} onClick={() => setOpen(true)}>Details</button>
        </p>
      </div>
      <div className="ticket-stub">
        <Stub match={match} />
        <SaveButton saved={checkIsFavorite(record)} title={title} onToggle={() => toggleFavorite(record)} />
      </div>
      {open && (
        <DetailDialog title={title} subtitle={competition} tone={sport} closeLabel="Close match details" onClose={() => setOpen(false)}
          banner={showScore && <p className="sheet-score">{match.homeScore ?? '–'}<span>:</span>{match.awayScore ?? '–'}</p>}>
          <DetailFacts rows={[
            ['Start time', formatDate(match.date, { dateStyle: 'full', timeStyle: 'short' })],
            ['Venue', match.venue],
            ['Status', match.status || matchStatuses[match.state]],
            ...match.details,
          ]} />
        </DetailDialog>
      )}
    </article>
  );
}
