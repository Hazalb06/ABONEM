import { beforeEach, describe, expect, it } from "vitest";

import {
  accountKeyFromBody,
  AUTH_SIGN_IN_LIMIT,
  ADMIN_GIFT_LIMIT,
  CHECKIN_LIMIT,
  consumeMemoryRateLimit,
  RATE_LIMIT_MESSAGE,
  resetMemoryRateLimitForTests,
  authRateLimitRule,
} from "@/lib/rate-limit";

describe("bellek içi hız sınırı", () => {
  beforeEach(() => {
    resetMemoryRateLimitForTests();
  });

  it("girişte 5 denemeye izin verir, 6. denemeyi keser", () => {
    for (let i = 0; i < AUTH_SIGN_IN_LIMIT.max; i += 1) {
      expect(
        consumeMemoryRateLimit(
          "signin:1.1.1.1",
          AUTH_SIGN_IN_LIMIT.max,
          AUTH_SIGN_IN_LIMIT.windowMs,
        ),
      ).toBe(true);
    }
    expect(
      consumeMemoryRateLimit(
        "signin:1.1.1.1",
        AUTH_SIGN_IN_LIMIT.max,
        AUTH_SIGN_IN_LIMIT.windowMs,
      ),
    ).toBe(false);
  });

  it("hızlı check-in yapan normal kullanıcıyı kesmez", () => {
    for (let i = 0; i < 12; i += 1) {
      expect(
        consumeMemoryRateLimit(
          "checkin:user",
          CHECKIN_LIMIT.max,
          CHECKIN_LIMIT.windowMs,
        ),
      ).toBe(true);
    }
  });

  it("check-in kötüye kullanımını keser", () => {
    for (let i = 0; i < CHECKIN_LIMIT.max; i += 1) {
      consumeMemoryRateLimit(
        "checkin:abot",
        CHECKIN_LIMIT.max,
        CHECKIN_LIMIT.windowMs,
      );
    }
    expect(
      consumeMemoryRateLimit(
        "checkin:abot",
        CHECKIN_LIMIT.max,
        CHECKIN_LIMIT.windowMs,
      ),
    ).toBe(false);
  });

  it("yönetici hediye işleminde 20 denemeye izin verir", () => {
    for (let i = 0; i < ADMIN_GIFT_LIMIT.max; i += 1) {
      expect(
        consumeMemoryRateLimit(
          "admin-gift:yonetici",
          ADMIN_GIFT_LIMIT.max,
          ADMIN_GIFT_LIMIT.windowMs,
        ),
      ).toBe(true);
    }
    expect(
      consumeMemoryRateLimit(
        "admin-gift:yonetici",
        ADMIN_GIFT_LIMIT.max,
        ADMIN_GIFT_LIMIT.windowMs,
      ),
    ).toBe(false);
  });

  it("kullanıcı mesajı sabittir", () => {
    expect(RATE_LIMIT_MESSAGE).toBe(
      "Çok fazla deneme, 1 dakika sonra tekrar dene",
    );
  });

  it("aynı ağdaki farklı hesaplara dar sınır uygulanmaz", () => {
    const rule = authRateLimitRule("/api/auth/sign-in/email");
    expect(rule?.ip.max).toBeGreaterThan((rule?.account.max ?? 0) * 5);
    expect(accountKeyFromBody({ email: " Ada@Ornek.com " })).toBe(
      "ada@ornek.com",
    );
    expect(accountKeyFromBody({ email: 5 })).toBeNull();
    expect(accountKeyFromBody(null)).toBeNull();
  });

  it("kimlik yollarını tanır", () => {
    expect(authRateLimitRule("/api/auth/sign-in/email")?.account.max).toBe(5);
    expect(
      authRateLimitRule("/api/auth/request-password-reset")?.account.max,
    ).toBe(3);
    expect(authRateLimitRule("/api/auth/get-session")).toBeNull();
  });
});
