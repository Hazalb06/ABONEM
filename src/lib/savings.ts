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

function namesRelated(left: string, right: string): boolean {
  const a = left.trim().toLocaleLowerCase("tr");
  const b = right.trim().toLocaleLowerCase("tr");
  if (!a || !b) {
    return false;
  }
  return a === b || a.includes(b) || b.includes(a);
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
  const related = plans.filter((plan) => namesRelated(plan.name, planName));
  if (related.length === 1) {
    return related[0] ?? null;
  }
  if (related.length > 1) {
    return (
      related
        .slice()
        .sort((left, right) => left.priceMinor - right.priceMinor)[0] ?? null
    );
  }
  if (plans.length === 1) {
    return plans[0] ?? null;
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
