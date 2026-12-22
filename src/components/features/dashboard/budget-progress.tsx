import { MoneyText } from "@/components/features/money-text";
import { budgetProgress } from "@/lib/dashboard";

type BudgetProgressProps = {
  spentMinor: number;
  budgetMinor: number;
};

export function BudgetProgress({
  spentMinor,
  budgetMinor,
}: BudgetProgressProps) {
  const progress = budgetProgress(spentMinor, budgetMinor);

  return (
    <section
      aria-labelledby="butce-baslik"
      className="rounded-xl bg-card p-4 ring-1 ring-foreground/10"
    >
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 id="butce-baslik" className="text-base font-medium">
          Aylık bütçe
        </h2>
        <p className="text-sm text-muted-foreground">
          <MoneyText amountMinor={spentMinor} /> /{" "}
          <MoneyText amountMinor={budgetMinor} />
        </p>
      </div>
      <div
        className="mt-3 h-3 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress.barPercent}
        aria-label={`Bütçenin yüzde ${progress.percent} kadarı kullanıldı`}
      >
        <div
          className="h-full rounded-full bg-primary"
          style={{ width: `${progress.barPercent}%` }}
        />
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        Bütçenin %{progress.percent} kadarı kullanıldı.
      </p>
    </section>
  );
}
