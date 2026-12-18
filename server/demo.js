// A small fictional catalog for local development and demos.
const movies = [
  ['Last Light', 'Science fiction', 'A pilot races home before the station jumps.'],
  ['Copper Harbor', 'Action', 'A missing ferry leads a diver into a midnight pursuit.'],
  ['Half a Ticket', 'Comedy', 'Two strangers accidentally book the same holiday.'],
  ['The Quiet Floor', 'Horror', 'A night guard discovers an extra floor in a hotel.'],
  ['Blue Meridian', 'Adventure', 'An oceanographer follows a signal across the Atlantic.'],
  ['Atlas Express', 'Action', 'A courier must reach a remote observatory by dawn.'],
  ['Sunday Guests', 'Comedy', 'An unexpected family reunion takes over a tiny bistro.'],
  ['After Sundown', 'Horror', 'A photographer sees tomorrow in yesterday’s negatives.'],
].map(([Title, Genre, Plot], i) => {
  const art = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 450">
    <path fill="hsl(${i*43},55%,43%)" d="M0 0h300v450H0z"/>
    <circle cx="${88 + 17*i}" cy="160" r="73" fill="#fff2cd"/>
    <path fill="#252133" d="M0 220 92 130 205 260 300 150V450H0Z"/>
    <path fill="#080911" d="M0 166 190 292 300 172V450H0Z"/>
    <text x="22" y="42" font-family="monospace" fill="white" letter-spacing="4">PREVIEW / 0${i+1}</text>
    <text x="22" y="385" font-family="sans-serif" font-size="26" fill="#fff">${Title}</text>
  </svg>`;
  return { Title, Genre, Plot, Year: String(2025-i%4), Type: 'movie', imdbID: 'demo-'+i,
    Poster: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(art), Response: 'True' };
});

export function sampleMovies({ i, s, category }) {
  if (i) return movies.find(movie => movie.imdbID === i) || { Response: 'False', Error: 'Movie not found!' };
  const search = category ? '' : s.trim().toLowerCase();
  const genre = ['comedy', 'action', 'horror'].includes(category) ? category : '';
  const Search = movies.filter(movie => movie.Title.toLowerCase().includes(search) &&
    movie.Genre.toLowerCase().includes(genre));
  return { Response: 'True', Search, totalResults: String(Search.length) };
}

export function sampleSchedule(feed, day) {
  return { response: ['North Stars', 'Atlas City', 'Harbor United'].map((name, n) => {
    const id = 'demo-' + feed + '-' + day + '-' + n;
    const teams = { home: { name }, away: { name: ['East Bay', 'Redwood', 'Coastal Club'][n] } };
    const date = day + 'T' + (12 + 3 * n) + ':00:00Z';
    const status = n ? { short: 'NS', long: 'Scheduled' } : { short: 'FT', long: 'Finished' };
    if (feed === 'football') return {
      teams, fixture: { id, date, status }, goals: n ? {} : { home: 2, away: 1 },
      league: { id: 1, name: 'Demo Cup' },
    };
    return { id, teams, date, status, league: { id: 12, name: 'Demo League' },
      scores: n ? {} : { home: { total: 107 }, away: { total: 109 } } };
  }) };
}
