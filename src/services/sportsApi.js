import axios from 'axios';

async function schedule(feed, date, signal) {
  const { data } = await axios.get('/api/catalog', { params: { feed, date }, signal, timeout: 10000 });
  if (Array.isArray(data?.response) && Object.keys(data.errors ?? {}).length === 0) {
    return data.response;
  }
  const dates = String(data?.errors?.plan ?? '').match(/\b\d{4}-\d{2}-\d{2}\b/g);
  if (dates?.length === 2) {
    throw Object.assign(new Error('The current data plan provides schedules from ' + dates[0] + ' to ' + dates[1] + '.'), {
      code: 'DATE_UNAVAILABLE',
    });
  }
  throw new Error('Could not load the schedule. Please try again.');
}

export const getFootballFixtures = (date, signal) => schedule('football', date, signal);
export const getNBAGames = async (date, signal) => {
  const games = await schedule('basketball', date, signal);
  return games.filter(game => String(game.league?.id) === '12');
};
