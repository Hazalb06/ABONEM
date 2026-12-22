import Link from "next/link";

import { MoneyText } from "@/components/features/money-text";
import { ServiceAvatar } from "@/components/features/service-avatar";
import { StatusCue } from "@/components/features/status-cue";
import { toTRY, type FxRates } from "@/lib/calc";
import type { UpcomingPayment } from "@/lib/dashboard";
import { formatDate, formatRelative } from "@/lib/format";
import type { DashboardSubscription } from "@/server/queries/dashboard";

type UpcomingPaymentsProps = {
  items: UpcomingPayment<DashboardSubscription>[];
  rates: FxRates;
};

export function UpcomingPayments({ items, rates }: UpcomingPaymentsProps) {
  return (
    <section
      aria-labelledby="yaklasan-baslik"
      className="min-h-48 rounded-xl bg-card p-4 ring-1 ring-foreground/10"
    >
      <h2 id="yaklasan-baslik" className="text-lg font-semibold">
        Yaklaşan ödemeler
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">Önümüzdeki 7 gün</p>
      {items.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">
          Önümüzdeki 7 günde ödeme yok.
        </p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {items.map((item) => {
            const tryMinor = toTRY(item.priceMinor, item.currency, rates);
            const soon = item.daysUntil <= 3;
            return (
              <li key={item.id}>
                <Link
                  href={`/abonelikler/${item.id}`}
                  className="flex min-h-11 items-center gap-3 rounded-lg p-1 hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <ServiceAvatar
                    name={item.name}
                    brandColor={item.brandColor ?? undefined}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{item.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(item.dueDate)} · {formatRelative(item.dueDate)}
                    </p>
                    {soon ? (
                      <StatusCue tone="warning">Yaklaşan ödeme</StatusCue>
                    ) : (
                      <p className="text-sm text-muted-foreground">Planlandı</p>
                    )}
                  </div>
                  <MoneyText
                    amountMinor={item.priceMinor}
                    currency={item.currency}
                    tryMinor={item.currency === "TRY" ? undefined : tryMinor}
                    className="shrink-0 justify-end font-medium"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
