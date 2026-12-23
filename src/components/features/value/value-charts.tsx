"use client";

import dynamic from "next/dynamic";

import { ChartSkeleton } from "@/components/features/analysis/chart-skeleton";
import type { SubscriptionValue } from "@/lib/value";

const ValueMatrixChart = dynamic(
  () =>
    import("@/components/features/value/value-matrix-chart").then(
      (mod) => mod.ValueMatrixChart,
    ),
  { ssr: false, loading: () => <ChartSkeleton /> },
);

export function MatrixChart({
  items,
  highCostMinor,
}: {
  items: SubscriptionValue[];
  highCostMinor: number;
}) {
  return <ValueMatrixChart items={items} highCostMinor={highCostMinor} />;
}
