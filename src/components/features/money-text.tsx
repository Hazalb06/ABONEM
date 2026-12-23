import { cn } from "cn";

import { CurrencyBadge } from "@/components/features/currency-badge";
import { formatFxMoney, formatMoney } from "@/lib/format";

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
  const showFx = currency !== "TRY";
  const label =
    tryMinor === undefined
      ? formatMoney(amountMinor, currency)
      : formatFxMoney(amountMinor, currency, tryMinor);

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
