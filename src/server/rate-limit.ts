import "server-only";

import { createHmac } from "node:crypto";

import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

import { prisma } from "@/server/db";

const CLEANUP_INTERVAL_MS = 60_000;
let lastCleanupAt = 0;

/** IP ve e-posta düz saklanmaz; anahtarlı özet geri çevrilmeyi zorlaştırır. */
export function hashRateLimitKey(key: string): string {
  const secret = process.env.BETTER_AUTH_SECRET || "abonem-rate-limit";
  return createHmac("sha256", secret).update(key).digest("hex");
}

export async function cleanupExpiredRateLimits(
  now: Date = new Date(),
): Promise<number> {
  const result = await prisma.rateLimitCounter.deleteMany({
    where: { expiresAt: { lte: now } },
  });
  return result.count;
}

async function cleanupOccasionally(now: Date): Promise<void> {
  if (now.getTime() - lastCleanupAt < CLEANUP_INTERVAL_MS) {
    return;
  }
  lastCleanupAt = now.getTime();
  try {
    await cleanupExpiredRateLimits(now);
  } catch {
    // Temizlik başarısız olsa da sayaç çalışmaya devam eder.
  }
}

/**
 * Tek SQL ifadesiyle sayar: süresi dolan pencere 1'den başlar, sınıra
 * ulaşan pencere artmaz ve satır dönmez.
 */
async function consumeDatabaseCounter(
  keyHash: string,
  max: number,
  now: Date,
  expiresAt: Date,
): Promise<boolean> {
  if (max <= 0) {
    return false;
  }
  const nowIso = now.toISOString();
  const expiresIso = expiresAt.toISOString();
  const rows = await prisma.$queryRaw<Array<{ count: number }>>`
    INSERT INTO "RateLimitCounter" ("keyHash", "count", "expiresAt")
    VALUES (${keyHash}, 1, ${expiresIso}::timestamp)
    ON CONFLICT ("keyHash") DO UPDATE SET
      "count" = CASE
        WHEN "RateLimitCounter"."expiresAt" <= ${nowIso}::timestamp THEN 1
        ELSE "RateLimitCounter"."count" + 1
      END,
      "expiresAt" = CASE
        WHEN "RateLimitCounter"."expiresAt" <= ${nowIso}::timestamp THEN EXCLUDED."expiresAt"
        ELSE "RateLimitCounter"."expiresAt"
      END
    WHERE "RateLimitCounter"."expiresAt" <= ${nowIso}::timestamp
      OR "RateLimitCounter"."count" < ${max}
    RETURNING "count"
  `;
  await cleanupOccasionally(now);
  return rows.length === 1;
}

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
  const keyHash = hashRateLimitKey(`rl:${key}`);
  const limiter = getUpstashLimiter(max, windowMs);
  if (limiter) {
    try {
      const result = await limiter.limit(keyHash);
      return result.success;
    } catch {
      // Upstash yanıt vermezse veritabanı sayacına düşülür.
    }
  }

  const now = new Date();
  return consumeDatabaseCounter(
    keyHash,
    max,
    now,
    new Date(now.getTime() + windowMs),
  );
}

export async function consumeDailyQuota(
  key: string,
  max: number,
  dayIso: string,
): Promise<boolean> {
  const dayMs = 24 * 60 * 60_000;
  const keyHash = hashRateLimitKey(`day:${key}:${dayIso}`);
  const limiter = getUpstashLimiter(max, dayMs);
  if (limiter) {
    try {
      const result = await limiter.limit(keyHash);
      return result.success;
    } catch {
      // Upstash yanıt vermezse veritabanı sayacına düşülür.
    }
  }

  const now = new Date();
  const dayEnd = Date.parse(`${dayIso}T00:00:00.000Z`) + dayMs;
  const expiresAt = new Date(
    Number.isFinite(dayEnd) && dayEnd > now.getTime()
      ? dayEnd
      : now.getTime() + dayMs,
  );
  return consumeDatabaseCounter(keyHash, max, now, expiresAt);
}
