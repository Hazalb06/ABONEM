"use client";

import { Badge } from "@/components/ui/badge";
import { STATUS_LABELS } from "@/lib/subscription";
import { useT } from "@/components/i18n-provider";

type Status = keyof typeof STATUS_LABELS;

export function SubscriptionStatusBadge({ status }: { status: Status }) {
  const t = useT();
  if (status === "TRIAL") {
    return <Badge variant="warning">{t("Deneme")}</Badge>;
  }

  if (status === "PAUSED") {
    return <Badge variant="outline">{t(STATUS_LABELS.PAUSED)}</Badge>;
  }

  if (status === "CANCELLED") {
    return <Badge variant="destructive">{t(STATUS_LABELS.CANCELLED)}</Badge>;
  }

  return <Badge variant="success">{t(STATUS_LABELS.ACTIVE)}</Badge>;
}
