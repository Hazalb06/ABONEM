"use client";

import { ErrorState } from "@/components/features/error-state";
import { useT } from "@/components/i18n-provider";

export default function PremiumAdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useT();
  return (
    <ErrorState
      message={t("Premium yönetimi yüklenemedi. Lütfen tekrar dene.")}
      onRetry={reset}
    />
  );
}
