import { copyFileSync } from 'node:fs';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { serveCatalog } from './api/catalog.js';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ['OMDB_', 'SPORTS_']);
  function mount(server) {
    server.middlewares.use('/api/catalog', (req, res, next) => {
      serveCatalog(req, res, env).catch(next);
    });
  }
  return {
    plugins: [
      react(),
      { name: 'catalog', configureServer: mount, configurePreviewServer: mount },
      // Hosts answer unknown addresses with 404.html, so the app shows its own page with the right status.
      { name: 'not-found', closeBundle: () => copyFileSync('dist/index.html', 'dist/404.html') },
    ],
    server: { port: 5173, host: '127.0.0.1' },
  };
});
