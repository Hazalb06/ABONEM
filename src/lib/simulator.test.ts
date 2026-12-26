import { describe, expect, it } from "vitest";

import { monthlyTotal, type FxRates } from "@/lib/calc";
import {
  changeSimulatorPlan,
  simulatorTotals,
  toggleSimulatorItem,
  type SimulatorItem,
} from "@/lib/simulator";

const rates: FxRates = { base: "TRY" };

const items: SimulatorItem[] = [
  {
    id: "netflix",
    name: "Netflix",
    enabled: true,
    priceMinor: 22999,
    fullPriceMinor: 22999,
    currency: "TRY",
    billingCycle: "MONTHLY",
    planName: "Standart",
    status: "ACTIVE",
    plans: [
      {
        name: "Standart",
        priceMinor: 22999,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
      {
        name: "Temel",
        priceMinor: 14999,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
    ],
  },
  {
    id: "spotify",
    name: "Spotify",
    enabled: true,
    priceMinor: 5999,
    fullPriceMinor: 5999,
    currency: "TRY",
    billingCycle: "MONTHLY",
    planName: "Bireysel",
    status: "ACTIVE",
    plans: [],
  },
];

describe("senaryo simülatörü", () => {
  it("bir aboneliği kapatınca toplam doğru azalır", () => {
    const before = simulatorTotals(items, rates);
    const after = simulatorTotals(
      toggleSimulatorItem(items, "spotify", false),
      rates,
    );
    const expected = monthlyTotal(
      [
        {
          priceMinor: 22999,
          currency: "TRY",
          billingCycle: "MONTHLY",
        },
      ],
      rates,
    );

    expect(before.monthly.totalMinor).toBe(28998);
    expect(after.monthly.totalMinor).toBe(expected.totalMinor);
    expect(after.monthly.totalMinor).toBe(22999);
  });

  it("plan değişince yeni tutarı kullanır", () => {
    const next = simulatorTotals(
      changeSimulatorPlan(items, "netflix", "Temel"),
      rates,
    );
    expect(next.monthly.totalMinor).toBe(20998);
  });
});
