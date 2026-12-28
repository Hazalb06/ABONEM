import { describe, expect, it } from "vitest";

import { parseIsoDateUtc, toIsoDateUtc } from "@/lib/calc";
import {
  collectDueReminders,
  expiredStatus,
  reminderCopy,
  reminderDateForEvent,
  yearlyOccurrenceInYear,
  type ReminderSubscription,
} from "@/lib/reminders";

function sub(
  overrides: Partial<ReminderSubscription> & Pick<ReminderSubscription, "id">,
): ReminderSubscription {
  return {
    name: "Netflix",
    priceMinor: 22999,
    currency: "TRY",
    billingCycle: "MONTHLY",
    startDate: parseIsoDateUtc("2026-01-23")!,
    nextRenewalDate: parseIsoDateUtc("2026-12-23")!,
    status: "ACTIVE",
    trialEndsAt: null,
    autoRenew: true,
    ...overrides,
  };
}

describe("reminderCopy", () => {
  it("yarın yenilenecek metnini net yazar", () => {
    const copy = reminderCopy({
      name: "Netflix",
      priceMinor: 22999,
      currency: "TRY",
      eventDate: parseIsoDateUtc("2026-12-23")!,
      kind: "renewal",
      now: new Date("2026-12-22T12:00:00.000Z"),
    });
    expect(copy.title).toBe("Netflix 229,99 ₺ yarın yenilenecek");
  });
});

describe("reminderDateForEvent", () => {
  it("29 Şubat yıllık abonelikte artık olmayan yılda 28 Şubat'ta hatırlatır", () => {
    const reminder = reminderDateForEvent({
      eventDate: parseIsoDateUtc("2026-02-28")!,
      daysBefore: 1,
      startDate: parseIsoDateUtc("2024-02-29")!,
      billingCycle: "YEARLY",
    });
    expect(toIsoDateUtc(reminder)).toBe("2026-02-28");
  });

  it("İstanbul gününe göre tarihi UTC gece yarısı tutar", () => {
    const reminder = reminderDateForEvent({
      eventDate: parseIsoDateUtc("2026-03-16")!,
      daysBefore: 1,
      startDate: parseIsoDateUtc("2026-01-16")!,
      billingCycle: "MONTHLY",
    });
    expect(toIsoDateUtc(reminder)).toBe("2026-03-15");
  });
});

describe("yearlyOccurrenceInYear", () => {
  it("artık olmayan yılda 29 Şubat'ı 28 Şubat yapar", () => {
    expect(
      toIsoDateUtc(
        yearlyOccurrenceInYear(parseIsoDateUtc("2024-02-29")!, 2026),
      ),
    ).toBe("2026-02-28");
  });
});

describe("collectDueReminders", () => {
  const now = new Date("2026-12-22T10:00:00.000Z");

  it("yarın yenilenecek abonelik için 1 gün önce bildirim üretir", () => {
    const due = collectDueReminders({
      subscriptions: [sub({ id: "sub_1" })],
      reminderDaysBefore: 1,
      notifyRenewals: true,
      now,
    });
    expect(due).toHaveLength(1);
    expect(due[0]?.title).toBe("Netflix 229,99 ₺ yarın yenilenecek");
    expect(due[0]?.type).toBe("renewal");
  });

  it("dönüş tarihi gelince duran aboneliği kendiliğinden başlatmadan hatırlatır", () => {
    const due = collectDueReminders({
      subscriptions: [
        sub({
          id: "paused",
          status: "PAUSED",
          resumeDate: parseIsoDateUtc("2026-12-22")!,
        }),
      ],
      reminderDaysBefore: 1,
      notifyRenewals: true,
      now,
    });
    expect(due).toHaveLength(1);
    expect(due[0]?.type).toBe("resume");
    expect(due[0]?.title).toContain("dönüş tarihi");
  });

  it("bildirimleri kapatan kullanıcıya kayıt üretmez", () => {
    const due = collectDueReminders({
      subscriptions: [sub({ id: "sub_1" })],
      reminderDaysBefore: 1,
      notifyRenewals: false,
      now,
    });
    expect(due).toHaveLength(0);
  });

  it("deneme bitişinden 3 gün ve 1 gün önce hatırlatır", () => {
    const trial = sub({
      id: "sub_trial",
      status: "TRIAL",
      trialEndsAt: parseIsoDateUtc("2026-12-25")!,
      nextRenewalDate: parseIsoDateUtc("2026-12-25")!,
    });
    const threeDays = collectDueReminders({
      subscriptions: [trial],
      reminderDaysBefore: 7,
      notifyRenewals: true,
      now,
    });
    expect(threeDays.some((item) => item.type === "trial_3")).toBe(true);

    const oneDay = collectDueReminders({
      subscriptions: [
        sub({
          id: "sub_trial",
          status: "TRIAL",
          trialEndsAt: parseIsoDateUtc("2026-12-23")!,
          nextRenewalDate: parseIsoDateUtc("2026-12-30")!,
        }),
      ],
      reminderDaysBefore: 7,
      notifyRenewals: true,
      now,
    });
    expect(oneDay.some((item) => item.type === "trial_1")).toBe(true);
    expect(
      oneDay.find((item) => item.type === "trial_1")?.title,
    ).toBe("Bekçi kedi: Yarın para çekecekler");
  });

  it("29 Şubat yıllık abonelik için 28 Şubat'ta hatırlatma üretir", () => {
    const due = collectDueReminders({
      subscriptions: [
        sub({
          id: "sub_leap",
          billingCycle: "YEARLY",
          startDate: parseIsoDateUtc("2024-02-29")!,
          nextRenewalDate: parseIsoDateUtc("2026-02-28")!,
        }),
      ],
      reminderDaysBefore: 1,
      notifyRenewals: true,
      now: new Date("2026-02-28T10:00:00.000Z"),
    });
    expect(due).toHaveLength(1);
    expect(toIsoDateUtc(due[0]!.scheduledFor)).toBe("2026-02-28");
  });
});

describe("expiredStatus", () => {
  const day = (iso: string) => parseIsoDateUtc(iso)!;
  const today = new Date("2026-12-23T09:00:00.000Z");

  it("süresi dolan denemeyi aktife çevirir, yenilenmiyorsa bitirir", () => {
    const trial = {
      status: "TRIAL" as const,
      trialEndsAt: day("2026-12-20"),
      nextRenewalDate: day("2026-12-20"),
    };
    expect(expiredStatus({ ...trial, autoRenew: true }, today)).toBe("ACTIVE");
    expect(expiredStatus({ ...trial, autoRenew: false }, today)).toBe(
      "CANCELLED",
    );
  });

  it("bugün biten denemeye ve yenilenen aboneliğe dokunmaz", () => {
    expect(
      expiredStatus(
        {
          status: "TRIAL",
          trialEndsAt: day("2026-12-23"),
          nextRenewalDate: day("2026-12-23"),
          autoRenew: true,
        },
        today,
      ),
    ).toBeNull();
    expect(
      expiredStatus(
        {
          status: "ACTIVE",
          trialEndsAt: null,
          nextRenewalDate: day("2026-12-20"),
          autoRenew: true,
        },
        today,
      ),
    ).toBeNull();
  });

  it("otomatik yenilemesi kapalı ve tarihi geçen aboneliği bitirir", () => {
    expect(
      expiredStatus(
        {
          status: "ACTIVE",
          trialEndsAt: null,
          nextRenewalDate: day("2026-12-20"),
          autoRenew: false,
        },
        today,
      ),
    ).toBe("CANCELLED");
  });
});
