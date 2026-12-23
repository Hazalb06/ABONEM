"use client";

import { cn } from "cn";

import { CurrencyBadge } from "@/components/features/currency-badge";
import { formatFxMoney, formatMoney } from "@/lib/format";
import { useT } from "@/components/i18n-provider";

type MoneyTextProps = {
  amountMinor: number;
  currency?: string;
  tryMinor?: number | null;
  className?: string;
};

export function MoneyText({
  amountMinor,
  currency = "TRY",
  tryMinor,
  className,
}: MoneyTextProps) {
  const t = useT();
  const showFx = currency !== "TRY";
  const label =
    tryMinor === undefined
      ? formatMoney(amountMinor, currency, t.locale)
      : formatFxMoney(amountMinor, currency, tryMinor, t.locale);

  return (
    <span
      className={cn(
        "inline-flex flex-wrap items-center gap-1 tabular-nums",
        className,
      )}
    >
      {showFx ? <CurrencyBadge currency={currency} /> : null}
      <span>{label}</span>
    </span>
  );
}
