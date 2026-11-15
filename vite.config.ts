import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { createTutorStream, parseTutorRequest } from './ai.server'

const readRequestBody = async (request: AsyncIterable<Uint8Array>) => {
  const chunks: Uint8Array[] = []
  for await (const chunk of request) chunks.push(chunk)
  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}

const askAIPlugin = (environment: Record<string, string>) => ({
  name: 'ask-ai-endpoint',
  configureServer(server: import('vite').ViteDevServer) {
    server.middlewares.use('/api/ask-ai', async (request, response) => {
      if (request.method !== 'POST') {
        response.statusCode = 405
        response.setHeader('Allow', 'POST')
        response.end(JSON.stringify({ error: 'Method not allowed.' }))
        return
      }

      try {
        const payload = parseTutorRequest(await readRequestBody(request))
        if (!payload) {
          response.statusCode = 400
          response.end(JSON.stringify({ error: 'Invalid chat request.' }))
          return
        }

        const stream = await createTutorStream(payload, environment)
        response.statusCode = 200
        response.setHeader('Content-Type', 'text/event-stream; charset=utf-8')
        response.setHeader('Cache-Control', 'no-cache, no-transform')
        response.setHeader('Connection', 'keep-alive')
        response.flushHeaders()

        const reader = stream.getReader()
        request.on('close', () => reader.cancel())
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          response.write(value)
        }
        response.end()
      } catch (error) {
        console.error('Ask AI request failed:', error)
        response.statusCode = 500
        response.setHeader('Content-Type', 'application/json')
        response.end(JSON.stringify({
              error: error instanceof Error ? error.message : 'Unable to reach OpenRouter.'
        }))
      }
    })
  }
})

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const environment = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), askAIPlugin(environment)],
    server: {
      port: 5173,
      host: true
    }
  }
})
