import { startGoogleSignIn } from '../lib/google-auth';
import type { ApiRequest, ApiResponse, ServerEnvironment } from '../lib/auth';

/** Starts the server-side Google OAuth authorization-code flow. */
export default async function handler(request: ApiRequest, response: ApiResponse, environment: ServerEnvironment = process.env) {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    response.statusCode = 405;
    response.end(JSON.stringify({ error: 'Method not allowed.' }));
    return;
  }

  try {
    const url = new URL(request.url || '', 'http://localhost');
    const signIn = startGoogleSignIn(url.searchParams.get('returnTo') || undefined, environment);
    response.setHeader('Set-Cookie', signIn.cookies);
    response.writeHead(302, { Location: signIn.location });
    response.end();
  } catch (error) {
    response.statusCode = 500;
    response.setHeader('Content-Type', 'application/json');
    response.end(JSON.stringify({ error: error instanceof Error ? error.message : 'Unable to start Google sign-in.' }));
  }
}
