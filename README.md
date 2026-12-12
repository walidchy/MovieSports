# MovieSports

Browse movies, follow football, basketball, and Formula 1, and save movies or games to your favorites. Favorites are stored in your browser.

## Run locally

```sh
npm ci
npm run dev
```

Open the Vite URL shown in the terminal. Movie searches use OMDb. Sports data comes from the providers configured in `src/services/sportsApi.js` and the Formula 1 dashboard.

## Checks

```sh
npm run lint
npm run build
npm run preview
```

When hosting `dist`, serve `index.html` for app routes such as `/football` so visitors can open those links directly.
