import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import useSeasonFeed from '../hooks/useSeasonFeed';
import { matchesSearch, raceTimestamp } from '../utils/schedule';
import Notice, { Placeholders, Retry } from '../components/common/Notice';
import SportHead from '../components/sports/SportHead';
import RaceTicket from '../components/f1/RaceTicket';
import DriverStandings from '../components/f1/DriverStandings';
import TeamStandings from '../components/f1/TeamStandings';

const standingsIn = (key) => (data) => {
  const lists = data?.MRData?.StandingsTable?.StandingsLists;
  return lists?.length === 0 ? [] : lists?.[0]?.[key];
};
const readRaces = (data) => data?.MRData?.RaceTable?.Races;
const readDrivers = standingsIn('DriverStandings');
const readTeams = standingsIn('ConstructorStandings');

const views = {
  races: { label: 'Race calendar', failure: 'The race calendar could not load.', search: 'Grand Prix, circuit or country' },
  drivers: { label: 'Drivers', failure: 'The driver standings could not load.', search: 'Driver or team' },
  teams: { label: 'Teams', failure: 'The team standings could not load.', search: 'Team' },
};
// The first version of the page used ?tab=standings for the drivers.
const readView = (tab) => (tab === 'standings' ? 'drivers' : views[tab] ? tab : 'races');

export default function Formula1() {
  const [params, setParams] = useSearchParams();
  const view = readView(params.get('tab'));
  const races = useSeasonFeed('.json', readRaces, true);
  const drivers = useSeasonFeed('/driverstandings.json', readDrivers, view === 'drivers');
  const teams = useSeasonFeed('/constructorstandings.json', readTeams, view === 'teams');
  const feed = { races, drivers, teams }[view];
  const query = params.get('q') || '';
  const now = Date.now();
  const next = races.data.find((race) => raceTimestamp(race) > now);

  const search = (value) => {
    const changed = new URLSearchParams(params);
    if (value) changed.set('q', value);
    else changed.delete('q');
    setParams(changed, { replace: true });
  };

  const terms = {
    races: ({ raceName, Circuit }) => [raceName, Circuit?.circuitName, Circuit?.Location?.locality, Circuit?.Location?.country],
    drivers: ({ Driver, Constructors }) => [Driver?.givenName, Driver?.familyName, Driver?.code, Driver?.permanentNumber, ...(Constructors ?? []).map(({ name }) => name)],
    teams: ({ Constructor }) => [Constructor?.name],
  };
  const found = feed.data.filter((record) => matchesSearch(query, ...terms[view](record)));
  const leader = Number(feed.data[0]?.points);
  const groups = view === 'races' && [
    ['Races ahead', found.filter((race) => !(raceTimestamp(race) < now))],
    ['Already raced', found.filter((race) => raceTimestamp(race) < now).reverse()],
  ];
  const over = view === 'races' && races.status === 'ready' && races.data.length > 0 && !next;

  return (
    <div data-tone="formula1">
      <SportHead sport="formula1" title="Formula 1" id="f1-title" circuit={(next ?? races.data.at(-1))?.Circuit?.circuitId}>
        <nav className="head-tabs" aria-label="Formula 1 views">
          {Object.entries(views).map(([id, { label }]) => (
            <button type="button" key={id} aria-pressed={view === id} onClick={() => setParams(id === 'races' ? {} : { tab: id })}>{label}</button>
          ))}
        </nav>
      </SportHead>
      <section className="frame schedule" aria-labelledby="f1-title">
        <div className="schedule-tools">
          <label className="search">
            <Search aria-hidden="true" size={20} />
            <input type="search" value={query} aria-label={`Search ${view}`} placeholder={views[view].search} onChange={(event) => search(event.target.value)} />
          </label>
        </div>
        {over && (
          <Notice action={<button type="button" className="button" onClick={() => setParams({ tab: 'drivers' })}>Final standings</button>}>
            The {races.data[0].season} season is over. The next calendar appears here once it is published.
          </Notice>
        )}
        {view !== 'races' && feed.waiting && (
          <Notice>The {feed.season + 1} championship has not started yet. This is how {feed.season} ended.</Notice>
        )}
        {feed.status === 'loading' ? <Placeholders label="Loading Formula 1" shape="ticket" />
          : feed.status === 'error' ? <Retry onRetry={feed.retry}>{views[view].failure}</Retry>
          : !feed.data.length ? <Notice>Nothing is published for this season yet.</Notice>
          : !found.length ? <Notice action={<button type="button" className="button" onClick={() => search('')}>Clear search</button>}>Nothing matches “{query}”.</Notice>
          : view === 'drivers' ? <DriverStandings standings={found} leader={leader} podium={!query} />
          : view === 'teams' ? <TeamStandings standings={found} leader={leader} />
          : groups.map(([title, list]) => list.length > 0 && (
            <section key={title} aria-label={title}>
              <h2 className="group-title">{title}</h2>
              <div className="ticket-grid">{list.map((race) => <RaceTicket key={race.round} race={race} next={race === next} />)}</div>
            </section>
          ))}
      </section>
    </div>
  );
}
