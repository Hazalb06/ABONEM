import { describe, expect, it } from "vitest";

import {
  addBillingCycle,
  advanceRenewalToFuture,
  computeNextRenewalDate,
  parseIsoDateUtc,
  toIsoDateUtc,
} from "@/lib/calc";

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
        advanceRenewalToFuture(past!, "MONTHLY", new Date("2026-03-15T12:00:00.000Z")),
      ),
    ).toBe("2026-04-10");
  });
});

describe("parseIsoDateUtc", () => {
  it("geçersiz takvim gününü reddeder", () => {
    expect(parseIsoDateUtc("2026-02-31")).toBeNull();
  });
});
