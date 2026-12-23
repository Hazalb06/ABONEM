"use client";

import { MoneyText } from "@/components/features/money-text";
import { budgetProgress } from "@/lib/dashboard";
import { useT } from "@/components/i18n-provider";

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

  return (
    <section
      aria-labelledby="butce-baslik"
      className="bg-card ring-foreground/10 rounded-xl p-4 ring-1"
    >
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 id="butce-baslik" className="text-base font-medium">
          {t("Aylık bütçe")}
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
          className="bg-primary h-full rounded-full"
          style={{ width: `${progress.barPercent}%` }}
        />
      </div>
      <p className="text-muted-foreground mt-2 text-sm">
        {t("Bütçenin %{yuzde} kadarı kullanıldı.", {
          yuzde: progress.percent,
        })}
      </p>
    </section>
  );
}
