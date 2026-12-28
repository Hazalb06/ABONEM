import { describe, expect, it } from "vitest";

import {
  canAttachInvite,
  canGrantInviteReward,
  normalizeInviteCode,
  planAfterInviteReward,
  readInviteCodeFromCookieHeader,
} from "@/lib/invite";

const paid = {
  plan: "PREMIUM" as const,
  status: "ACTIVE" as const,
  currentPeriodEnd: new Date("2027-03-15T00:00:00.000Z"),
  provider: "iyzico",
  providerRef: "pay-123",
  interval: "YEARLY" as const,
  cancelAtPeriodEnd: true,
};

describe("davet kuralları", () => {
  it("kodu büyük harfe çevirir ve geçersiz kodu atar", () => {
    expect(normalizeInviteCode(" ab12cd34 ")).toBe("AB12CD34");
    expect(normalizeInviteCode("kısa")).toBeNull();
    expect(normalizeInviteCode("abc")).toBeNull();
  });

  it("çerezden davet kodunu okur", () => {
    expect(
      readInviteCodeFromCookieHeader("a=1; abonem-davet=ZXCVBN12; b=2"),
    ).toBe("ZXCVBN12");
    expect(readInviteCodeFromCookieHeader("abonem-davet=bad")).toBeNull();
  });

  it("kullanıcı kendini davet edemez", () => {
    expect(
      canAttachInvite({
        inviterId: "u1",
        inviteeId: "u1",
        inviterEmail: "a@ornek.com",
        inviteeEmail: "a@ornek.com",
        inviteeAlreadyInvited: false,
      }),
    ).toEqual({ ok: false, reason: "self" });
  });

  it("aynı e-posta ile kendini davet edemez", () => {
    expect(
      canAttachInvite({
        inviterId: "u1",
        inviteeId: "u2",
        inviterEmail: "Ali@Ornek.com",
        inviteeEmail: "ali@ornek.com",
        inviteeAlreadyInvited: false,
      }),
    ).toEqual({ ok: false, reason: "same-email" });
  });

  it("aynı kişi ikinci kez bağlanamaz", () => {
    expect(
      canAttachInvite({
        inviterId: "u1",
        inviteeId: "u2",
        inviterEmail: "a@ornek.com",
        inviteeEmail: "b@ornek.com",
        inviteeAlreadyInvited: true,
      }),
    ).toEqual({ ok: false, reason: "taken" });
  });

  it("doğrulanmamış davet ödül vermez", () => {
    expect(
      canGrantInviteReward({
        inviteeVerified: false,
        alreadyRewarded: false,
        inviterId: "u1",
        inviteeId: "u2",
      }),
    ).toBe(false);
  });

  it("ödül bir kez verilir", () => {
    expect(
      canGrantInviteReward({
        inviteeVerified: true,
        alreadyRewarded: true,
        inviterId: "u1",
        inviteeId: "u2",
      }),
    ).toBe(false);
    expect(
      canGrantInviteReward({
        inviteeVerified: true,
        alreadyRewarded: false,
        inviterId: "u1",
        inviteeId: "u2",
      }),
    ).toBe(true);
  });

  it("ödemeli Premium'da bir ay ekler, provider ve ödeme bilgisi durur", () => {
    const next = planAfterInviteReward(
      paid,
      new Date("2026-12-28T00:00:00.000Z"),
    );
    expect(next.currentPeriodEnd.toISOString()).toBe("2027-04-15T00:00:00.000Z");
    expect(next.provider).toBe("iyzico");
    expect(next.providerRef).toBe("pay-123");
    expect(next.interval).toBe("YEARLY");
    expect(next.cancelAtPeriodEnd).toBe(true);
    expect(next.status).toBe("ACTIVE");
  });

  it("ücretsiz planda bir aylık davet Premium'u açar", () => {
    const next = planAfterInviteReward(
      {
        plan: "FREE",
        status: "ACTIVE",
        currentPeriodEnd: null,
        provider: null,
      },
      new Date("2026-12-28T00:00:00.000Z"),
    );
    expect(next.plan).toBe("PREMIUM");
    expect(next.provider).toBe("invite");
    expect(next.currentPeriodEnd.toISOString()).toBe("2027-01-28T00:00:00.000Z");
  });
});
