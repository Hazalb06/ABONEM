import { describe, expect, it } from "vitest";

import {
  isGonePushStatus,
  pushSubscribeSchema,
  pushUnsubscribeSchema,
} from "@/lib/push";

describe("push aboneliği", () => {
  it("geçerli tarayıcı kaydını kabul eder", () => {
    const parsed = pushSubscribeSchema.safeParse({
      endpoint: "https://push.ornek.com/abc",
      keys: { p256dh: "anahtar", auth: "gizli" },
    });
    expect(parsed.success).toBe(true);
  });

  it("eksik anahtarı reddeder", () => {
    expect(
      pushSubscribeSchema.safeParse({
        endpoint: "https://push.ornek.com/abc",
        keys: { p256dh: "", auth: "gizli" },
      }).success,
    ).toBe(false);
    expect(pushUnsubscribeSchema.safeParse({ endpoint: "degil" }).success).toBe(
      false,
    );
  });

  it("geçersiz cihaz kodlarını tanır", () => {
    expect(isGonePushStatus(404)).toBe(true);
    expect(isGonePushStatus(410)).toBe(true);
    expect(isGonePushStatus(500)).toBe(false);
  });
});
