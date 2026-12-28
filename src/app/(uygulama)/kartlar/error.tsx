"use client";

import { ErrorState } from "@/components/features/error-state";
import { useT } from "@/components/i18n-provider";

export default function CardsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useT();
  return (
    <ErrorState
      message={t("Kartlar yüklenemedi. Lütfen tekrar dene.")}
      onRetry={reset}
    />
  );
}
