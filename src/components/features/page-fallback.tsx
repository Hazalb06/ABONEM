"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useT } from "@/components/i18n-provider";

export function PageFallback() {
  const t = useT();
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-live="polite">
      <span className="sr-only">{t("Sayfa yükleniyor")}</span>
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-40 w-full" />
    </div>
  );
}
