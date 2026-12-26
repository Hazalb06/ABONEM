import "server-only";

import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

import {
  consumeMemoryDailyQuota,
  consumeMemoryRateLimit,
} from "@/lib/rate-limit";

type LimiterKey = string;

const limiters = new Map<LimiterKey, Ratelimit>();

function upstashConfigured(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim(),
  );
}

function windowLabel(windowMs: number): `${number} s` | `${number} m` | `${number} h` {
  if (windowMs % 3_600_000 === 0) {
    return `${windowMs / 3_600_000} h`;
  }
  if (windowMs % 60_000 === 0) {
    return `${windowMs / 60_000} m`;
  }
  return `${Math.max(1, Math.round(windowMs / 1000))} s`;
}

function getUpstashLimiter(max: number, windowMs: number): Ratelimit | null {
  if (!upstashConfigured()) {
    return null;
  }

  const cacheKey = `${max}:${windowMs}`;
  const existing = limiters.get(cacheKey);
  if (existing) {
    return existing;
  }

  try {
    const limiter = new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.slidingWindow(max, windowLabel(windowMs)),
      prefix: `abonem-rl-${cacheKey}`,
      analytics: false,
    });
    limiters.set(cacheKey, limiter);
    return limiter;
  } catch {
    return null;
  }
}

export async function consumeRateLimit(
  key: string,
  max: number,
  windowMs: number,
): Promise<boolean> {
  const limiter = getUpstashLimiter(max, windowMs);
  if (!limiter) {
    return consumeMemoryRateLimit(key, max, windowMs);
  }

  try {
    const result = await limiter.limit(key);
    return result.success;
  } catch {
    return consumeMemoryRateLimit(key, max, windowMs);
  }
}

export async function consumeDailyQuota(
  key: string,
  max: number,
  dayIso: string,
): Promise<boolean> {
  const dailyKey = `${key}:${dayIso}`;
  const limiter = getUpstashLimiter(max, 24 * 60 * 60_000);
  if (!limiter) {
    return consumeMemoryDailyQuota(key, max, dayIso);
  }

  try {
    const result = await limiter.limit(dailyKey);
    return result.success;
  } catch {
    return consumeMemoryDailyQuota(key, max, dayIso);
  }
}
