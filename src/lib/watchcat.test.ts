import { describe, expect, it } from "vitest";

import {
  shouldAskMonthlyUsage,
  wastedMinorForAnswer,
} from "@/lib/watchcat";

describe("bekçi kedi aylık soru", () => {
  it("zorunlu ödeme ve dondurulmuş abonelik için sorulmaz", () => {
    expect(
      shouldAskMonthlyUsage({ status: "ACTIVE", isMandatory: true }),
    ).toBe(false);
    expect(
      shouldAskMonthlyUsage({ status: "PAUSED", isMandatory: false }),
    ).toBe(false);
    expect(
      shouldAskMonthlyUsage({ status: "CANCELLED", isMandatory: false }),
    ).toBe(false);
  });

  it("aktif ve deneme aboneliğinde sorulur", () => {
    expect(
      shouldAskMonthlyUsage({ status: "ACTIVE", isMandatory: false }),
    ).toBe(true);
    expect(
      shouldAskMonthlyUsage({ status: "TRIAL", isMandatory: false }),
    ).toBe(true);
  });

  it("hayır cevabında boşa giden parayı verir", () => {
    expect(wastedMinorForAnswer({ opened: false, monthlyCostMinor: 5999 })).toBe(
      5999,
    );
    expect(wastedMinorForAnswer({ opened: true, monthlyCostMinor: 5999 })).toBe(
      0,
    );
  });
});
