"use client";

import Link from "next/link";

import { MoneyText } from "@/components/features/money-text";
import { ServiceAvatar } from "@/components/features/service-avatar";
import type { RankedExpense } from "@/lib/dashboard";
import type { DashboardSubscription } from "@/server/queries/dashboard";
import { planLabel } from "@/lib/i18n/translate";
import { useT } from "@/components/i18n-provider";

type ExpensiveListProps = {
  items: RankedExpense<DashboardSubscription>[];
  ratesMissing: boolean;
};

export function ExpensiveList({ items, ratesMissing }: ExpensiveListProps) {
  const t = useT();
  return (
    <section
      aria-labelledby="pahali-baslik"
      className="bg-card ring-foreground/10 min-h-56 rounded-xl p-4 ring-1"
    >
      <h2 id="pahali-baslik" className="text-lg font-semibold">
        {t("En pahalı 5 abonelik")}
      </h2>
      <p className="text-muted-foreground mt-1 text-sm">
        {t("Aylık TL karşılığına göre")}
      </p>
      {items.length === 0 ? (
        <p className="text-muted-foreground mt-4 text-sm">
          {t("Aktif abonelik yok. İptal edilenler toplama eklenmez.")}
        </p>
      ) : (
        <ol className="mt-4 flex flex-col gap-3">
          {items.map((item, index) => (
            <li key={item.id}>
              <Link
                href={`/abonelikler/${item.id}`}
                className="hover:bg-muted focus-visible:ring-ring flex min-h-11 items-center gap-3 rounded-lg p-1 focus-visible:ring-3 focus-visible:outline-none"
              >
                <span className="text-muted-foreground w-6 shrink-0 text-sm font-medium">
                  {index + 1}
                </span>
                <ServiceAvatar
                  name={item.name}
                  brandColor={item.brandColor ?? undefined}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{t(item.name)}</p>
                  <p className="text-muted-foreground text-sm">
                    {planLabel(t, item.planName)}
                  </p>
                </div>
                {item.monthlyTryMinor === null ? (
                  <span className="text-warning text-sm">{t("Kur yok")}</span>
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
        <p className="text-warning mt-3 text-sm">
          {t("Kur olmadığı için bazı dövizli abonelikler sıralanamadı.")}
        </p>
      ) : null}
    </section>
  );
}
