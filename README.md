# MovieSports

[Open MovieSports](https://movie-sports.vercel.app/) or run locally to search movies, browse schedules and save favorites in the current browser.

## Browse movies and schedules

Switch between the film spotlight, football fixtures and NBA schedules. Without keys, Cinemeta supplies film metadata and ESPN supplies football and NBA schedules. Dates follow the provider’s schedule day. Game times use your local zone. Saved films stay in the current browser.

![MovieSports spotlight with Cinemeta artwork](docs/screenshots/home.webp)

## Start with no keys

Use Git, Node.js 22 or 24 and npm.

```sh
git clone https://github.com/walidchy/MovieSports.git
cd MovieSports
npm ci
npm run dev
```

Open the Vite URL, normally http://127.0.0.1:5173. Search for **Dune**, open its details and save it. Visit Football or Basketball, change the date and check your saved games. Formula 1 uses the public Jolpica service and needs an internet connection.

## Optional provider overrides

Copy `.env.example` to `.env.local`. Set either or both server variables and restart Vite.

| Variable | Enables |
| --- | --- |
| `OMDB_API_KEY` | [OMDb](https://www.omdbapi.com/) movie search and details |
| `SPORTS_API_KEY` | [API-Sports](https://api-sports.io/) football fixtures and NBA schedules for dates covered by your plan |

Keep credentials on the server. Never prefix them with `VITE_`. Provider failures are shown as errors. Check `/api/catalog?feed=mode` for the selected providers. Public feeds depend on upstream availability and coverage.

## How requests travel

The React client calls the catalog endpoint on the same origin. The handler in [`api/catalog.js`](api/catalog.js) chooses the upstream service. Run `node --test tests/catalog.test.js` to exercise the handler without starting the UI. A static copy of the client alone cannot serve this route.

[Saved movies](https://walidchyboub.com/projects/moviesports/#screen/5)

## Checks and deployment

```sh
npm run lint
node --test
npm run build
npm run preview
```

React routes live in `src/App.jsx`, pages in `src/pages/`, and data clients in `src/services/`. Vite mounts the same catalog handler during development and preview. On Vercel deploy the repository root with the optional variables above. Other hosts must serve `api/catalog.js` at `/api/catalog` alongside `dist/` and route page refreshes to `index.html`. Set request limits before offering paid feeds to the public.
