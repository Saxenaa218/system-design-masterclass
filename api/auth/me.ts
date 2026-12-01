import { getSessionUser } from '../lib/auth';
import type { ApiRequest, ApiResponse, ServerEnvironment } from '../lib/auth';

/** Returns the minimal signed-in profile needed by the client UI. */
export default async function handler(request: ApiRequest, response: ApiResponse, environment: ServerEnvironment = process.env) {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    response.statusCode = 405;
    response.end(JSON.stringify({ error: 'Method not allowed.' }));
    return;
  }

  try {
    const user = await getSessionUser(request.headers.cookie, environment);
    response.statusCode = user ? 200 : 401;
    response.setHeader('Content-Type', 'application/json');
    response.end(JSON.stringify(user ? { user } : { user: null }));
  } catch (error) {
    response.statusCode = 500;
    response.setHeader('Content-Type', 'application/json');
    response.end(JSON.stringify({ error: error instanceof Error ? error.message : 'Unable to check the current session.' }));
  }
}
