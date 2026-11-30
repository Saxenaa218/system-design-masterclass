import { createClient } from '@vercel/kv';
import type { ServerEnvironment } from './auth';

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
}

interface LocalCounter {
  count: number;
  resetAt: number;
}

declare global {
  // Local fallback makes `npm run dev` usable before a KV connection is added.
  // Production always requires Vercel KV.
  // eslint-disable-next-line no-var
  var __systemDesignDevRateLimits: Map<string, LocalCounter> | undefined;
}

const positiveInteger = (value: string | undefined, fallback: number) => {
  const parsed = Number.parseInt(value || '', 10);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
};

const getSettings = (environment: ServerEnvironment) => ({
  limit: positiveInteger(environment.AI_RATE_LIMIT_MAX, 20),
  windowSeconds: positiveInteger(environment.AI_RATE_LIMIT_WINDOW_SECONDS, 60 * 60)
});

const limitWithMemory = (key: string, limit: number, resetAt: number): RateLimitResult => {
  const store = globalThis.__systemDesignDevRateLimits ||= new Map<string, LocalCounter>();
  const current = store.get(key);
  const count = !current || current.resetAt !== resetAt ? 1 : current.count + 1;
  store.set(key, { count, resetAt });
  return { allowed: count <= limit, limit, remaining: Math.max(0, limit - count), resetAt };
};

export const enforceAiRateLimit = async (
  userId: string,
  environment: ServerEnvironment = process.env
): Promise<RateLimitResult> => {
  const { limit, windowSeconds } = getSettings(environment);
  const now = Date.now();
  const windowMilliseconds = windowSeconds * 1_000;
  const resetAt = Math.floor(now / windowMilliseconds + 1) * windowMilliseconds;
  const key = `system-design:ai-rate:${userId}:${Math.floor(now / windowMilliseconds)}`;
  const hasKV = Boolean(environment.KV_REST_API_URL && environment.KV_REST_API_TOKEN);

  if (!hasKV) {
    if (environment.NODE_ENV === 'production') {
      throw new Error('Vercel KV is not configured. Add KV_REST_API_URL and KV_REST_API_TOKEN.');
    }
    return limitWithMemory(key, limit, resetAt);
  }

  const kv = createClient({ url: environment.KV_REST_API_URL!, token: environment.KV_REST_API_TOKEN! });
  const count = await kv.incr(key);
  if (count === 1) await kv.expire(key, windowSeconds);

  return { allowed: count <= limit, limit, remaining: Math.max(0, limit - count), resetAt };
};
