import { describe, expect, it } from "vitest";

import {
  addBillingCycle,
  advanceRenewalToFuture,
  byCategory,
  computeNextRenewalDate,
  monthlyTotal,
  parseIsoDateUtc,
  renewalAnchorDay,
  toIsoDateUtc,
  toMonthly,
  toBase,
  toYearly,
  yearlyTotal,
  type FxRates,
} from "@/lib/calc";
import { PRICE_MINOR_MAX } from "@/lib/money";

const rates: FxRates = {
  USD: "34.52",
  EUR: "37.10",
};

const emptyRates: FxRates = {
  USD: null,
  EUR: null,
};

describe("addBillingCycle", () => {
  it("31 Ocak aylık yenilemeyi 28 Şubat yapar", () => {
    const start = parseIsoDateUtc("2026-01-31");
    expect(start).not.toBeNull();
    expect(toIsoDateUtc(addBillingCycle(start!, "MONTHLY"))).toBe("2026-02-28");
  });

  it("artık yılda 31 Ocak yenilemesini 29 Şubat yapar", () => {
    const start = parseIsoDateUtc("2024-01-31");
    expect(start).not.toBeNull();
    expect(toIsoDateUtc(addBillingCycle(start!, "MONTHLY"))).toBe("2024-02-29");
  });
});

describe("ay sonu yenilemeleri", () => {
  const day = (iso: string) => parseIsoDateUtc(iso)!;

  it("31'inde başlayan abonelik şubattan sonra 31'ine döner", () => {
    const start = day("2027-01-31");
    let next = start;
    const seen: string[] = [];
    for (const today of [
      "2027-02-01",
      "2027-03-01",
      "2027-04-01",
      "2027-05-01",
    ]) {
      next = advanceRenewalToFuture(
        next,
        "MONTHLY",
        new Date(`${today}T09:00:00.000Z`),
        renewalAnchorDay(start, next),
      );
      seen.push(toIsoDateUtc(next));
    }
    expect(seen).toEqual([
      "2027-02-28",
      "2027-03-31",
      "2027-04-30",
      "2027-05-31",
    ]);
  });

  it("birden çok ay atlanınca gün kaymaz", () => {
    expect(
      toIsoDateUtc(
        computeNextRenewalDate({
          startDate: day("2026-08-31"),
          cycle: "MONTHLY",
          now: new Date("2026-12-23T09:00:00.000Z"),
        }),
      ),
    ).toBe("2026-12-31");
  });

  it("29 Şubat yıllık yenileme artık yılda 29'una döner", () => {
    const next = addBillingCycle(day("2027-02-28"), "YEARLY", 29);
    expect(toIsoDateUtc(next)).toBe("2028-02-29");
  });

  it("kullanıcının seçtiği farklı günü korur", () => {
    expect(renewalAnchorDay(day("2026-01-31"), day("2026-02-15"))).toBe(15);
  });
});

describe("computeNextRenewalDate", () => {
  const now = new Date("2026-01-31T12:00:00.000Z");

  it("31 Ocak başlangıçlı aylık abonelikte sonraki tarihi 28 Şubat yapar", () => {
    const start = parseIsoDateUtc("2026-01-31");
    expect(start).not.toBeNull();
    expect(
      toIsoDateUtc(
        computeNextRenewalDate({
          startDate: start!,
          cycle: "MONTHLY",
          now,
        }),
      ),
    ).toBe("2026-02-28");
  });

  it("geçmiş yenilemeyi bir sonraki geleceğe ilerletir", () => {
    const past = parseIsoDateUtc("2026-01-10");
    expect(past).not.toBeNull();
    expect(
      toIsoDateUtc(
        advanceRenewalToFuture(
          past!,
          "MONTHLY",
          new Date("2026-03-15T12:00:00.000Z"),
        ),
      ),
    ).toBe("2026-04-10");
  });
});

describe("parseIsoDateUtc", () => {
  it("geçersiz takvim gününü reddeder", () => {
    expect(parseIsoDateUtc("2026-02-31")).toBeNull();
  });
});

describe("toYearly", () => {
  it("aylık tutarı 12 ile çarpar", () => {
    expect(toYearly(10000, "MONTHLY")).toBe(120000);
  });

  it("haftalık tutarı 52 ile çarpar", () => {
    expect(toYearly(1000, "WEEKLY")).toBe(52000);
  });

  it("üç aylık tutarı 4 ile çarpar", () => {
    expect(toYearly(30000, "QUARTERLY")).toBe(120000);
  });

  it("yıllık tutarı olduğu gibi bırakır", () => {
    expect(toYearly(120000, "YEARLY")).toBe(120000);
  });
});

