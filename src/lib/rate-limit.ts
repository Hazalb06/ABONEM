export const RATE_LIMIT_MESSAGE =
  "Çok fazla deneme, 1 dakika sonra tekrar dene";

export const AUTH_SIGN_IN_LIMIT = { max: 5, windowMs: 60_000 } as const;
export const AUTH_SIGN_UP_LIMIT = { max: 5, windowMs: 60_000 } as const;
export const AUTH_RESET_LIMIT = { max: 3, windowMs: 60 * 60_000 } as const;
export const AI_MINUTE_LIMIT = { max: 10, windowMs: 60_000 } as const;
export const CHECKIN_LIMIT = { max: 30, windowMs: 60_000 } as const;
export const PUSH_LIMIT = { max: 10, windowMs: 60_000 } as const;
export const ADMIN_GIFT_LIMIT = { max: 20, windowMs: 60_000 } as const;

/**
 * Aynı ağı paylaşan herkes (yurt, okul) tek IP görünür. Dar sınır bu yüzden
 * hesap başınadır; IP sınırı yalnızca toplu saldırıyı keser.
 */
export const AUTH_IP_SIGN_IN_LIMIT = { max: 40, windowMs: 60_000 } as const;
export const AUTH_IP_SIGN_UP_LIMIT = { max: 20, windowMs: 60_000 } as const;
export const AUTH_IP_RESET_LIMIT = { max: 20, windowMs: 60 * 60_000 } as const;

const MAX_BUCKETS = 10_000;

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
    // Süresi geçen kayıtlar bellekte birikmesin.
    if (buckets.size >= MAX_BUCKETS) {
      for (const [oldKey, bucket] of buckets) {
        if (bucket.resetAt <= now) {
          buckets.delete(oldKey);
        }
      }
    }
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
    if (dailyBuckets.size >= MAX_BUCKETS) {
      for (const [oldKey, bucket] of dailyBuckets) {
        if (bucket.day !== dayIso) {
          dailyBuckets.delete(oldKey);
        }
      }
    }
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

type LimitWindow = { max: number; windowMs: number };

export type AuthRateLimitRule = {
  name: string;
  /** Aynı ağdan aynı e-posta için sınır. */
  account: LimitWindow;
  /** Aynı ağdaki herkes için üst sınır. */
  ip: LimitWindow;
};

export function authRateLimitRule(rawPathname: string): AuthRateLimitRule | null {
  const pathname = rawPathname.replace(/\/+$/, "");
  if (
    pathname.endsWith("/sign-in/email") ||
    pathname.endsWith("/sign-in/social")
  ) {
    return {
      name: "signin",
      account: AUTH_SIGN_IN_LIMIT,
      ip: AUTH_IP_SIGN_IN_LIMIT,
    };
  }
  if (pathname.endsWith("/sign-up/email")) {
    return {
      name: "signup",
      account: AUTH_SIGN_UP_LIMIT,
      ip: AUTH_IP_SIGN_UP_LIMIT,
    };
  }
  if (pathname.endsWith("/request-password-reset")) {
    return {
      name: "reset",
      account: AUTH_RESET_LIMIT,
      ip: AUTH_IP_RESET_LIMIT,
    };
  }
  return null;
}

/** İstek gövdesindeki e-posta; yoksa null. Uzun değer anahtarı şişirmez. */
export function accountKeyFromBody(body: unknown): string | null {
  if (typeof body !== "object" || body === null || !("email" in body)) {
    return null;
  }
  const { email } = body;
  if (typeof email !== "string") {
    return null;
  }
  return email.trim().toLowerCase().slice(0, 254) || null;
}
