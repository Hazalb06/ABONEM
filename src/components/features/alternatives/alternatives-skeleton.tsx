"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useT } from "@/components/i18n-provider";

export function AlternativesSkeleton() {
  const t = useT();
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-live="polite">
      <span className="sr-only">{t("Öneriler yükleniyor")}</span>
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-40 w-full" />
    </div>
  );
}
