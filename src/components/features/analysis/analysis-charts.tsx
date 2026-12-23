"use client";

import dynamic from "next/dynamic";

import { ChartSkeleton } from "@/components/features/analysis/chart-skeleton";
import type { CategorySpendRow, MonthSpend } from "@/lib/history";

const CategoryDonutChart = dynamic(
  () =>
    import("@/components/features/analysis/category-donut-chart").then(
      (mod) => mod.CategoryDonutChart,
    ),
  { ssr: false, loading: () => <ChartSkeleton /> },
);

const SpendBarChart = dynamic(
  () =>
    import("@/components/features/analysis/spend-bar-chart").then(
      (mod) => mod.SpendBarChart,
    ),
  { ssr: false, loading: () => <ChartSkeleton /> },
);

export function CategoryChart({ rows }: { rows: CategorySpendRow[] }) {
  return <CategoryDonutChart rows={rows} />;
}

export function HistoryChart({ series }: { series: MonthSpend[] }) {
  return <SpendBarChart series={series} fill="var(--chart-1)" />;
}

export function ProjectionChart({ series }: { series: MonthSpend[] }) {
  return <SpendBarChart series={series} fill="var(--chart-4)" />;
}
