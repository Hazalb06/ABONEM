"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useT } from "@/components/i18n-provider";

export function AnalysisSkeleton() {
  const t = useT();
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-live="polite">
      <span className="sr-only">{t("Analiz yükleniyor")}</span>
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-11 w-64" />
      <Skeleton className="h-10 w-48" />
      <Skeleton className="h-72 w-full" />
      <Skeleton className="h-72 w-full" />
      <Skeleton className="h-72 w-full" />
    </div>
  );
}
