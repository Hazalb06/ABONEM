"use client";

import type { TooltipContentProps } from "recharts";

import { formatMoney } from "@/lib/format";
import { useBaseCurrency } from "@/components/base-currency-provider";
import { useT } from "@/components/i18n-provider";

export function MoneyTooltip({ active, payload, label }: TooltipContentProps) {
  const t = useT();
  const { currency } = useBaseCurrency();
  const entry = payload?.[0];
  if (!active || !entry) {
    return null;
  }

  const raw =
    typeof entry.value === "number" ? entry.value : Number(entry.value);
  if (!Number.isInteger(raw)) {
    return null;
  }

  const data = entry.payload as { name?: string; label?: string } | undefined;
  const title =
    data?.name ??
    data?.label ??
    (typeof entry.name === "string" ? entry.name : undefined) ??
    (label !== undefined ? String(label) : "");

  return (
    <div className="border-border bg-popover text-popover-foreground rounded-lg border px-3 py-2 text-sm shadow-md">
      {title ? <p className="font-medium">{title}</p> : null}
      <p className="tabular-nums">{formatMoney(raw, currency, t.locale)}</p>
    </div>
  );
}
