import {
  monthlyTotal,
  roundRatio,
  yearlyTotal,
  type BillingCycleValue,
  type CurrencyCode,
  type FxRates,
  type MoneyTotal,
} from "@/lib/calc";

export type SimulatorPlan = {
  name: string;
  priceMinor: number;
  currency: CurrencyCode;
  billingCycle: BillingCycleValue;
};

export type SimulatorItem = {
  id: string;
  name: string;
  enabled: boolean;
  priceMinor: number;
  fullPriceMinor: number;
  currency: CurrencyCode;
  billingCycle: BillingCycleValue;
  planName: string;
  status: "ACTIVE" | "TRIAL";
  plans: SimulatorPlan[];
};

export type SimulatorTotals = {
  monthly: MoneyTotal;
  yearly: MoneyTotal;
};

function countedItems(items: SimulatorItem[]) {
  return items
    .filter((item) => item.enabled && item.status === "ACTIVE")
    .map((item) => ({
      priceMinor: item.priceMinor,
      currency: item.currency,
      billingCycle: item.billingCycle,
    }));
}

export function simulatorTotals(
  items: SimulatorItem[],
  rates: FxRates,
): SimulatorTotals {
  const counted = countedItems(items);
  return {
    monthly: monthlyTotal(counted, rates),
    yearly: yearlyTotal(counted, rates),
  };
}

export function toggleSimulatorItem(
  items: SimulatorItem[],
  id: string,
  enabled: boolean,
): SimulatorItem[] {
  return items.map((item) => (item.id === id ? { ...item, enabled } : item));
}

export function changeSimulatorPlan(
  items: SimulatorItem[],
  id: string,
  planName: string,
): SimulatorItem[] {
  return items.map((item) => {
    if (item.id !== id) {
      return item;
    }
    const plan = item.plans.find((entry) => entry.name === planName);
    if (!plan) {
      return item;
    }
    const counted =
      item.fullPriceMinor === 0
        ? plan.priceMinor
        : roundRatio(
            BigInt(plan.priceMinor) * BigInt(item.priceMinor),
            BigInt(item.fullPriceMinor),
          );
    return {
      ...item,
      planName: plan.name,
      priceMinor: counted,
      fullPriceMinor: plan.priceMinor,
      currency: plan.currency,
      billingCycle: plan.billingCycle,
    };
  });
}