describe("toMonthly", () => {
  it("aylık tutarı olduğu gibi bırakır", () => {
    expect(toMonthly(22999, "MONTHLY")).toBe(22999);
  });

  it("haftalık 9,99 tutarı aylığa çevirir", () => {
    expect(toMonthly(999, "WEEKLY")).toBe(4329);
  });

  it("3 aylık tutarı üçe böler", () => {
    expect(toMonthly(30000, "QUARTERLY")).toBe(10000);
  });

  it("yıllık tutarı on ikiye böler", () => {
    expect(toMonthly(120000, "YEARLY")).toBe(10000);
  });

  it("sıfır tutarı sıfır bırakır", () => {
    expect(toMonthly(0, "WEEKLY")).toBe(0);
    expect(toMonthly(0, "YEARLY")).toBe(0);
  });
});

describe("toBase", () => {
  it("TL tutarı değiştirmez", () => {
    expect(toBase(2000, "TRY", rates)).toBe(2000);
  });

  it("USD tutarı kura göre TL kuruşuna çevirir", () => {
    expect(toBase(2000, "USD", rates)).toBe(69040);
  });

  it("EUR tutarı kura göre TL kuruşuna çevirir", () => {
    expect(toBase(1000, "EUR", rates)).toBe(37100);
  });

  it("kur yoksa null döner", () => {
    expect(toBase(2000, "USD", emptyRates)).toBeNull();
    expect(toBase(2000, "EUR", emptyRates)).toBeNull();
  });

  it("çok büyük tutarda taşma yapmaz", () => {
    expect(toBase(PRICE_MINOR_MAX, "USD", { USD: "51.4670", EUR: null })).toBe(
      5_146_700_000,
    );
  });
});

describe("monthlyTotal", () => {
  it("karışık döngü ve para birimlerini aylık TL toplar", () => {
    const result = monthlyTotal(
      [
        { priceMinor: 22999, currency: "TRY", billingCycle: "MONTHLY" },
        { priceMinor: 2000, currency: "USD", billingCycle: "MONTHLY" },
        { priceMinor: 999, currency: "TRY", billingCycle: "WEEKLY" },
      ],
      rates,
    );

    expect(result).toEqual({
      totalMinor: 22999 + 69040 + 4329,
      missingRate: false,
    });
  });

  it("kur tablosu boşsa TL tutarları toplar ve eksik kur bildirir", () => {
    const result = monthlyTotal(
      [
        { priceMinor: 10000, currency: "TRY", billingCycle: "MONTHLY" },
        { priceMinor: 2000, currency: "USD", billingCycle: "MONTHLY" },
      ],
      emptyRates,
    );

    expect(result).toEqual({ totalMinor: 10000, missingRate: true });
  });
});

describe("yearlyTotal", () => {
  it("aylık tutarı yıllığa çevirip toplar", () => {
    const result = yearlyTotal(
      [{ priceMinor: 10000, currency: "TRY", billingCycle: "MONTHLY" }],
      rates,
    );
    expect(result.totalMinor).toBe(120000);
  });

  it("yıllık USD aboneliği TL yıllığa çevirir", () => {
    const result = yearlyTotal(
      [{ priceMinor: 2000, currency: "USD", billingCycle: "YEARLY" }],
      rates,
    );
    expect(result.totalMinor).toBe(69040);
  });
});

describe("byCategory", () => {
  it("kategori başına aylık TL toplamını hesaplar", () => {
    const result = byCategory(
      [
        {
          priceMinor: 22999,
          currency: "TRY",
          billingCycle: "MONTHLY",
          categorySlug: "video",
        },
        {
          priceMinor: 2000,
          currency: "USD",
          billingCycle: "MONTHLY",
          categorySlug: "yapay-zeka",
        },
        {
          priceMinor: 120000,
          currency: "TRY",
          billingCycle: "YEARLY",
          categorySlug: "video",
        },
      ],
      rates,
    );

    expect(result.missingRate).toBe(false);
    expect(result.totals.video).toBe(22999 + 10000);
    expect(result.totals["yapay-zeka"]).toBe(69040);
  });
});

describe("toBase: başka ana para birimi", () => {
  const rates = { USD: "50", EUR: "55", CHF: "60", base: "CHF" } as const;

  it("lirayı ve doları franga çevirir", () => {
    expect(toBase(60000, "TRY", rates)).toBe(1000);
    expect(toBase(1200, "USD", rates)).toBe(1000);
  });

  it("frangı değiştirmez, kur olmasa da", () => {
    expect(toBase(1590, "CHF", rates)).toBe(1590);
    expect(toBase(1590, "CHF", { base: "CHF" })).toBe(1590);
  });

  it("ana para biriminin kuru yoksa null döner", () => {
    expect(toBase(1000, "USD", { USD: "50", base: "CHF" })).toBeNull();
    expect(toBase(1000, "TRY", { base: "CHF" })).toBeNull();
  });
});
