import { publicJSON } from './cinemeta.js';

function normalize(event, nba) {
  const game = event.competitions?.[0];
  const side = role => game?.competitors?.find(team => team.homeAway === role);
  const home = side('home'), away = side('away');
  if (!home?.team || !away?.team || !event.date) return null;
  const state = game.status || event.status;
  const type = state?.type || {};
  const delayed = /POSTPONED|CANCEL|SUSPEND|DELAY|ABANDON/.test(type.name);
  const short = delayed ? 'POST' : ({ pre: 'NS', in: 'LIVE', post: 'FT' })[type.state];
  const status = { short, long: type.description, clock: short === 'LIVE' ? state.displayClock : undefined };
  const team = ({ team }) => ({ id: team.id, name: team.displayName || team.name, logo: team.logo });
  const teams = { home: team(home), away: team(away) };
  const venue = { name: game.venue?.fullName, city: game.venue?.address?.city };
  const total = side => ['FT', 'LIVE'].includes(short) ? side.score : null;
  const id = 'espn-' + event.id;
  if (nba) {
    const score = side => ({
      total: total(side),
      linescore: side.linescores?.map(period => period.displayValue ?? period.value),
    });
    return { id, date: event.date, status, teams, arena: venue,
      league: { id: 12, name: 'NBA', season: event.season?.year },
      scores: { home: score(home), away: score(away) } };
  }
  const competition = event.season?.slug?.replace(/^\d{4}(-\d{2})?-/, '') || 'football';
  const name = competition.replaceAll('-', ' ').replace(/\b\w/g, char => char.toUpperCase());
  return { teams, fixture: { id, date: event.date, status, venue }, league: { id: competition, name },
    goals: { home: total(home), away: total(away) } };
}

export async function scoreboard(feed, date) {
  const nba = feed === 'basketball';
  const league = nba ? 'basketball/nba' : 'soccer/all';
  const url = 'https://site.api.espn.com/apis/site/v2/sports/' + league + '/scoreboard?dates=' + date.replaceAll('-', '');
  const { events } = await publicJSON(url);
  return { response: events.map(event => normalize(event, nba)).filter(Boolean) };
}
