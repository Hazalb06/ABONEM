import { beforeEach, describe, expect, it } from "vitest";

import {
  AUTH_SIGN_IN_LIMIT,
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

  it("kullanıcı mesajı sabittir", () => {
    expect(RATE_LIMIT_MESSAGE).toBe(
      "Çok fazla deneme, 1 dakika sonra tekrar dene",
    );
  });

  it("kimlik yollarını tanır", () => {
    expect(authRateLimitRule("/api/auth/sign-in/email")?.max).toBe(5);
    expect(authRateLimitRule("/api/auth/request-password-reset")?.max).toBe(3);
    expect(authRateLimitRule("/api/auth/get-session")).toBeNull();
  });
});
