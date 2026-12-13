# MovieSports

Browse movies, follow football, basketball, and Formula 1, and save movies or games to your favorites. Favorites are stored in your browser.

## Run locally

Use Node.js 22 or newer.

```sh
npm ci
npm run dev
```

Create an ignored `.env.local` file with `OMDB_API_KEY` and `API_SPORTS_KEY` before starting Vite. The local server handles movie, football, and basketball requests on the app origin. The Formula 1 race calendar and driver standings use the [Jolpica F1 API](https://github.com/jolpica/jolpica-f1/blob/main/docs/README.md).

## Checks

```sh
npm run lint
npm test
npm run build
npm run preview
```

## Deploy on Vercel

Set `OMDB_API_KEY` and `API_SPORTS_KEY` as secret environment variables on the MovieSports Vercel project before deploying. Use replacement keys because older versions included the previous keys in the browser bundle. Revoke the previous keys after verifying movie search, football, and basketball on the new deployment.

The Node function under `api/` handles provider requests. The SPA fallback in `vercel.json` handles routes such as `/football`. A host that serves only `dist` also needs equivalent server routes.
