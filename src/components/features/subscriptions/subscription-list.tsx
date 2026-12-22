import Link from "next/link";

import { MoneyText } from "@/components/features/money-text";
import { ServiceAvatar } from "@/components/features/service-avatar";
import { SubscriptionStatusBadge } from "@/components/features/subscriptions/subscription-status-badge";
import { formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { SubscriptionListItem } from "@/server/queries/subscription";

function displayName(item: SubscriptionListItem): string {
  return item.customName ?? item.service?.name ?? item.planName;
}

export function SubscriptionList({
  items,
}: {
  items: SubscriptionListItem[];
}) {
  return (
    <ul className="grid gap-3">
      {items.map((item) => {
        const name = displayName(item);
        const cancelled = item.status === "CANCELLED";

        return (
          <li key={item.id}>
            <Link
              href={`/abonelikler/${item.id}`}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10 hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none",
                cancelled && "opacity-60",
              )}
            >
              <ServiceAvatar
                name={name}
                brandColor={item.service?.brandColor}
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate font-medium">{name}</p>
                  <SubscriptionStatusBadge status={item.status} />
                </div>
                <p className="text-sm text-muted-foreground">{item.planName}</p>
                <p className="text-sm text-muted-foreground">
                  Sonraki ödeme {formatRelative(item.nextRenewalDate)}
                </p>
              </div>
              <MoneyText
                amountMinor={item.priceMinor}
                currency={item.currency}
                className="shrink-0 font-medium"
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
