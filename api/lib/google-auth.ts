import { randomBytes } from 'node:crypto';
import { OAuth2Client } from 'google-auth-library';
import {
  createOAuthCookies,
  createSessionCookie,
  consumeOAuthCookies,
  getRequiredGoogleConfig,
  safeReturnTo,
  type ServerEnvironment
} from './auth';
import { upsertGoogleUser } from './mongodb';

export const startGoogleSignIn = (returnTo: string | undefined, environment: ServerEnvironment) => {
  const { clientId, clientSecret, redirectUri } = getRequiredGoogleConfig(environment);
  const state = randomBytes(32).toString('base64url');
  const client = new OAuth2Client(clientId, clientSecret, redirectUri);
  const location = client.generateAuthUrl({
    access_type: 'online',
    scope: ['openid', 'email', 'profile'],
    state,
    prompt: 'select_account'
  });

  return { location, cookies: createOAuthCookies(state, safeReturnTo(returnTo), environment) };
};

export const finishGoogleSignIn = async (
  parameters: { code?: string; state?: string; error?: string },
  cookieHeader: string | undefined,
  environment: ServerEnvironment
) => {
  const cookies = consumeOAuthCookies(cookieHeader, environment);
  if (parameters.error) throw new Error(`Google sign-in was cancelled (${parameters.error}).`);
  if (!parameters.code || !parameters.state || parameters.state !== cookies.state) {
    throw new Error('Google sign-in could not be verified. Please try again.');
  }

  const { clientId, clientSecret, redirectUri } = getRequiredGoogleConfig(environment);
  const client = new OAuth2Client(clientId, clientSecret, redirectUri);
  const { tokens } = await client.getToken(parameters.code);
  if (!tokens.id_token) throw new Error('Google did not return an identity token. Please try again.');

  const ticket = await client.verifyIdToken({ idToken: tokens.id_token, audience: clientId });
  const profile = ticket.getPayload();
  if (!profile?.sub || !profile.email || !profile.email_verified) {
    throw new Error('A verified Google email address is required to sign in.');
  }

  const user = await upsertGoogleUser({
    googleId: profile.sub,
    email: profile.email,
    name: profile.name || profile.email,
    ...(profile.picture ? { picture: profile.picture } : {})
  }, environment);

  return {
    user,
    returnTo: cookies.returnTo,
    cookies: [...cookies.clear, await createSessionCookie(user, environment)]
  };
};
