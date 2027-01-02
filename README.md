# MovieSports

A night in, planned in one place: films, football, NBA games and Formula 1. Save what you like and it waits for you as a poster or a ticket. No account is needed.

[Open MovieSports](https://movie-sports.vercel.app/)

![Film spotlight](docs/screenshots/home.webp)

## What you can do

- **Films.** Browse eight collections, search by title, play a trailer and find similar films. Nobody agrees on one? **Pick for me** runs a reel of posters and stops at tonight's film.
- **Football and NBA.** Move through the week and read each match as a ticket. Times follow your time zone.
- **Formula 1.** See every race on the outline of its real circuit. The driver standings show helmets in team colours and the team standings are a race.
- **Saved.** Films and tickets share one page. It adds up how long your films last and stays in your browser.

| Formula 1 calendar | Saved films and tickets |
| --- | --- |
| ![Races as tickets with circuit outlines](docs/screenshots/races.webp) | ![Saved films above saved tickets](docs/screenshots/saved.webp) |

## Start with no keys

Use Git, Node.js 22 or 24 and npm.

```sh
git clone https://github.com/walidchy/MovieSports.git
cd MovieSports
npm ci
npm run dev
```

Open the Vite URL, normally http://127.0.0.1:5173. Search for **Dune**, open its details and save it. Visit Football or Basketball, change the day and save a match. Formula 1 uses the public Jolpica service. Everything needs an internet connection.

## Optional provider overrides

Copy `.env.example` to `.env.local`. Set either or both server variables and restart Vite.

| Variable | Enables |
| --- | --- |
| `OMDB_API_KEY` | [OMDb](https://www.omdbapi.com/) movie search and details |
| `SPORTS_API_KEY` | [API-Sports](https://api-sports.io/) football fixtures and NBA schedules for dates covered by your plan |

Keep credentials on the server. Never prefix them with `VITE_`. Provider failures are shown as errors. Check `/api/catalog?feed=mode` for the selected providers. Public feeds depend on upstream availability and coverage. OMDb has no ready-made lists, so with a key each collection becomes a title search.

## How requests travel

The React client calls the catalog endpoint on the same origin. The handler in [`api/catalog.js`](api/catalog.js) chooses the upstream service. Run `node --test tests/catalog.test.js` to exercise the handler without starting the UI. A static copy of the client alone cannot serve this route.

## Checks and deployment

```sh
npm run lint
npm test
npm run build
npm run preview
```

React routes live in `src/App.jsx`, pages in `src/pages/`, and data clients in `src/services/`. The four files in `src/styles/` share the colours set in `base.css`. Vite mounts the same catalog handler during development and preview. On Vercel deploy the repository root with the optional variables above. Other hosts must serve `api/catalog.js` at `/api/catalog` alongside `dist/` and route page refreshes to `index.html`. Set request limits before offering paid feeds to the public.

Unknown addresses get `404.html`, a copy of the app that opens its own lost page.

## Credits

Circuit outlines come from [f1-circuits](https://github.com/bacinger/f1-circuits) by Tomislav Bacinger (MIT). Run `node tools/circuits.mjs f1-circuits.geojson` to refresh them. Flags come from [country-flag-icons](https://gitlab.com/catamphetamine/country-flag-icons) (MIT). The typeface is [Archivo](https://github.com/Omnibus-Type/Archivo) (SIL Open Font License). MovieSports is not affiliated with the films, leagues or teams it lists.
