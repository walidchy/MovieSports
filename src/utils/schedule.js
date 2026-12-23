const statusGroups = {
  upcoming: ['TBD', 'NS', '0', '1'],
  live: ['1H', '2H', 'HT', 'ET', 'BT', 'P', 'LIVE', 'Q1', 'Q2', 'Q3', 'Q4', 'OT', '2'],
  finished: ['FT', 'AET', 'PEN', 'AOT', 'AWD', 'WO', '3'],
  delayed: ['PST', 'POST', 'SUSP', 'INT', 'ABD', 'CANC'],
};

export const matchStatuses = {
  upcoming: 'Upcoming',
  live: 'Live',
  finished: 'Finished',
  delayed: 'Delayed or cancelled',
  unknown: 'No status',
};

// The interface is in English, so dates are too. Times stay in the visitor's time zone.
export const formatDate = (value, options) => {
  const date = new Date(value);
  return value && Number.isFinite(date.getTime())
    ? new Intl.DateTimeFormat('en-GB', options).format(date)
    : 'Time TBD';
};

export const localToday = () => new Intl.DateTimeFormat('en-CA').format(new Date());

export function shiftDate(day, step) {
  const date = new Date(day + 'T12:00:00Z');
  date.setUTCDate(date.getUTCDate() + step);
  return date.toISOString().slice(0, 10);
}

export function daysUntil(time) {
  const days = Math.ceil((time - Date.now()) / 86400000);
  return days <= 1 ? 'within a day' : 'in ' + days + ' days';
}

function matchState(status) {
  const code = String(status?.short ?? '').toUpperCase();
  return Object.keys(statusGroups).find((group) => statusGroups[group].includes(code)) ?? 'unknown';
}

export function footballMatch(item) {
  const { fixture, teams, goals, league, score } = item;
  return {
    id: fixture?.id ?? item.id,
    home: teams?.home,
    away: teams?.away,
    homeScore: goals?.home,
    awayScore: goals?.away,
    date: fixture?.date,
    state: matchState(fixture?.status),
    status: fixture?.status?.long,
    clock: fixture?.status?.elapsed != null ? fixture.status.elapsed + '\u2032' : fixture?.status?.clock ?? null,
    competition: [league?.name, league?.country].filter(Boolean).join(' · '),
    competitionId: String(league?.id ?? league?.name ?? ''),
    venue: [fixture?.venue?.name, fixture?.venue?.city].filter(Boolean).join(', '),
    details: [
      ['Round', league?.round],
      ['Referee', fixture?.referee],
      ['Half-time score', scorePair(score?.halftime?.home, score?.halftime?.away)],
      ['Penalty shootout', scorePair(score?.penalty?.home, score?.penalty?.away)],
    ],
  };
}

function scorePair(home, away) {
  return home != null && away != null ? home + ' – ' + away : null;
}

export function basketballMatch(item) {
  const { teams, scores, date, status, league, arena } = item;
  const competition = typeof league === 'object' ? league?.name : league;
  const away = scores?.away ?? scores?.visitors;
  const inPeriod = (side, n) => side?.['quarter_' + n] ?? side?.linescore?.[n - 1];
  const periods = [1, 2, 3, 4].map((n) => ({ label: 'Q' + n, home: inPeriod(scores?.home, n), away: inPeriod(away, n) }));
  periods.push({ label: 'OT', home: scores?.home?.over_time ?? scores?.home?.linescore?.[4], away: away?.over_time ?? away?.linescore?.[4] });
  return {
    id: item.id,
    home: teams?.home,
    away: teams?.away ?? teams?.visitors,
    homeScore: scores?.home?.total ?? scores?.home?.points,
    awayScore: away?.total ?? away?.points,
    date: typeof date === 'string' ? date : date?.start,
    state: matchState(status),
    status: status?.long,
    clock: status?.clock,
    competition: competition === 'standard' ? 'NBA' : competition ?? 'NBA',
    competitionId: String(league?.id ?? competition ?? 'NBA'),
    venue: [arena?.name ?? arena?.arena, arena?.city].filter(Boolean).join(', '),
    details: [
      ['Season', league?.season ?? item.season],
      ['Stage', item.stage],
    ],
    periods: periods.filter(({ home, away: other }) => home != null && other != null),
  };
}

function normalize(value) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

export function matchesSearch(query, ...values) {
  const text = normalize(values.filter(Boolean).join(' '));
  return normalize(query).trim().split(/\s+/).every((word) => text.includes(word));
}

export function raceTimestamp(race) {
  if (!race.date) return NaN;
  return Date.parse(race.date + 'T' + (race.time || '23:59:59Z'));
}

export function raceDate(race) {
  if (!race.date) return 'Date TBD';
  if (!race.time) {
    return formatDate(race.date, { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
  }
  return formatDate(race.date + 'T' + race.time, { dateStyle: 'medium', timeStyle: 'short' });
}
