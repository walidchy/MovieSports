# MovieSports

[Open the demo](https://movie-sports.vercel.app/) or run locally to search movies, browse schedules and save favorites in the current browser.

## Explore the sample feeds

Switch between the film spotlight, football fixtures and NBA schedules. The sample records are fictional. Saved films stay in the current browser.

![MovieSports spotlight with bundled movie data](docs/screenshots/home.webp)

## Start with no keys

Use Git, Node.js 22 or 24 and npm.

```sh
git clone https://github.com/walidchy/MovieSports.git
cd MovieSports
npm ci
npm run dev
```

Open the Vite URL, normally http://127.0.0.1:5173. Search for **Last Light**, open its details and save it. Visit Football or Basketball, change the date and check your saved games. A banner identifies fictional feeds. Formula 1 uses the public Jolpica service and needs an internet connection.

## Optional live data

Copy `.env.example` to `.env.local`. Set either or both server variables and restart Vite.

| Variable | Enables |
| --- | --- |
| `OMDB_API_KEY` | [OMDb](https://www.omdbapi.com/) movie search and details |
| `SPORTS_API_KEY` | [API-Sports](https://api-sports.io/) football fixtures and NBA schedules for dates covered by your plan |

Keep credentials on the server. Never prefix them with `VITE_`. Provider failures are shown as errors. Missing keys select the bundled samples in `server/demo.js`.

## How requests travel

The React client calls the catalog endpoint on the same origin. The handler in [`api/catalog.js`](api/catalog.js) chooses the upstream service or a bundled sample. Run `node --test tests/catalog.test.js` to exercise the handler without starting the UI. A static copy of the client alone cannot serve this route.

[Saved movies](https://walidchyboub.com/projects/moviesports/#screen/5)

## Checks and deployment

```sh
npm run lint
node --test
npm run build
npm run preview
```

React routes live in `src/App.jsx`, pages in `src/pages/`, and data clients in `src/services/`. Vite mounts the same catalog handler during development and preview. On Vercel deploy the repository root with the optional variables above. Other hosts must serve `api/catalog.js` at `/api/catalog` alongside `dist/` and route page refreshes to `index.html`. Set request limits before offering paid feeds to the public.
