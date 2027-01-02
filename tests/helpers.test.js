import test from 'node:test';
import assert from 'node:assert/strict';
import { cutReel, describeFilms, runtimeMinutes, sortFilms } from '../src/utils/collection.js';
import { basketballMatch, daysUntil, footballMatch, raceDate, shiftDate } from '../src/utils/schedule.js';

test('film lengths are read in every form the providers use', () => {
  assert.equal(runtimeMinutes('148 min'), 148);
  assert.equal(runtimeMinutes('2h 28m'), 148);
  assert.equal(runtimeMinutes('2h'), 120);
  assert.equal(runtimeMinutes('95'), 95);
  assert.equal(runtimeMinutes('N/A'), 0);
  assert.equal(runtimeMinutes(undefined), 0);
});

test('a collection is summed up without inventing missing facts', () => {
  const films = [
    { Title: 'Dune', Year: '2021', Runtime: '155 min', imdbRating: '8.0', Genre: 'Adventure, Drama' },
    { Title: 'Arrival', Year: '2016', Runtime: '116 min', imdbRating: '7.9', Genre: 'Drama' },
    { Title: 'Unknown', Year: 'N/A', Runtime: 'N/A', imdbRating: 'N/A', Genre: 'N/A' },
  ];
  assert.equal(describeFilms(films), '4h 31m to watch, rated 8.0 on average, mostly drama');
  assert.equal(describeFilms(films.slice(2)), '');
  assert.deepEqual(sortFilms(films, 'title').map(({ Title }) => Title), ['Arrival', 'Dune', 'Unknown']);
  assert.deepEqual(sortFilms(films, 'added').map(({ Title }) => Title), ['Unknown', 'Arrival', 'Dune']);
  assert.equal(films[0].Title, 'Dune');
});

test('days move across months and years', () => {
  assert.equal(shiftDate('2026-12-31', 1), '2027-01-01');
  assert.equal(shiftDate('2028-03-01', -1), '2028-02-29');
  assert.equal(daysUntil(Date.now() + 3.5 * 86400000), 'in 4 days');
});

test('quarters are listed only once they have been played', () => {
  const game = (linescore) => basketballMatch({ teams: { home: { name: 'Hawks' }, away: { name: 'Magic' } }, scores: { home: { total: 61, linescore }, away: { total: 58, linescore } }, status: { short: 'LIVE' } });
  assert.deepEqual(game(['30', '31']).periods, [{ label: 'Q1', home: '30', away: '30' }, { label: 'Q2', home: '31', away: '31' }]);
  assert.deepEqual(game(undefined).periods, []);
});

test('matches keep home first and races without a time keep their day', () => {
  const match = footballMatch({ fixture: { id: 1, date: '2026-12-23T18:00:00Z', status: { short: 'NS' } }, teams: { home: { name: 'Raja' }, away: { name: 'Wydad' } }, goals: {} });
  assert.equal(match.home.name, 'Raja');
  assert.equal(match.state, 'upcoming');
  assert.match(raceDate({ date: '2026-05-24' }), /24/);
  assert.equal(raceDate({}), 'Date TBD');
});

test('the reel stops at a new film each time and never shows one twice in a row', () => {
  const films = ['a', 'b', 'c', 'd', 'b'].map((imdbID) => ({ imdbID }));
  for (let last = 'a', turn = 0; turn < 200; turn += 1) {
    const { strip, stop, film } = cutReel(films, last);
    assert.equal(strip[stop], film);
    assert.notEqual(film.imdbID, last);
    assert.ok(strip.length > stop + 2, 'films follow the chosen one');
    strip.forEach(({ imdbID }, index) => assert.notEqual(imdbID, strip[index + 1]?.imdbID));
    last = film.imdbID;
  }
  assert.equal(cutReel(films.slice(0, 2)), null);
});
