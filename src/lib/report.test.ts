import { describe, expect, it } from "vitest";

import { parseIsoDateUtc, type FxRates } from "@/lib/calc";
import type { HistorySubscription } from "@/lib/history";
import {
  buildMonthlyReportNumbers,
  buildYearSummary,
  isReportInsightHash,
  isSuggestionInsightHash,
  reportInsightHash,
  reportPayloadHasPersonalData,
  reportSuggestionsFromValue,
  buildReportModelPayload,
} from "@/lib/report";
import { buildValueReport, type ValueInput } from "@/lib/value";

const rates: FxRates = { base: "TRY" };
const now = new Date("2026-12-22T12:00:00.000Z");

function historySub(
  overrides: Partial<HistorySubscription> &
    Pick<HistorySubscription, "id" | "priceMinor" | "billingCycle" | "startDate">,
): HistorySubscription {
  return {
    currency: "TRY",
    status: "ACTIVE",
    endedAt: null,
    categorySlug: "video",
    categoryName: "Video",
    ...overrides,
  };
}

function valueInput(
  overrides: Partial<ValueInput> & Pick<ValueInput, "id" | "name">,
): ValueInput {
  return {
    serviceSlug: "netflix",
    categorySlug: "video",
    planName: "Standart",
    priceMinor: 22999,
    currency: "TRY",
    billingCycle: "MONTHLY",
    status: "ACTIVE",
    autoRenew: true,
    usageCount: 10,
    frequency: "WEEKLY_FEW",
    importance: 3,
    lastUsedAt: parseIsoDateUtc("2026-12-20"),
    checkInCount30: 10,
    plans: [],
    alreadyShared: false,
    ...overrides,
  };
}

describe("aylık rapor", () => {
  it("yıllık ödemeyi aylık karşılığıyla sayar", () => {
    const numbers = buildMonthlyReportNumbers({
      monthKey: "2026-12",
      historySubs: [
        historySub({
          id: "yillik",
          priceMinor: 120000,
          billingCycle: "YEARLY",
          startDate: parseIsoDateUtc("2026-01-10")!,
        }),
      ],
      priceHistory: [],
      valueInputs: [
        valueInput({
          id: "yillik",
          name: "Yıllık servis",
          priceMinor: 120000,
          billingCycle: "YEARLY",
        }),
      ],
      rates,
      now,
    });

    expect(numbers.total.totalMinor).toBe(10000);
    expect(numbers.comparison?.thisMonthMinor).toBe(10000);
  });

  it("veri olmayan ay için veri yok der", () => {
    const numbers = buildMonthlyReportNumbers({
      monthKey: "2025-01",
      historySubs: [
        historySub({
          id: "netflix",
          priceMinor: 22999,
          billingCycle: "MONTHLY",
          startDate: parseIsoDateUtc("2026-06-01")!,
        }),
      ],
      priceHistory: [],
      valueInputs: [],
      rates,
      now,
    });

    expect(numbers.hasData).toBe(false);
  });

  it("kullanım bilgisi yoksa bırak önerisi vermez", () => {
    const report = buildValueReport(
      [
        valueInput({
          id: "bos",
          name: "Kullanılmayan",
          usageCount: 0,
          frequency: null,
          lastUsedAt: null,
          checkInCount30: 0,
        }),
      ],
      rates,
      now,
    );
    const suggestions = reportSuggestionsFromValue(report);
    expect(suggestions.some((item) => item.id.startsWith("cancel:"))).toBe(
      false,
    );
    expect(report.items[0]?.decision).not.toBe("CANCEL");
  });

  it("rapor önbelleği Faz 15 hash'iyle karışmaz", () => {
    const hash = reportInsightHash("month", "2026-12", "abc");
    expect(isReportInsightHash(hash)).toBe(true);
    expect(isSuggestionInsightHash(hash)).toBe(false);
    expect(isSuggestionInsightHash("a".repeat(64))).toBe(true);
  });

  it("modele kişisel alan koymaz", () => {
    const numbers = buildMonthlyReportNumbers({
      monthKey: "2026-12",
      historySubs: [
        historySub({
          id: "netflix",
          priceMinor: 22999,
          billingCycle: "MONTHLY",
          startDate: parseIsoDateUtc("2026-01-10")!,
        }),
      ],
      priceHistory: [],
      valueInputs: [valueInput({ id: "netflix", name: "Özel adım" })],
      rates,
      now,
    });
    const payload = buildReportModelPayload({
      locale: "tr",
      currency: "TRY",
      monthKey: "2026-12",
      numbers,
      catalogNames: { netflix: null },
      plans: { netflix: "Standart" },
    });
    expect(payload.subscriptions[0]?.service).toBe("custom");
    expect(reportPayloadHasPersonalData(payload)).toBe(false);
  });
});

describe("yılın aboneliği", () => {
  it("toplam harcama ve en çok kullanılanı verir", () => {
    const summary = buildYearSummary({
      year: 2026,
      historySubs: [
        historySub({
          id: "spotify",
          priceMinor: 5999,
          billingCycle: "MONTHLY",
          startDate: parseIsoDateUtc("2026-01-05")!,
          categorySlug: "muzik",
        }),
      ],
      priceHistory: [],
      usageById: {
        spotify: { name: "Spotify", usageCount: 40 },
      },
      rates,
      now,
    });

    expect(summary.hasData).toBe(true);
    expect(summary.total.totalMinor).toBeGreaterThan(0);
    expect(summary.mostUsed?.name).toBe("Spotify");
    expect(summary.mostUsed?.usageCount).toBe(40);
  });
});
