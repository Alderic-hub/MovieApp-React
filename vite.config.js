import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// Runs api/tmdb.js inside the Vite dev server, so `npm run dev` works
// without the Vercel CLI. In production Vercel runs the same file.
function tmdbDevApi(env) {
  return {
    name: 'tmdb-dev-api',
    configureServer(server) {
      server.middlewares.use('/api/tmdb', async (req, res) => {
        process.env.TMDB_KEY = env.TMDB_KEY
        const url = new URL(req.url, 'http://localhost')
        const query = {}
        url.searchParams.forEach((value, name) => {
          query[name] = value
        })
        const shim = {
          status(code) {
            res.statusCode = code
            return shim
          },
          setHeader: (name, value) => res.setHeader(name, value),
          json(body) {
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify(body))
          },
        }
        try {
          const mod = await server.ssrLoadModule('/api/tmdb.js')
          await mod.default({ query }, shim)
        } catch (error) {
          server.config.logger.error(String(error))
          res.statusCode = 500
          res.end('{"error":"dev api failed"}')
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return { plugins: [react(), tmdbDevApi(env)] }
})
