import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  cleanupExpiredRateLimits,
  consumeDailyQuota,
  consumeRateLimit,
  hashRateLimitKey,
} from "@/server/rate-limit";

vi.mock("server-only", () => ({}));

const store = vi.hoisted(() => ({
  rows: new Map<string, { count: number; expiresAt: number }>(),
  upstash: vi.fn(),
}));

vi.mock("@/server/db", () => ({
  prisma: {
    $queryRaw: async (
      _sql: TemplateStringsArray,
      keyHash: string,
      expiresIso: string,
      nowIso: string,
      _now2: string,
      _now3: string,
      max: number,
    ) => {
      const now = Date.parse(nowIso);
      const row = store.rows.get(keyHash);
      if (!row || row.expiresAt <= now) {
        store.rows.set(keyHash, { count: 1, expiresAt: Date.parse(expiresIso) });
        return [{ count: 1 }];
      }
      if (row.count >= max) {
        return [];
      }
      row.count += 1;
      return [{ count: row.count }];
    },
    rateLimitCounter: {
      deleteMany: async ({ where }: { where: { expiresAt: { lte: Date } } }) => {
        let count = 0;
        for (const [key, row] of store.rows) {
          if (row.expiresAt <= where.expiresAt.lte.getTime()) {
            store.rows.delete(key);
            count += 1;
          }
        }
        return { count };
      },
    },
  },
}));

vi.mock("@upstash/redis", () => ({ Redis: { fromEnv: () => ({}) } }));
vi.mock("@upstash/ratelimit", () => {
  class Ratelimit {
    static slidingWindow() {
      return {};
    }
    limit(key: string) {
      return store.upstash(key);
    }
  }
  return { Ratelimit };
});

beforeEach(() => {
  store.rows.clear();
  store.upstash.mockReset();
  vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
  vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-28T10:00:00.000Z"));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe("kalıcı hız sınırı", () => {
  it("Upstash yoksa veritabanında sayar ve sınırı aşınca reddeder", async () => {
    expect(await consumeRateLimit("ai:u1", 2, 60_000)).toBe(true);
    expect(await consumeRateLimit("ai:u1", 2, 60_000)).toBe(true);
    expect(await consumeRateLimit("ai:u1", 2, 60_000)).toBe(false);
    expect(store.rows.size).toBe(1);

    vi.advanceTimersByTime(60_000);
    expect(await consumeRateLimit("ai:u1", 2, 60_000)).toBe(true);
  });

  it("IP ve e-postayı özet olarak saklar", async () => {
    await consumeRateLimit("signin:203.0.113.7:kisi@example.com", 5, 60_000);
    const [stored] = [...store.rows.keys()];
    expect(stored).toMatch(/^[0-9a-f]{64}$/);
    expect(stored).not.toContain("203.0.113.7");
    expect(stored).toBe(hashRateLimitKey("rl:signin:203.0.113.7:kisi@example.com"));
  });

  it("günlük kotayı gün sonuna kadar tutar ve ertesi gün yeniler", async () => {
    expect(await consumeDailyQuota("ai:u1", 1, "2026-12-28")).toBe(true);
    expect(await consumeDailyQuota("ai:u1", 1, "2026-12-28")).toBe(false);
    const [row] = [...store.rows.values()];
    expect(new Date(row?.expiresAt ?? 0).toISOString()).toBe("2026-12-29T00:00:00.000Z");
    expect(await consumeDailyQuota("ai:u1", 1, "2026-12-29")).toBe(true);
  });

  it("süresi dolan sayaçları temizler", async () => {
    await consumeRateLimit("ai:u1", 2, 1_000);
    await consumeRateLimit("ai:u2", 2, 120_000);
    expect(await cleanupExpiredRateLimits(new Date(Date.now() + 2_000))).toBe(1);
    expect(store.rows.size).toBe(1);
  });

  it("Upstash varsa onu kullanır, hata verirse veritabanına düşer", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://example.upstash.io");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "test");
    store.upstash.mockResolvedValueOnce({ success: false });
    expect(await consumeRateLimit("ai:u1", 2, 60_000)).toBe(false);
    expect(store.upstash).toHaveBeenCalledWith(hashRateLimitKey("rl:ai:u1"));
    expect(store.rows.size).toBe(0);

    store.upstash.mockRejectedValueOnce(new Error("down"));
    expect(await consumeRateLimit("ai:u1", 2, 60_000)).toBe(true);
    expect(store.rows.size).toBe(1);
  });
});
