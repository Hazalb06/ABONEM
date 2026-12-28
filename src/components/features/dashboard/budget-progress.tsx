"use client";

import { AlertTriangleIcon, CircleAlertIcon } from "lucide-react";

import { MoneyText } from "@/components/features/money-text";
import { budgetLevel, budgetProgress } from "@/lib/dashboard";
import { useT } from "@/components/i18n-provider";
import { cn } from "@/lib/utils";

type BudgetProgressProps = {
  spentMinor: number;
  budgetMinor: number;
};

export function BudgetProgress({
  spentMinor,
  budgetMinor,
}: BudgetProgressProps) {
  const t = useT();
  const progress = budgetProgress(spentMinor, budgetMinor);
  const level = budgetLevel(spentMinor, budgetMinor);
  const barClass =
    level === "danger"
      ? "bg-danger"
      : level === "warning"
        ? "bg-warning"
        : "bg-primary";
  const textClass =
    level === "danger"
      ? "text-danger"
      : level === "warning"
        ? "text-warning"
        : "text-muted-foreground";

  return (
    <section
      aria-labelledby="butce-baslik"
      className="bg-card ring-foreground/10 rounded-xl p-4 ring-1"
    >
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 id="butce-baslik" className="text-base font-medium">
          {t("Harcama hedefi")}
        </h2>
        <p className="text-muted-foreground text-sm">
          <MoneyText amountMinor={spentMinor} /> /{" "}
          <MoneyText amountMinor={budgetMinor} />
        </p>
      </div>
      <div
        className="bg-muted mt-3 h-3 overflow-hidden rounded-full"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress.barPercent}
        aria-label={t("Bütçenin %{yuzde} kadarı kullanıldı.", {
          yuzde: progress.percent,
        })}
      >
        <div
          className={cn("h-full rounded-full", barClass)}
          style={{ width: `${progress.barPercent}%` }}
        />
      </div>
      <p className={cn("mt-2 flex items-start gap-2 text-sm", textClass)}>
        {level === "danger" ? (
          <CircleAlertIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        ) : null}
        {level === "warning" ? (
          <AlertTriangleIcon
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
        ) : null}
        <span>
          {t("Bütçenin %{yuzde} kadarı kullanıldı.", {
            yuzde: progress.percent,
          })}
          {level === "warning"
            ? ` ${t("Harcama hedefine yaklaştın.")}`
            : null}
          {level === "danger" ? ` ${t("Harcama hedefini aştın.")}` : null}
        </span>
      </p>
    </section>
  );
}
