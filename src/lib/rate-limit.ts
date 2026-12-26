export const RATE_LIMIT_MESSAGE =
  "Çok fazla deneme, 1 dakika sonra tekrar dene";

export const AUTH_SIGN_IN_LIMIT = { max: 5, windowMs: 60_000 } as const;
export const AUTH_SIGN_UP_LIMIT = { max: 5, windowMs: 60_000 } as const;
export const AUTH_RESET_LIMIT = { max: 3, windowMs: 60 * 60_000 } as const;
export const AI_MINUTE_LIMIT = { max: 10, windowMs: 60_000 } as const;
export const CHECKIN_LIMIT = { max: 30, windowMs: 60_000 } as const;
export const PUSH_LIMIT = { max: 10, windowMs: 60_000 } as const;

type Bucket = {
  count: number;
  resetAt: number;
};

const buckets = new Map<string, Bucket>();

export function consumeMemoryRateLimit(
  key: string,
  max: number,
  windowMs: number,
  now = Date.now(),
): boolean {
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

export function consumeMemoryDailyQuota(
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

export function resetMemoryRateLimitForTests(): void {
  buckets.clear();
  dailyBuckets.clear();
}

export function clientIpFromHeaders(headerStore: {
  get(name: string): string | null;
}): string {
  const forwarded = headerStore.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  return first || headerStore.get("x-real-ip") || "unknown";
}

export function authRateLimitRule(pathname: string): {
  name: string;
  max: number;
  windowMs: number;
} | null {
  if (pathname.endsWith("/sign-in/email") || pathname.endsWith("/sign-in/social")) {
    return { name: "signin", ...AUTH_SIGN_IN_LIMIT };
  }
  if (pathname.endsWith("/sign-up/email")) {
    return { name: "signup", ...AUTH_SIGN_UP_LIMIT };
  }
  if (pathname.endsWith("/request-password-reset")) {
    return { name: "reset", ...AUTH_RESET_LIMIT };
  }
  return null;
}
