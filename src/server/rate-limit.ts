import "server-only";

type Bucket = {
  count: number;
  resetAt: number;
};

const buckets = new Map<string, Bucket>();

export function consumeRateLimit(
  key: string,
  max: number,
  windowMs: number,
): boolean {
  const now = Date.now();
  const current = buckets.get(key);

  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (current.count >= max) {
    return false;
  }

  current.count += 1;
  return true;
}

type DailyBucket = {
  day: string;
  count: number;
};

const dailyBuckets = new Map<string, DailyBucket>();

export function consumeDailyQuota(
  key: string,
  max: number,
  dayIso: string,
): boolean {
  const current = dailyBuckets.get(key);

  if (!current || current.day !== dayIso) {
    dailyBuckets.set(key, { day: dayIso, count: 1 });
    return true;
  }

  if (current.count >= max) {
    return false;
  }

  current.count += 1;
  return true;
}
