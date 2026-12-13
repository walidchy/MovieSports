import axios from 'axios';

const API_KEY = '00c4fc2ac0816d7876aa580cfbf8e219';

// Create axios instances for each sport
const footballApi = axios.create({
  baseURL: 'https://v3.football.api-sports.io',
  timeout: 10000,
  headers: {
    'x-apisports-key': API_KEY,
    'Content-Type': 'application/json'
  }
});

const basketballApi = axios.create({
  baseURL: 'https://v1.basketball.api-sports.io',
  timeout: 10000,
  headers: {
    'x-apisports-key': API_KEY,
    'Content-Type': 'application/json'
  }
});

const formulaOneApi = axios.create({
  baseURL: 'https://api.jolpi.ca/ergast/f1',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Helper function to get current date in YYYY-MM-DD format
const getCurrentDate = () => {
  return new Date().toISOString().split('T')[0];
};

// Helper function to get current year
const getCurrentYear = () => {
  return new Date().getFullYear();
};

async function getSchedule(api, path, params, label, signal) {
  let data;
  try {
    ({ data } = await api.get(path, { params, signal }));
  } catch {
    throw new Error('Could not load ' + label + '. Please try again.');
  }
  if (Array.isArray(data?.response) && Object.keys(data.errors ?? {}).length === 0) {
    return data.response;
  }
  const availableDates = String(data?.errors?.plan ?? '').match(/\b\d{4}-\d{2}-\d{2}\b/g);
  if (availableDates?.length === 2) {
    const [first, last] = availableDates;
    throw Object.assign(new Error('The current data plan provides schedules from ' + first + ' to ' + last + '.'), {
      code: 'DATE_UNAVAILABLE',
    });
  }
  throw new Error('Could not load ' + label + '. Please try again.');
}

export const getFootballFixtures = (date = getCurrentDate(), signal) =>
  getSchedule(footballApi, '/fixtures', { date }, 'football fixtures', signal);

export const getFootballStandings = async () => {
  try {
    const response = await footballApi.get('/standings', {
      params: {
        league: 39, // Premier League
        season: 2024
      }
    });
    return response.data.response?.[0]?.league?.standings?.[0] || [];
  } catch (error) {
    console.error('Football Standings Error:', error);
    return [];
  }
};

// Basketball Functions
export const getNBAGames = async (date = getCurrentDate(), signal) => {
  // The daily feed is available on the free plan. A league query requires season access.
  const games = await getSchedule(basketballApi, '/games', { date }, 'NBA games', signal);
  return games.filter((game) => String(game.league?.id) === '12');
};

export const getNBAStandings = async () => {
  try {
    const response = await basketballApi.get('/standings', {
      params: {
        league: 12, // NBA
        season: '2024-2025'
      }
    });
    return response.data.response || [];
  } catch (error) {
    console.error('NBA Standings Error:', error);
    return [];
  }
};

// Formula 1 Functions using Ergast API
export const getF1Races = async (season = 'current') => {
  try {
    console.log('🏎️ Fetching F1 races for season:', season);
    const endpoint = season === 'current' ? '/current.json' : `/${season}.json`;
    const response = await formulaOneApi.get(endpoint);
    console.log('🏎️ Formula 1 API Response:', response.data);
    
    if (response.data && response.data.data && response.data.data.MRData && response.data.data.MRData.RaceTable && response.data.data.MRData.RaceTable.Races) {
      const races = response.data.data.MRData.RaceTable.Races; // Show all races
      console.log(`🏎️ F1 races loaded: ${races.length} races`);
      
      // For each race, try to get results if available
      const racesWithResults = await Promise.all(
        races.map(async (race) => {
          try {
            const resultsResponse = await formulaOneApi.get(`/${race.season}/${race.round}/results.json`);
            if (resultsResponse.data && resultsResponse.data.data && resultsResponse.data.data.MRData && resultsResponse.data.data.MRData.RaceTable && resultsResponse.data.data.MRData.RaceTable.Races[0]) {
              const raceResults = resultsResponse.data.data.MRData.RaceTable.Races[0].Results;
              race.Results = raceResults ? raceResults.slice(0, 3) : []; // Top 3 results
            }
          } catch (error) {
            console.log(`🏎️ No results found for race ${race.season}/${race.round}`);
            race.Results = [];
          }
          return race;
        })
      );
      
      return racesWithResults;
    }
    
    console.log('🏎️ No F1 races found for current season, using fallback');
    // Fallback to previous season
    const fallbackSeason = getCurrentYear() - 1;
    const fallbackResponse = await formulaOneApi.get(`/${fallbackSeason}.json`);
    const fallbackRaces = fallbackResponse.data?.data?.MRData?.RaceTable?.Races?.slice(0, 10) || [];
    console.log(`🏎️ F1 fallback races loaded: ${fallbackRaces.length} races`);
    return fallbackRaces;
  } catch (error) {
    console.error('🏎️ Formula 1 API Error:', error);
    return [];
  }
};

export const getF1Results = async (season, round) => {
  try {
    console.log('🏎️ Fetching race results for race:', season, round);
    const response = await formulaOneApi.get(`/${season}/${round}/results.json`);
    console.log('🏎️ Race Results Response:', response.data);
    
    if (response.data && response.data.data && response.data.data.MRData && response.data.data.MRData.RaceTable && response.data.data.MRData.RaceTable.Races[0]) {
      return response.data.data.MRData.RaceTable.Races[0].Results || [];
    }
    return [];
  } catch (error) {
    console.error('🏎️ Race Results API Error:', error);
    return [];
  }
};

export const getF1Standings = async (season = 'current') => {
  try {
    console.log('🏎️ Fetching F1 driver standings for season:', season);
    const endpoint = season === 'current' ? '/current/driverStandings.json' : `/${season}/driverStandings.json`;
    const response = await formulaOneApi.get(endpoint);
    console.log('🏎️ Driver Standings Response:', response.data);
    
    if (response.data && response.data.data && response.data.data.MRData && response.data.data.MRData.StandingsTable && response.data.data.MRData.StandingsTable.StandingsLists[0]) {
      return response.data.data.MRData.StandingsTable.StandingsLists[0].DriverStandings || [];
    }
    return [];
  } catch (error) {
    console.error('F1 Standings Error:', error);
    return [];
  }
};

// Export default object for compatibility
export default {
  getFootballFixtures,
  getFootballStandings,
  getNBAGames,
  getNBAStandings,
  getF1Races,
  getF1Results,
  getF1Standings
};
