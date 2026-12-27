"use client";

import { ErrorState } from "@/components/features/error-state";
import { useT } from "@/components/i18n-provider";

export default function AppError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useT();
  return (
    <main id="icerik" className="mx-auto w-full max-w-6xl px-4 py-16">
      <ErrorState
        message={t("Bir sorun oluştu, lütfen tekrar dene.")}
        onRetry={reset}
      />
    </main>
  );
}
