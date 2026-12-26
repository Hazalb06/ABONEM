"use client";

import { cn } from "cn";

import { useBaseCurrency } from "@/components/base-currency-provider";
import { CurrencyBadge } from "@/components/features/currency-badge";
import { formatFxMoney, formatMoney } from "@/lib/format";
import { useT } from "@/components/i18n-provider";

type MoneyTextProps = {
  amountMinor: number;
  /** Yazılmazsa kullanıcının para birimidir. */
  currency?: string;
  baseMinor?: number | null;
  className?: string;
};

export function MoneyText({
  amountMinor,
  currency,
  baseMinor = null,
  className,
}: MoneyTextProps) {
  const t = useT();
  const base = useBaseCurrency().currency;
  const code = currency ?? base;
  // "CHF 20,00" gibi kodu zaten yazan tutarda rozet tekrar olur.
  const showBadge =
    code !== base && !formatMoney(amountMinor, code, t.locale).includes(code);

  return (
    <span
      className={cn(
        "inline-flex flex-wrap items-center gap-1 tabular-nums",
        className,
      )}
    >
      {showBadge ? <CurrencyBadge currency={code} /> : null}
      <span>{formatFxMoney(amountMinor, code, baseMinor, t.locale, base)}</span>
    </span>
  );
}
