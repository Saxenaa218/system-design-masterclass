import type { IncomingMessage, ServerResponse } from 'node:http';
import { SignJWT, jwtVerify } from 'jose';

export type ApiRequest = IncomingMessage & { body?: unknown };
export type ApiResponse = ServerResponse<IncomingMessage>;

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  picture?: string;
}

export type ServerEnvironment = Record<string, string | undefined>;

const SESSION_COOKIE = 'sd_session';
const OAUTH_STATE_COOKIE = 'sd_google_state';
const OAUTH_RETURN_TO_COOKIE = 'sd_google_return_to';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
const OAUTH_STATE_MAX_AGE_SECONDS = 60 * 10;

const getCookie = (cookieHeader: string | undefined, name: string) => {
  if (!cookieHeader) return undefined;
  return cookieHeader.split(';').map(part => part.trim()).find(part => part.startsWith(`${name}=`))
    ?.slice(name.length + 1);
};

const getSecret = (environment: ServerEnvironment) => {
  const secret = environment.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('AUTH_SECRET must be set to a random value of at least 32 characters.');
  }
  return new TextEncoder().encode(secret);
};

const isSecure = (environment: ServerEnvironment) => environment.NODE_ENV === 'production';

const buildCookie = (
  name: string,
  value: string,
  maxAge: number,
  environment: ServerEnvironment
) => [
  `${name}=${encodeURIComponent(value)}`,
  'Path=/',
  'HttpOnly',
  'SameSite=Lax',
  `Max-Age=${maxAge}`,
  isSecure(environment) ? 'Secure' : ''
].filter(Boolean).join('; ');

export const createSessionCookie = async (user: AuthenticatedUser, environment: ServerEnvironment) => {
  const token = await new SignJWT({ ...user })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getSecret(environment));

  return buildCookie(SESSION_COOKIE, token, SESSION_MAX_AGE_SECONDS, environment);
};

export const clearSessionCookie = (environment: ServerEnvironment) => (
  buildCookie(SESSION_COOKIE, '', 0, environment)
);

export const getSessionUser = async (
  cookieHeader: string | undefined,
  environment: ServerEnvironment
): Promise<AuthenticatedUser | null> => {
  const encodedToken = getCookie(cookieHeader, SESSION_COOKIE);
  if (!encodedToken) return null;

  try {
    const token = decodeURIComponent(encodedToken);
    const { payload } = await jwtVerify(token, getSecret(environment));
    if (
      typeof payload.id !== 'string' ||
      typeof payload.email !== 'string' ||
      typeof payload.name !== 'string'
    ) return null;

    return {
      id: payload.id,
      email: payload.email,
      name: payload.name,
      ...(typeof payload.picture === 'string' ? { picture: payload.picture } : {})
    };
  } catch {
    return null;
  }
};

export const createOAuthCookies = (
  state: string,
  returnTo: string,
  environment: ServerEnvironment
) => [
  buildCookie(OAUTH_STATE_COOKIE, state, OAUTH_STATE_MAX_AGE_SECONDS, environment),
  buildCookie(OAUTH_RETURN_TO_COOKIE, returnTo, OAUTH_STATE_MAX_AGE_SECONDS, environment)
];

export const consumeOAuthCookies = (
  cookieHeader: string | undefined,
  environment: ServerEnvironment
) => {
  const rawReturnTo = getCookie(cookieHeader, OAUTH_RETURN_TO_COOKIE);
  let returnTo = '/';
  if (rawReturnTo) {
    try {
      returnTo = safeReturnTo(decodeURIComponent(rawReturnTo));
    } catch {
      returnTo = '/';
    }
  }

  return {
    state: getCookie(cookieHeader, OAUTH_STATE_COOKIE),
    returnTo,
    clear: [
      buildCookie(OAUTH_STATE_COOKIE, '', 0, environment),
      buildCookie(OAUTH_RETURN_TO_COOKIE, '', 0, environment)
    ]
  };
};

const isSafeRelativePath = (candidate: string) => (
  candidate.startsWith('/') &&
  !candidate.startsWith('//') &&
  !candidate.startsWith('/\\') &&
  !/[\r\n]/.test(candidate)
);

export const safeReturnTo = (value: string | undefined) => {
  if (!value) return '/';
  const trimmed = value.trim();
  if (isSafeRelativePath(trimmed)) {
    return trimmed;
  }
  try {
    const decoded = decodeURIComponent(trimmed);
    return isSafeRelativePath(decoded) ? decoded : '/';
  } catch {
    return '/';
  }
};

export const getRequiredGoogleConfig = (environment: ServerEnvironment) => {
  const clientId = environment.GOOGLE_CLIENT_ID;
  const clientSecret = environment.GOOGLE_CLIENT_SECRET;
  const redirectUri = environment.GOOGLE_REDIRECT_URI;
  if (!clientId || !clientSecret || !redirectUri) {
    throw new Error('Google auth is not configured. Add GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REDIRECT_URI.');
  }
  return { clientId, clientSecret, redirectUri };
};
