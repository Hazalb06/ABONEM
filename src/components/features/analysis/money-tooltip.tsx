"use client";

import type { TooltipContentProps } from "recharts";

import { formatMoney } from "@/lib/format";

export function MoneyTooltip({
  active,
  payload,
  label,
}: TooltipContentProps) {
  const entry = payload?.[0];
  if (!active || !entry) {
    return null;
  }

  const raw =
    typeof entry.value === "number" ? entry.value : Number(entry.value);
  if (!Number.isInteger(raw)) {
    return null;
  }

  const data = entry.payload as
    | { name?: string; label?: string }
    | undefined;
  const title =
    data?.name ??
    data?.label ??
    (typeof entry.name === "string" ? entry.name : undefined) ??
    (label !== undefined ? String(label) : "");

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-md">
      {title ? <p className="font-medium">{title}</p> : null}
      <p className="tabular-nums">{formatMoney(raw, "TRY")}</p>
    </div>
  );
}
