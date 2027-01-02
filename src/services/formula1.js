// The public Jolpica (Ergast) Formula 1 service names a season by its year, or "current".
const seasonOf = ({ MRData } = {}) => Number((MRData?.RaceTable ?? MRData?.StandingsTable)?.season);

// From the first of January "current" is the new year, which stays empty until its calendar is out
// and its first race is run. Until then the last season is the one worth showing.
export async function readSeason(get, path, select) {
  const read = async (season) => {
    const data = await get(season + path);
    const records = select(data);
    if (!Array.isArray(records)) throw new Error('Unexpected Formula 1 response');
    return { records, season: seasonOf(data) };
  };
  const current = await read('current');
  if (current.records.length || !current.season) return { ...current, waiting: false };
  return { ...(await read(String(current.season - 1))), waiting: true };
}
