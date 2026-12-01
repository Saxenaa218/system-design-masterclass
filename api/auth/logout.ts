import { clearSessionCookie } from '../lib/auth';
import type { ApiRequest, ApiResponse, ServerEnvironment } from '../lib/auth';

export default function handler(request: ApiRequest, response: ApiResponse, environment: ServerEnvironment = process.env) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    response.statusCode = 405;
    response.end(JSON.stringify({ error: 'Method not allowed.' }));
    return;
  }

  response.statusCode = 200;
  response.setHeader('Content-Type', 'application/json');
  response.setHeader('Set-Cookie', clearSessionCookie(environment));
  response.end(JSON.stringify({ ok: true }));
}
