import Link from "next/link";

import { MoneyText } from "@/components/features/money-text";
import { ServiceAvatar } from "@/components/features/service-avatar";
import { SubscriptionStatusBadge } from "@/components/features/subscriptions/subscription-status-badge";
import { toTRY, type FxRates } from "@/lib/calc";
import { formatRelative } from "@/lib/format";
import { CATEGORY_TONE_CLASS, subscriptionCategory } from "@/lib/subscription";
import { cn } from "@/lib/utils";
import type { SubscriptionListItem } from "@/server/queries/subscription";

function displayName(item: SubscriptionListItem): string {
  return item.customName ?? item.service?.name ?? item.planName;
}

export function SubscriptionList({
  items,
  rates,
}: {
  items: SubscriptionListItem[];
  rates: FxRates;
}) {
  return (
    <ul className="grid gap-3">
      {items.map((item) => {
        const name = displayName(item);
        const cancelled = item.status === "CANCELLED";
        const category = subscriptionCategory(item);
        const tryMinor = toTRY(item.priceMinor, item.currency, rates);

        return (
          <li key={item.id}>
            <Link
              href={`/abonelikler/${item.id}`}
              className={cn(
                "bg-card ring-foreground/10 hover:bg-muted focus-visible:ring-ring flex min-h-11 flex-col gap-3 rounded-xl p-4 ring-1 focus-visible:ring-3 focus-visible:outline-none sm:flex-row sm:items-center",
                cancelled && "opacity-60",
              )}
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <ServiceAvatar
                  name={name}
                  brandColor={item.service?.brandColor}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-pretty">{name}</p>
                    <SubscriptionStatusBadge status={item.status} />
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-xs",
                        CATEGORY_TONE_CLASS[
                          category.slug as keyof typeof CATEGORY_TONE_CLASS
                        ] ?? CATEGORY_TONE_CLASS.diger,
                      )}
                    >
                      {category.name}
                    </span>
                  </div>
                  <p className="text-muted-foreground text-sm">
                    {item.planName}
                  </p>
                  <p className="text-muted-foreground text-sm">
                    Sonraki ödeme {formatRelative(item.nextRenewalDate)}
                  </p>
                </div>
              </div>
              <MoneyText
                amountMinor={item.priceMinor}
                currency={item.currency}
                tryMinor={item.currency === "TRY" ? undefined : tryMinor}
                className="font-medium sm:shrink-0 sm:justify-end"
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
