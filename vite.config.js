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
    plugins: [react(), { name: 'catalog', configureServer: mount, configurePreviewServer: mount }],
    server: { port: 5173, host: '127.0.0.1' },
  };
});
