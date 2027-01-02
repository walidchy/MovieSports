const number = (value) => {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : null;
};

// Providers write a length as "148 min", "2h 28m" or "148".
export function runtimeMinutes(runtime) {
  const text = String(runtime ?? '').toLowerCase();
  const hours = number(text.match(/(\d+)\s*h/)?.[1]) ?? 0;
  const minutes = number(text.match(/(\d+)\s*m/)?.[1]) ?? (hours ? 0 : number(text));
  const total = hours * 60 + (minutes ?? 0);
  return total < 1000 ? total : 0;
}

export function describeFilms(films) {
  const minutes = films.reduce((sum, { Runtime }) => sum + runtimeMinutes(Runtime), 0);
  const ratings = films.map(({ imdbRating }) => number(imdbRating)).filter((rating) => rating !== null);
  const genres = new Map();
  films.flatMap(({ Genre }) => (Genre && Genre !== 'N/A' ? Genre.split(',') : []))
    .map((genre) => genre.trim()).filter(Boolean)
    .forEach((genre) => genres.set(genre, (genres.get(genre) ?? 0) + 1));
  const [favorite, times] = [...genres].sort((a, b) => b[1] - a[1])[0] ?? [];

  return [
    minutes > 0 && `${[Math.floor(minutes / 60) && `${Math.floor(minutes / 60)}h`, minutes % 60 && `${minutes % 60}m`].filter(Boolean).join(' ')} to watch`,
    ratings.length > 0 && `rated ${(ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length).toFixed(1)} on average`,
    times > 1 && `mostly ${favorite.toLowerCase()}`,
  ].filter(Boolean).join(', ');
}

const byYear = ({ Year }) => number(Year) ?? 0;
const sorts = {
  added: (films) => films.reverse(),
  title: (films) => films.sort((a, b) => a.Title.localeCompare(b.Title)),
  year: (films) => films.sort((a, b) => byYear(b) - byYear(a)),
  rating: (films) => films.sort((a, b) => (number(b.imdbRating) ?? 0) - (number(a.imdbRating) ?? 0)),
};

export const sortFilms = (films, order) => sorts[order]([...films]);

// A strip of posters for the reel, and the place where it stops. The film shown there is never the
// one it stopped at last time, and no film stands beside itself.
export function cutReel(films, last, random = Math.random) {
  const known = [...new Map(films.filter(({ imdbID }) => imdbID).map((film) => [film.imdbID, film])).values()];
  if (known.length < 3) return null;
  const stop = 16;
  const strip = [];
  while (strip.length < stop + 4) {
    const used = [strip.at(-1)?.imdbID, strip.length === stop && last, strip.length === stop + 1 && strip[stop].imdbID];
    const choice = known.filter(({ imdbID }) => !used.includes(imdbID));
    strip.push(choice[Math.floor(random() * choice.length)]);
  }
  return { strip, stop, film: strip[stop] };
}
