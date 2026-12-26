import { describe, expect, it } from "vitest";

import {
  buildUserDataExport,
  exportContainsForbiddenSecrets,
  exportContainsForeignUser,
} from "@/lib/export-data";

const own = buildUserDataExport({
  exportedAt: "2026-12-26T00:00:00.000Z",
  name: "Hazal",
  email: "hazal@ornek.com",
  settings: {
    defaultCurrency: "TRY",
    monthlyBudgetMinor: 100000,
    isStudent: false,
    countOwnShareOnly: true,
    locale: "tr",
  },
  subscriptions: [
    {
      id: "sub-1",
      name: "Netflix",
      planName: "Standart",
      priceMinor: 22999,
      currency: "TRY",
      billingCycle: "MONTHLY",
      status: "ACTIVE",
      startDate: "2026-01-01",
      nextRenewalDate: "2026-12-01",
      category: "video",
      notes: "akşam",
      paymentLabel: "Kredi kartı",
      isShared: false,
    },
  ],
  usageLogs: [{ subscriptionId: "sub-1", usedAt: "2026-12-20" }],
  notifications: [
    { type: "renewal", title: "Yarın ödeme", createdAt: "2026-12-25" },
  ],
});

describe("KVKK JSON dışa aktarma", () => {
  it("şifre, oturum ve token alanı içermez", () => {
    expect(exportContainsForbiddenSecrets(own)).toBe(false);
    expect(JSON.stringify(own)).not.toMatch(/password|token|session/i);
  });

  it("başka kullanıcının verisini taşımaz", () => {
    expect(exportContainsForeignUser(own, "hazal@ornek.com")).toBe(false);
    expect(
      exportContainsForeignUser(
        { ...own, profile: { name: "Başka", email: "baska@ornek.com" } },
        "hazal@ornek.com",
      ),
    ).toBe(true);
  });

  it("yasaklı anahtar eklenirse yakalar", () => {
    expect(
      exportContainsForbiddenSecrets({
        ...own,
        password: "gizli",
        sessions: [{ token: "abc" }],
      }),
    ).toBe(true);
  });
});
