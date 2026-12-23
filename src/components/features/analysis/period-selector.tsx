"use client";

import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import type { AnalysisPeriod } from "@/lib/history";
import { cn } from "@/lib/utils";
import { useT } from "@/components/i18n-provider";

const PERIODS: { value: AnalysisPeriod; label: string }[] = [
  { value: "bu-ay", label: "Bu ay" },
  { value: "son-3-ay", label: "Son 3 ay" },
  { value: "bu-yil", label: "Bu yıl" },
];

export function PeriodSelector({ period }: { period: AnalysisPeriod }) {
  const t = useT();
  return (
    <div
      className="flex flex-wrap gap-2"
      role="group"
      aria-label={t("Dönem seçici")}
    >
      {PERIODS.map((item) => {
        const active = item.value === period;
        return (
          <Link
            key={item.value}
            href={
              item.value === "bu-ay" ? "/analiz" : `/analiz?donem=${item.value}`
            }
            aria-current={active ? "page" : undefined}
            className={cn(
              buttonVariants({ variant: active ? "default" : "outline" }),
            )}
          >
            {t(item.label)}
          </Link>
        );
      })}
    </div>
  );
}
