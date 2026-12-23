"use client";

import { ErrorState } from "@/components/features/error-state";

export default function PanelError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorState
      message="Ana sayfa yüklenemedi. Lütfen tekrar dene."
      onRetry={reset}
    />
  );
}
