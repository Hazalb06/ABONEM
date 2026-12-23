"use client";

import { ErrorState } from "@/components/features/error-state";
import { useT } from "@/components/i18n-provider";

export default function CalendarError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useT();
  return (
    <ErrorState
      message={t("Takvim yüklenemedi. Lütfen tekrar dene.")}
      onRetry={reset}
    />
  );
}
