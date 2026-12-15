import react from '@vitejs/plugin-react'
import path from 'path'
import { createLogger, defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const currentDir = import.meta.dirname || process.cwd()

  // Load environment variables from src folder (where src/.env lives) and root folder
  const srcEnv = loadEnv(mode, path.resolve(currentDir, 'src'), '')
  const rootEnv = loadEnv(mode, process.cwd(), '')
  const env = { ...rootEnv, ...srcEnv }

  // Frontend port (default: 5173)
  const port = Number(env.VITE_PORT || 5173)
  // Backend API port (default: http://localhost:5024)
  const apiTarget = env.VITE_API_BACKEND_PORT || env.BACKEND_URL || 'http://localhost:5024'

  // Custom logger to suppress repetitive ECONNREFUSED proxy stack-trace floods
  const baseLogger = createLogger()
  let lastOfflineNoticeAt = 0
  const customLogger = {
    ...baseLogger,
    error(msg: string, options?: Parameters<typeof baseLogger.error>[1]) {
      const errMsg = typeof msg === 'string' ? msg : String(msg)
      const rawErr = options?.error ? String(options.error) : ''
      if (
        errMsg.includes('http proxy error:') &&
        (errMsg.includes('ECONNREFUSED') || rawErr.includes('ECONNREFUSED'))
      ) {
        const now = Date.now()
        if (now - lastOfflineNoticeAt > 15000) {
          lastOfflineNoticeAt = now
          baseLogger.warn(
            `[vite] Backend server (${apiTarget}) is offline or still starting. Using frontend fallback data until backend is ready (run "npm run dev" or "npm run server").`
          )
        }
        return
      }
      baseLogger.error(msg, options)
    },
  }

  return {
    customLogger,
    plugins: [react()],
    // Direct Vite to read .env from src folder
    envDir: path.resolve(currentDir, 'src'),
    server: {
      host: true,
      port,
      strictPort: false,
      open: true,
      proxy: {
        '/cdn-cloudinary': {
          target: 'https://res.cloudinary.com',
          changeOrigin: true,
          secure: true,
          rewrite: (reqPath) => reqPath.replace(/^\/cdn-cloudinary/, ''),
        },
        // Transparently proxy all API and upload requests to backend so frontend & backend act as the SAME port (5173)
        '/api': {
          target: apiTarget,
          changeOrigin: true,
          configure: (proxy) => {
            proxy.on('error', (_err, _req, res) => {
              // Gracefully handle backend offline without polluting terminal with huge AggregateError stack traces
              if (res && 'writeHead' in res) {
                const serverRes = res as import('http').ServerResponse
                if (!serverRes.headersSent) {
                  serverRes.writeHead(503, { 'Content-Type': 'application/json' })
                  serverRes.end(
                    JSON.stringify({
                      error: 'Backend Offline',
                      message: `Backend server is not running at ${apiTarget}. Run "npm run server" in a separate terminal or "npm run dev" in root.`,
                    })
                  )
                }
              }
            });
          },
        },
        '/uploads': {
          target: apiTarget,
          changeOrigin: true,
          configure: (proxy) => {
            proxy.on('error', (_err, _req, res) => {
              if (res && 'writeHead' in res) {
                const serverRes = res as import('http').ServerResponse
                if (!serverRes.headersSent) {
                  serverRes.writeHead(404)
                  serverRes.end()
                }
              }
            });
          },
        },
      },
    },
  }
})
