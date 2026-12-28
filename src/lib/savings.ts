import {
  toYearly,
  type BillingCycleValue,
  type CurrencyCode,
} from "@/lib/calc";

export type KnownPlanPrice = {
  name: string;
  priceMinor: number;
  currency: CurrencyCode | string;
  billingCycle: BillingCycleValue;
  checkedAt: string | null;
};

const PERIOD_TOKENS = new Set(["aylık", "yıllık"]);

/** Dönem ekleri dışında plan adı. Öğrenci, aile gibi ekler kalır. */
export function planBaseName(name: string): string {
  return name
    .trim()
    .toLocaleLowerCase("tr")
    .split(/[\s/_-]+/)
    .filter((token) => token.length > 0 && !PERIOD_TOKENS.has(token))
    .join(" ");
}

function knownPlans(
  plans: KnownPlanPrice[],
  currency: string,
  cycle: BillingCycleValue,
): KnownPlanPrice[] {
  return plans.filter(
    (plan) =>
      Boolean(plan.checkedAt) &&
      plan.currency === currency &&
      plan.billingCycle === cycle &&
      Number.isInteger(plan.priceMinor) &&
      plan.priceMinor > 0,
  );
}

function pickRelated(
  plans: KnownPlanPrice[],
  planName: string,
): KnownPlanPrice | null {
  const base = planBaseName(planName);
  const related = plans.filter((plan) => planBaseName(plan.name) === base);
  if (related.length === 1) {
    return related[0] ?? null;
  }
  return null;
}

export type CycleSavings = {
  saveMinor: number;
  yearlyPlanName: string;
  yearlyPriceMinor: number;
  monthlyYearCostMinor: number;
  direction: "switch-yearly" | "already-yearly";
};

/** Yıllık/aylık tasarruf: yalnızca doğrulanmış katalog fiyatı. */
export function yearlyMonthlySavings(options: {
  planName: string;
  priceMinor: number;
  currency: string;
  billingCycle: BillingCycleValue;
  plans: KnownPlanPrice[];
}): CycleSavings | null {
  if (
    !Number.isInteger(options.priceMinor) ||
    options.priceMinor < 0 ||
    (options.billingCycle !== "MONTHLY" && options.billingCycle !== "YEARLY")
  ) {
    return null;
  }

  if (options.billingCycle === "MONTHLY") {
    const yearly = pickRelated(
      knownPlans(options.plans, options.currency, "YEARLY"),
      options.planName,
    );
    if (!yearly) {
      return null;
    }
    const monthlyYearCostMinor = toYearly(options.priceMinor, "MONTHLY");
    const saveMinor = monthlyYearCostMinor - yearly.priceMinor;
    if (saveMinor <= 0) {
      return null;
    }
    return {
      saveMinor,
      yearlyPlanName: yearly.name,
      yearlyPriceMinor: yearly.priceMinor,
      monthlyYearCostMinor,
      direction: "switch-yearly",
    };
  }

  const monthly = pickRelated(
    knownPlans(options.plans, options.currency, "MONTHLY"),
    options.planName,
  );
  if (!monthly) {
    return null;
  }
  const monthlyYearCostMinor = toYearly(monthly.priceMinor, "MONTHLY");
  const saveMinor = monthlyYearCostMinor - options.priceMinor;
  if (saveMinor <= 0) {
    return null;
  }
  return {
    saveMinor,
    yearlyPlanName: options.planName,
    yearlyPriceMinor: options.priceMinor,
    monthlyYearCostMinor,
    direction: "already-yearly",
  };
}

export function perPersonShareMinor(
  priceMinor: number,
  people: number,
): number | null {
  if (
    !Number.isInteger(priceMinor) ||
    priceMinor < 0 ||
    !Number.isInteger(people) ||
    people < 2
  ) {
    return null;
  }
  return Math.trunc(priceMinor / people);
}
