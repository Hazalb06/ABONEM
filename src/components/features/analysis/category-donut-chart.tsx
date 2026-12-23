"use client";

import { useEffect, useState } from "react";
import { Legend, Pie, PieChart, Tooltip } from "recharts";

import { MoneyTooltip } from "@/components/features/analysis/money-tooltip";
import {
  CATEGORY_CHART_FILL,
  categorySlugOf,
} from "@/lib/category-chart";
import type { CategorySpendRow } from "@/lib/history";

export function CategoryDonutChart({ rows }: { rows: CategorySpendRow[] }) {
  const [clickTooltip, setClickTooltip] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(hover: none)");
    const sync = () => setClickTooltip(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  const data = rows.map((row) => ({
    ...row,
    value: row.amountMinor,
    fill: CATEGORY_CHART_FILL[categorySlugOf(row.slug)],
  }));

  return (
    <div className="h-64 w-full min-w-0">
      <PieChart responsive className="h-full w-full">
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius="58%"
          outerRadius="82%"
          paddingAngle={data.length > 1 ? 2 : 0}
          stroke="var(--card)"
        />
        <Tooltip
          content={MoneyTooltip}
          trigger={clickTooltip ? "click" : "hover"}
        />
        <Legend />
      </PieChart>
    </div>
  );
}
