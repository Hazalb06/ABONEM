"use client";

import { useEffect, useState } from "react";
import {
  CartesianGrid,
  ReferenceArea,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";

import { formatMoney } from "@/lib/format";
import type { MatrixRegion, SubscriptionValue } from "@/lib/value";
import { useBaseCurrency } from "@/components/base-currency-provider";
import { useT } from "@/components/i18n-provider";

type MatrixPoint = {
  id: string;
  name: string;
  x: number;
  y: number;
  region: MatrixRegion;
};

function MatrixTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: MatrixPoint }>;
}) {
  const t = useT();
  const { currency } = useBaseCurrency();
  const point = payload?.[0]?.payload;
  if (!active || !point) {
    return null;
  }

  return (
    <div className="bg-card ring-foreground/10 rounded-lg px-3 py-2 text-sm ring-1">
      <p className="font-medium">{point.name}</p>
      <p>
        {t("Aylık maliyet")}: {formatMoney(point.x, currency, t.locale)}
      </p>
      <p>
        {t("Aylık kullanım")}: {point.y}
      </p>
    </div>
  );
}

export function ValueMatrixChart({
  items,
  highCostMinor,
}: {
  items: SubscriptionValue[];
  highCostMinor: number;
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

  const data: MatrixPoint[] = items.flatMap((item) =>
    item.monthlyMinor === null
      ? []
      : [
          {
            id: item.id,
            name: item.name,
            x: item.monthlyMinor,
            y: item.usageCount,
            region: item.region,
          },
        ],
  );

  const maxCost = Math.max(highCostMinor * 2, ...data.map((item) => item.x), 1);
  const maxUsage = Math.max(8, ...data.map((item) => item.y), 1);

  return (
    <div className="h-72 w-full min-w-0">
      <ScatterChart
        responsive
        className="h-full w-full"
        margin={{ top: 8, right: 8, left: 0, bottom: 8 }}
      >
        <CartesianGrid stroke="var(--border)" />
        <XAxis
          type="number"
          dataKey="x"
          name={t("Aylık maliyet")}
          domain={[0, maxCost]}
          tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
          stroke="var(--border)"
          tickCount={4}
          minTickGap={28}
          tickFormatter={(value: number) =>
            formatMoney(value, currency, t.locale)
          }
        />
        <YAxis
          type="number"
          dataKey="y"
          name={t("Aylık kullanım")}
          domain={[0, maxUsage]}
          tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
          stroke="var(--border)"
          width={32}
        />
        <ZAxis range={[80, 80]} />
        <ReferenceArea
          x1={0}
          x2={highCostMinor}
          y1={4}
          y2={maxUsage}
          fill="var(--success)"
          fillOpacity={0.12}
        />
        <ReferenceArea
          x1={highCostMinor}
          x2={maxCost}
          y1={4}
          y2={maxUsage}
          fill="var(--chart-2)"
          fillOpacity={0.16}
        />
        <ReferenceArea
          x1={0}
          x2={highCostMinor}
          y1={0}
          y2={4}
          fill="var(--warning)"
          fillOpacity={0.12}
        />
        <ReferenceArea
          x1={highCostMinor}
          x2={maxCost}
          y1={0}
          y2={4}
          fill="var(--danger)"
          fillOpacity={0.12}
        />
        <Tooltip
          content={<MatrixTooltip />}
          trigger={clickTooltip ? "click" : "hover"}
        />
        <Scatter data={data} fill="var(--primary)" />
      </ScatterChart>
    </div>
  );
}
