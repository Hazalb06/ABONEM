import { cn } from "cn";

import { formatMoney } from "@/lib/format";

type MoneyTextProps = {
  amountMinor: number;
  currency?: string;
  className?: string;
};

export function MoneyText({
  amountMinor,
  currency = "TRY",
  className,
}: MoneyTextProps) {
  return (
    <span className={cn("tabular-nums", className)}>
      {formatMoney(amountMinor, currency)}
    </span>
  );
}
