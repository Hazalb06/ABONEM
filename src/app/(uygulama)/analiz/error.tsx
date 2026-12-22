"use client";

import { ErrorState } from "@/components/features/error-state";

export default function AnalysisError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorState
      message="Analiz yüklenemedi. Lütfen tekrar dene."
      onRetry={reset}
    />
  );
}
