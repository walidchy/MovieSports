import test from 'node:test';
import assert from 'node:assert/strict';
import { readSeason } from '../src/services/formula1.js';

const readRaces = (data) => data?.MRData?.RaceTable?.Races;
const calendar = (season, ...Races) => ({ MRData: { RaceTable: { season, Races } } });

function service(pages) {
  const asked = [];
  const get = async (address) => {
    asked.push(address);
    if (!(address in pages)) throw new Error('404 ' + address);
    return pages[address];
  };
  return { asked, get };
}

test('the running season is read once', async () => {
  const { asked, get } = service({ 'current.json': calendar('2026', { round: '1' }) });
  assert.deepEqual(await readSeason(get, '.json', readRaces), { records: [{ round: '1' }], season: 2026, waiting: false });
  assert.deepEqual(asked, ['current.json']);
});

test('an empty new year shows the season before it', async () => {
  const { asked, get } = service({ 'current.json': calendar('2027'), '2026.json': calendar('2026', { round: '23' }) });
  assert.deepEqual(await readSeason(get, '.json', readRaces), { records: [{ round: '23' }], season: 2026, waiting: true });
  assert.deepEqual(asked, ['current.json', '2026.json']);
});

test('standings know their season too, and a strange answer is an error', async () => {
  const readDrivers = (data) => { const lists = data?.MRData?.StandingsTable?.StandingsLists; return lists?.length === 0 ? [] : lists?.[0]?.DriverStandings; };
  const table = (season, ...StandingsLists) => ({ MRData: { StandingsTable: { season, StandingsLists } } });
  const { get } = service({ 'current/drivers.json': table('2027'), '2026/drivers.json': table('2026', { DriverStandings: [{ position: '1' }] }) });
  assert.deepEqual(await readSeason(get, '/drivers.json', readDrivers), { records: [{ position: '1' }], season: 2026, waiting: true });
  await assert.rejects(readSeason(async () => '<html>', '.json', readRaces), /Unexpected/);
});
