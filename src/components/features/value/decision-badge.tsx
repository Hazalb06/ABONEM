"use client";

import {
  CalendarClockIcon,
  CircleCheckIcon,
  CircleXIcon,
  UsersIcon,
} from "lucide-react";
import { cn } from "cn";

import type { DecisionKind } from "@/lib/value";
import { useT } from "@/components/i18n-provider";

const STYLES: Record<
  DecisionKind,
  { className: string; icon: typeof CircleCheckIcon }
> = {
  KEEP: {
    className: "bg-success/15 text-success",
    icon: CircleCheckIcon,
  },
  ON_DEMAND: {
    className: "bg-warning/15 text-warning",
    icon: CalendarClockIcon,
  },
  SHARE: {
    className: "bg-secondary text-secondary-foreground",
    icon: UsersIcon,
  },
  CANCEL: {
    className: "bg-danger/10 text-danger",
    icon: CircleXIcon,
  },
};

export function DecisionBadge({ decision }: { decision: DecisionKind }) {
  const t = useT();
  const style = STYLES[decision];
  const Icon = style.icon;
  const label =
    decision === "KEEP"
      ? t("Sürekli tut")
      : decision === "ON_DEMAND"
        ? t("İhtiyaç olunca al")
        : decision === "SHARE"
          ? t("Paylaş")
          : t("İptal et");

  return (
    <span
      className={cn(
        "inline-flex min-h-8 items-center gap-1.5 rounded-full px-2.5 text-sm font-medium",
        style.className,
      )}
    >
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}
