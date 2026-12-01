import { createTutorStream, parseTutorRequest } from '../ai.server';
import { getSessionUser } from './lib/auth';
import { enforceAiRateLimit } from './lib/rate-limit';
import type { ApiRequest, ApiResponse, ServerEnvironment } from './lib/auth';

/** Vercel serverless route used by deployed builds. */
export default async function handler(request: ApiRequest, response: ApiResponse, environment: ServerEnvironment = process.env) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    response.statusCode = 405;
    response.setHeader('Content-Type', 'application/json');
    response.end(JSON.stringify({ error: 'Method not allowed.' }));
    return;
  }

  const payload = parseTutorRequest(request.body);
  if (!payload) {
    response.statusCode = 400;
    response.setHeader('Content-Type', 'application/json');
    response.end(JSON.stringify({ error: 'Invalid chat request.' }));
    return;
  }

  try {
    const user = await getSessionUser(request.headers.cookie, environment);
    if (!user) {
      response.statusCode = 401;
      response.setHeader('Content-Type', 'application/json');
      response.end(JSON.stringify({ error: 'Sign in with Google to use Explain.' }));
      return;
    }

    const rateLimit = await enforceAiRateLimit(user.id, environment);
    response.setHeader('X-RateLimit-Limit', String(rateLimit.limit));
    response.setHeader('X-RateLimit-Remaining', String(rateLimit.remaining));
    response.setHeader('X-RateLimit-Reset', String(rateLimit.resetAt));
    if (!rateLimit.allowed) {
      response.statusCode = 429;
      response.setHeader('Content-Type', 'application/json');
      response.end(JSON.stringify({
        error: `You have reached your ${rateLimit.limit}-request AI limit. Try again after the current window resets.`,
        resetAt: rateLimit.resetAt
      }));
      return;
    }

    const stream = await createTutorStream(payload, environment);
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
    response.statusCode = 500;
    response.setHeader('Content-Type', 'application/json');
    response.end(JSON.stringify({ error: error instanceof Error ? error.message : 'Unable to reach OpenRouter.' }));
  }
}
