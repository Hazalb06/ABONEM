"use client";

import { ErrorState } from "@/components/features/error-state";

export default function CalendarError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorState
      message="Takvim yüklenemedi. Lütfen tekrar dene."
      onRetry={reset}
    />
  );
}
