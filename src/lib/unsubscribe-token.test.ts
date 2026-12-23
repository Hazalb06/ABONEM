import { describe, expect, it } from "vitest";

import {
  createUnsubscribeToken,
  readUnsubscribeToken,
} from "@/lib/unsubscribe-token";

const secret = "test-secret-value-with-enough-length";

describe("unsubscribe token", () => {
  it("imzalı jetonu doğrular", () => {
    const token = createUnsubscribeToken("user_123", secret);
    expect(readUnsubscribeToken(token, secret)).toBe("user_123");
  });

  it("bozuk jetonu reddeder", () => {
    const token = createUnsubscribeToken("user_123", secret);
    expect(readUnsubscribeToken(`${token}x`, secret)).toBeNull();
    expect(readUnsubscribeToken(token, "other-secret-value-with-enough-len")).toBeNull();
  });
});
