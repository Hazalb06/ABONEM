import { describe, expect, it } from "vitest";

import {
  canAttachInvite,
  canGrantInviteReward,
  isNewInviteAccount,
  normalizeInviteCode,
  planAfterInviteReward,
  readInviteCodeFromCookieHeader,
} from "@/lib/invite";
import { hashInviteEmail } from "@/lib/invite-email";

const paid = {
  plan: "PREMIUM" as const,
  status: "ACTIVE" as const,
  currentPeriodEnd: new Date("2027-03-15T00:00:00.000Z"),
  provider: "iyzico",
  providerRef: "pay-123",
  interval: "YEARLY" as const,
  cancelAtPeriodEnd: true,
};

const now = new Date("2026-12-28T12:00:00.000Z");
const freshAccount = new Date("2026-12-28T10:00:00.000Z");
const oldAccount = new Date("2026-12-26T10:00:00.000Z");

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
        inviteeCreatedAt: freshAccount,
        now,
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
        inviteeCreatedAt: freshAccount,
        now,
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
        inviteeCreatedAt: freshAccount,
        now,
      }),
    ).toEqual({ ok: false, reason: "taken" });
  });

  it("eski üye davetli sayılmaz", () => {
    expect(isNewInviteAccount(oldAccount, now)).toBe(false);
    expect(
      canAttachInvite({
        inviterId: "u1",
        inviteeId: "u2",
        inviterEmail: "a@ornek.com",
        inviteeEmail: "b@ornek.com",
        inviteeAlreadyInvited: false,
        inviteeCreatedAt: oldAccount,
        now,
      }),
    ).toEqual({ ok: false, reason: "too-old" });
  });

  it("yeni üye davete bağlanabilir", () => {
    expect(isNewInviteAccount(freshAccount, now)).toBe(true);
    expect(
      canAttachInvite({
        inviterId: "u1",
        inviteeId: "u2",
        inviterEmail: "a@ornek.com",
        inviteeEmail: "b@ornek.com",
        inviteeAlreadyInvited: false,
        inviteeCreatedAt: freshAccount,
        now,
      }),
    ).toEqual({ ok: true });
  });

  it("doğrulanmamış davet ödül vermez", () => {
    expect(
      canGrantInviteReward({
        inviteeVerified: false,
        alreadyRewarded: false,
        emailAlreadyRewarded: false,
        inviterId: "u1",
        inviteeId: "u2",
      }),
    ).toBe(false);
  });

  it("yeni üye doğrulayınca bir kez ödül gelir", () => {
    expect(
      canGrantInviteReward({
        inviteeVerified: true,
        alreadyRewarded: false,
        emailAlreadyRewarded: false,
        inviterId: "u1",
        inviteeId: "u2",
      }),
    ).toBe(true);
    expect(
      canGrantInviteReward({
        inviteeVerified: true,
        alreadyRewarded: true,
        emailAlreadyRewarded: false,
        inviterId: "u1",
        inviteeId: "u2",
      }),
    ).toBe(false);
  });

  it("silip yeniden kayıt ödül vermez", () => {
    expect(
      canGrantInviteReward({
        inviteeVerified: true,
        alreadyRewarded: false,
        emailAlreadyRewarded: true,
        inviterId: "u1",
        inviteeId: "u3",
      }),
    ).toBe(false);
  });

  it("e-posta özeti düz adresi saklamaz ve büyük harfi yok sayar", () => {
    const secret = "test-secret-for-invite-hash-only";
    const first = hashInviteEmail("Ali@Ornek.com", secret);
    const second = hashInviteEmail(" ali@ornek.com ", secret);
    expect(first).toBe(second);
    expect(first).toHaveLength(64);
    expect(first.includes("ornek")).toBe(false);
    expect(first.includes("ali")).toBe(false);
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
