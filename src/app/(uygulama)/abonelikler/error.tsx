"use client";

import { ErrorState } from "@/components/features/error-state";

export default function SubscriptionsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorState
      message="Abonelikler yüklenemedi. Lütfen tekrar dene."
      onRetry={reset}
    />
  );
}
