"use client";

import dynamic from "next/dynamic";

import { ChartSkeleton } from "@/components/features/analysis/chart-skeleton";
import type { PriceHistoryPoint } from "@/components/features/subscriptions/price-history-chart";

const PriceHistoryChart = dynamic(
  () =>
    import("@/components/features/subscriptions/price-history-chart").then(
      (mod) => mod.PriceHistoryChart,
    ),
  { ssr: false, loading: () => <ChartSkeleton /> },
);

export function PriceHistoryChartLoader({
  points,
}: {
  points: PriceHistoryPoint[];
}) {
  return <PriceHistoryChart points={points} />;
}
