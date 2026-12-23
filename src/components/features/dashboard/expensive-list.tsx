import Link from "next/link";

import { MoneyText } from "@/components/features/money-text";
import { ServiceAvatar } from "@/components/features/service-avatar";
import type { RankedExpense } from "@/lib/dashboard";
import type { DashboardSubscription } from "@/server/queries/dashboard";

type ExpensiveListProps = {
  items: RankedExpense<DashboardSubscription>[];
  ratesMissing: boolean;
};

export function ExpensiveList({ items, ratesMissing }: ExpensiveListProps) {
  return (
    <section
      aria-labelledby="pahali-baslik"
      className="min-h-56 rounded-xl bg-card p-4 ring-1 ring-foreground/10"
    >
      <h2 id="pahali-baslik" className="text-lg font-semibold">
        En pahalı 5 abonelik
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Aylık TL karşılığına göre
      </p>
      {items.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">
          Aktif abonelik yok. İptal edilenler toplama eklenmez.
        </p>
      ) : (
        <ol className="mt-4 flex flex-col gap-3">
          {items.map((item, index) => (
            <li key={item.id}>
              <Link
                href={`/abonelikler/${item.id}`}
                className="flex min-h-11 items-center gap-3 rounded-lg p-1 hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
              >
                <span className="w-6 shrink-0 text-sm font-medium text-muted-foreground">
                  {index + 1}
                </span>
                <ServiceAvatar
                  name={item.name}
                  brandColor={item.brandColor ?? undefined}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{item.name}</p>
                  <p className="text-sm text-muted-foreground">{item.planName}</p>
                </div>
                {item.monthlyTryMinor === null ? (
                  <span className="text-sm text-warning">Kur yok</span>
                ) : (
                  <MoneyText
                    amountMinor={item.monthlyTryMinor}
                    className="shrink-0 font-medium"
                  />
                )}
              </Link>
            </li>
          ))}
        </ol>
      )}
      {ratesMissing ? (
        <p className="mt-3 text-sm text-warning">
          Kur olmadığı için bazı dövizli abonelikler sıralanamadı.
        </p>
      ) : null}
    </section>
  );
}
