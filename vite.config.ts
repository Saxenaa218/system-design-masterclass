import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import askAIHandler from './api/ask-ai'
import googleSignInHandler from './api/auth/google'
import googleCallbackHandler from './api/auth/google/callback'
import currentUserHandler from './api/auth/me'
import logoutHandler from './api/auth/logout'
import quizProgressHandler from './api/quiz-progress'

const readRequestBody = async (request: AsyncIterable<Uint8Array>) => {
  const chunks: Uint8Array[] = []
  for await (const chunk of request) chunks.push(chunk)
  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}

const appApiPlugin = (environment: Record<string, string>) => ({
  name: 'app-api-endpoints',
  configureServer(server: import('vite').ViteDevServer) {
    server.middlewares.use((request, response, next) => {
      const pathname = new URL(request.url || '', 'http://localhost').pathname
      const developmentEnvironment = { ...environment, NODE_ENV: 'development' }
      const handler = pathname === '/api/auth/google'
        ? googleSignInHandler
        : pathname === '/api/auth/google/callback'
          ? googleCallbackHandler
          : pathname === '/api/auth/me'
            ? currentUserHandler
            : pathname === '/api/auth/logout'
              ? logoutHandler
              : pathname === '/api/ask-ai'
                ? askAIHandler
                : pathname === '/api/quiz-progress'
                  ? quizProgressHandler
                  : null

      if (!handler) {
        next()
        return
      }

      void (async () => {
        if ((pathname === '/api/ask-ai' || pathname === '/api/quiz-progress') && request.method === 'POST') {
          try {
            ;(request as typeof request & { body?: unknown }).body = await readRequestBody(request)
          } catch {
            response.statusCode = 400
            response.setHeader('Content-Type', 'application/json')
            response.end(JSON.stringify({ error: 'Invalid JSON request body.' }))
            return
          }
        }
        await handler(request, response, developmentEnvironment)
      })().catch(error => {
        console.error('Local API request failed:', error)
        if (!response.headersSent) {
          response.statusCode = 500
          response.setHeader('Content-Type', 'application/json')
        }
        response.end(JSON.stringify({ error: 'Local API request failed.' }))
      })
    })
  }
})

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const environment = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [tailwindcss(), react(), appApiPlugin(environment)],
    server: {
      port: 5173,
      host: true
    }
  }
})
