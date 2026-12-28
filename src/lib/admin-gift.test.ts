import { describe, expect, it } from "vitest";

import {
  canRevokeAdminGift,
  giftGrantSchema,
  giftPeriodEnd,
  giftRevokeSchema,
  isSelfPrivilegeField,
  planAfterAdminGift,
  planAfterAdminGiftRevoke,
} from "@/lib/admin-gift";

const now = new Date("2026-12-28T12:00:00.000Z");

const paid = {
  plan: "PREMIUM" as const,
  status: "ACTIVE" as const,
  currentPeriodEnd: new Date("2027-03-15T00:00:00.000Z"),
  provider: "iyzico",
  providerRef: "pay-123",
  interval: "YEARLY" as const,
  cancelAtPeriodEnd: true,
};

describe("hediye Premium süresi", () => {
  it("1 ay, 3 ay ve 1 yılı doğru ekler", () => {
    expect(giftPeriodEnd("MONTH_1", now).toISOString()).toBe(
      "2027-01-28T12:00:00.000Z",
    );
    expect(giftPeriodEnd("MONTH_3", now).toISOString()).toBe(
      "2027-03-28T12:00:00.000Z",
    );
    expect(giftPeriodEnd("YEAR_1", now).toISOString()).toBe(
      "2027-12-28T12:00:00.000Z",
    );
  });
});

describe("hediye Premium planı", () => {
  it("ücretsiz kullanıcıya gift provider ile Premium açar", () => {
    const next = planAfterAdminGift(
      {
        plan: "FREE",
        status: "ACTIVE",
        currentPeriodEnd: null,
        provider: null,
      },
      "MONTH_1",
      now,
    );
    expect(next.plan).toBe("PREMIUM");
    expect(next.provider).toBe("gift");
    expect(next.providerRef).toBeNull();
    expect(next.currentPeriodEnd.toISOString()).toBe("2027-01-28T12:00:00.000Z");
  });

  it("ödemeli Premium'da yalnızca süreyi uzatır", () => {
    const next = planAfterAdminGift(paid, "MONTH_3", now);
    expect(next.currentPeriodEnd.toISOString()).toBe("2027-06-15T00:00:00.000Z");
    expect(next.provider).toBe("iyzico");
    expect(next.providerRef).toBe("pay-123");
    expect(next.interval).toBe("YEARLY");
    expect(next.cancelAtPeriodEnd).toBe(true);
  });

  it("hediye Premium geri alınır, ödemeli alınamaz", () => {
    expect(
      canRevokeAdminGift(
        {
          plan: "PREMIUM",
          status: "ACTIVE",
          currentPeriodEnd: new Date("2027-01-28T12:00:00.000Z"),
          provider: "gift",
        },
        now,
      ),
    ).toBe(true);
    expect(canRevokeAdminGift(paid, now)).toBe(false);
    expect(planAfterAdminGiftRevoke()).toEqual({
      plan: "FREE",
      status: "EXPIRED",
      currentPeriodEnd: null,
      cancelAtPeriodEnd: false,
    });
  });
});

describe("hediye Premium doğrulama", () => {
  it("e-posta ve süreyi kabul eder, fazlasını reddeder", () => {
    expect(
      giftGrantSchema.parse({
        email: " Ada@Ornek.com ",
        duration: "MONTH_1",
      }),
    ).toEqual({ email: "ada@ornek.com", duration: "MONTH_1" });
    expect(
      giftGrantSchema.safeParse({ email: "ada@ornek.com", duration: "WEEK_1" })
        .success,
    ).toBe(false);
    expect(giftRevokeSchema.safeParse({ email: "degil" }).success).toBe(false);
  });

  it("kullanıcının rol ve plan alanını ayırır", () => {
    expect(isSelfPrivilegeField("role")).toBe(true);
    expect(isSelfPrivilegeField("plan")).toBe(true);
    expect(isSelfPrivilegeField("name")).toBe(false);
  });
});
