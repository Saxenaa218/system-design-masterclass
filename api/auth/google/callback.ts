import { finishGoogleSignIn } from '../../lib/google-auth';
import type { ApiRequest, ApiResponse, ServerEnvironment } from '../../lib/auth';

/** Verifies Google's callback, upserts the user, then establishes an httpOnly session. */
export default async function handler(request: ApiRequest, response: ApiResponse, environment: ServerEnvironment = process.env) {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    response.statusCode = 405;
    response.end(JSON.stringify({ error: 'Method not allowed.' }));
    return;
  }

  try {
    const url = new URL(request.url || '', 'http://localhost');
    const result = await finishGoogleSignIn({
      code: url.searchParams.get('code') || undefined,
      state: url.searchParams.get('state') || undefined,
      error: url.searchParams.get('error') || undefined
    }, request.headers.cookie, environment);

    response.setHeader('Set-Cookie', result.cookies);
    response.writeHead(302, { Location: result.returnTo });
    response.end();
  } catch (error) {
    response.statusCode = 401;
    response.setHeader('Content-Type', 'application/json');
    response.end(JSON.stringify({ error: error instanceof Error ? error.message : 'Google sign-in failed.' }));
  }
}
