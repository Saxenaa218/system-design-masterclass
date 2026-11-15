import { createTutorStream, parseTutorRequest } from '../ai.server';

/** Vercel serverless route used by deployed builds. */
export default async function handler(request: any, response: any) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    response.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const payload = parseTutorRequest(request.body);
  if (!payload) {
    response.status(400).json({ error: 'Invalid chat request.' });
    return;
  }

  try {
    const stream = await createTutorStream(payload);
    response.statusCode = 200;
    response.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    response.setHeader('Cache-Control', 'no-cache, no-transform');
    response.setHeader('Connection', 'keep-alive');

    const reader = stream.getReader();
    request.on('close', () => reader.cancel());
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      response.write(value);
    }
    response.end();
  } catch (error) {
    console.error('Ask AI request failed:', error);
    response.status(500).json({ error: error instanceof Error ? error.message : 'Unable to reach OpenRouter.' });
  }
}
