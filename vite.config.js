/* eslint-env node */
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { providers } from './server/providers.js'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const installProviderRoutes = server => {
    server.middlewares.use((request, response, next) => {
      if (!request.url?.startsWith('/api/')) return next()
      return providers(request, response, env)
    })
  }

  return {
    plugins: [react(), {
      name: 'moviesports-provider-routes',
      configureServer: installProviderRoutes,
      configurePreviewServer: installProviderRoutes,
    }],
    server: { port: 5173, host: true },
  }
})
