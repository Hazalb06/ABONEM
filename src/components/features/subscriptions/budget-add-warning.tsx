"use client";

import { AlertTriangleIcon } from "lucide-react";

import { MoneyText } from "@/components/features/money-text";
import { toBase, toMonthly, type CurrencyCode, type FxRates } from "@/lib/calc";
import { budgetOverageMinor, isBudgetActive } from "@/lib/dashboard";
import { parsePriceInput } from "@/lib/subscription";
import { useT } from "@/components/i18n-provider";

export function BudgetAddWarning({
  priceInput,
  currency,
  billingCycle,
  isTrial,
  currentMonthlyMinor,
  budgetMinor,
  rates,
}: {
  priceInput: string;
  currency: CurrencyCode;
  billingCycle: "WEEKLY" | "MONTHLY" | "QUARTERLY" | "YEARLY";
  isTrial: boolean;
  currentMonthlyMinor: number;
  budgetMinor: number | null;
  rates: FxRates;
}) {
  const t = useT();
  if (!isBudgetActive(budgetMinor) || isTrial) {
    return null;
  }

  const priceMinor = parsePriceInput(priceInput);
  if (priceMinor === null) {
    return null;
  }

  const added = toBase(toMonthly(priceMinor, billingCycle), currency, rates);
  if (added === null) {
    return null;
  }

  const overage = budgetOverageMinor(
    currentMonthlyMinor + added,
    budgetMinor,
  );
  if (overage <= 0) {
    return null;
  }

  return (
    <p
      role="status"
      className="text-warning flex items-start gap-2 text-sm text-pretty"
    >
      <AlertTriangleIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>
        {t("Bu abonelikle bütçeni")} <MoneyText amountMinor={overage} />{" "}
        {t("aşacaksın.")}
      </span>
    </p>
  );
}
