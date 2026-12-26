"use client";

import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";

import { MoneyTooltip } from "@/components/features/analysis/money-tooltip";
import { formatMoney } from "@/lib/format";
import type { MonthSpend } from "@/lib/history";
import { monthYear } from "@/lib/i18n/translate";
import { useBaseCurrency } from "@/components/base-currency-provider";
import { useT } from "@/components/i18n-provider";

export function SpendBarChart({
  series,
  fill,
}: {
  series: MonthSpend[];
  fill: string;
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

  const data = series.map((item) => {
    const label =
      t.locale === "tr"
        ? item.label
        : monthYear(t.locale, item.year, item.month - 1, "short");
    return { ...item, label, name: label, value: item.totalMinor };
  });

  return (
    <div className="h-64 w-full min-w-0">
      <BarChart
        responsive
        data={data}
        className="h-full w-full"
        margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
      >
        <CartesianGrid stroke="var(--border)" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
          stroke="var(--border)"
          interval={0}
          angle={-35}
          textAnchor="end"
          height={48}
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
          content={MoneyTooltip}
          trigger={clickTooltip ? "click" : "hover"}
        />
        <Bar
          dataKey="value"
          name={t("Tutar")}
          fill={fill}
          radius={[6, 6, 0, 0]}
        />
      </BarChart>
    </div>
  );
}
