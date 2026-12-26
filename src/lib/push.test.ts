import { describe, expect, it } from "vitest";

import {
  isAllowedPushEndpoint,
  isGonePushStatus,
  pushSubscribeSchema,
  pushUnsubscribeSchema,
} from "@/lib/push";

describe("push aboneliği", () => {
  it("geçerli tarayıcı kaydını kabul eder", () => {
    const parsed = pushSubscribeSchema.safeParse({
      endpoint: "https://fcm.googleapis.com/fcm/send/abc",
      keys: { p256dh: "anahtar", auth: "gizli" },
    });
    expect(parsed.success).toBe(true);
  });

  it("eksik anahtarı reddeder", () => {
    expect(
      pushSubscribeSchema.safeParse({
        endpoint: "https://fcm.googleapis.com/fcm/send/abc",
        keys: { p256dh: "", auth: "gizli" },
      }).success,
    ).toBe(false);
    expect(pushUnsubscribeSchema.safeParse({ endpoint: "degil" }).success).toBe(
      false,
    );
  });

  it("yalnızca bilinen bildirim servislerine izin verir", () => {
    for (const endpoint of [
      "https://fcm.googleapis.com/fcm/send/a",
      "https://updates.push.services.mozilla.com/wpush/v2/a",
      "https://wns2-par02p.notify.windows.com/w/?token=a",
      "https://web.push.apple.com/a",
    ]) {
      expect(isAllowedPushEndpoint(endpoint)).toBe(true);
    }
    for (const endpoint of [
      "http://fcm.googleapis.com/a",
      "https://localhost/a",
      "https://169.254.169.254/latest",
      "https://fcm.googleapis.com.kotu.com/a",
      "https://kotufcm.googleapis.com.tr/a",
      "https://fcm.googleapis.com:8443/a",
    ]) {
      expect(isAllowedPushEndpoint(endpoint)).toBe(false);
    }
  });

  it("geçersiz cihaz kodlarını tanır", () => {
    expect(isGonePushStatus(404)).toBe(true);
    expect(isGonePushStatus(410)).toBe(true);
    expect(isGonePushStatus(500)).toBe(false);
  });
});
