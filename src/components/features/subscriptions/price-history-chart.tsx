"use client";

import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatMoney } from "@/lib/format";
import { useBaseCurrency } from "@/components/base-currency-provider";
import { useT } from "@/components/i18n-provider";

export type PriceHistoryPoint = {
  label: string;
  amountMinor: number;
};

export function PriceHistoryChart({
  points,
}: {
  points: PriceHistoryPoint[];
}) {
  const t = useT();
  const { currency } = useBaseCurrency();
  const [clickTooltip, setClickTooltip] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(hover: none)");
    const sync = () => setClickTooltip(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  if (points.length < 2) {
    return null;
  }

  return (
    <div className="h-40 w-full min-w-0">
      <LineChart
        responsive
        data={points}
        className="h-full w-full"
        margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
      >
        <CartesianGrid stroke="var(--border)" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
          stroke="var(--border)"
        />
        <YAxis
          tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
          stroke="var(--border)"
          width="auto"
          tickFormatter={(value: number) =>
            Number.isInteger(value)
              ? formatMoney(value, currency, t.locale)
              : ""
          }
        />
        <Tooltip
          trigger={clickTooltip ? "click" : "hover"}
          formatter={(value) =>
            typeof value === "number"
              ? formatMoney(value, currency, t.locale)
              : ""
          }
        />
        <Line
          type="monotone"
          dataKey="amountMinor"
          name={t("Tutar")}
          stroke="var(--chart-1)"
          strokeWidth={2}
          dot={{ r: 3 }}
        />
      </LineChart>
    </div>
  );
}
