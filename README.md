# MovieSports

Browse movies, follow football, basketball, and Formula 1, and save movies or games to your favorites. Favorites are stored in your browser.

## Run locally

```sh
npm ci
npm run dev
```

Open the Vite URL shown in the terminal. Movie searches use OMDb. Football and basketball data comes from the providers configured in `src/services/sportsApi.js`. The Formula 1 race calendar and driver standings use the [Jolpica F1 API](https://github.com/jolpica/jolpica-f1/blob/main/docs/README.md).

## Checks

```sh
npm run lint
npm run build
npm run preview
```

Vercel uses `vercel.json` to serve the app when someone opens or refreshes a route such as `/football`. Configure the same fallback to `index.html` if you host `dist` elsewhere.
