"use client";

import { TriangleAlertIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useT } from "@/components/i18n-provider";

type ErrorStateProps = {
  title?: string;
  message: string;
  onRetry?: () => void;
};

export function ErrorState({ title, message, onRetry }: ErrorStateProps) {
  const t = useT();
  return (
    <div
      role="alert"
      className="border-danger/30 bg-card flex flex-col items-start gap-3 rounded-xl border px-6 py-6"
    >
      <div className="text-danger flex items-center gap-2">
        <TriangleAlertIcon className="size-5" aria-hidden="true" />
        <h2 className="text-lg font-semibold">
          {title ?? t("Bir sorun oluştu")}
        </h2>
      </div>
      <p className="text-muted-foreground text-sm text-pretty">{message}</p>
      {onRetry ? (
        <Button type="button" variant="outline" onClick={onRetry}>
          {t("Tekrar dene")}
        </Button>
      ) : null}
    </div>
  );
}
