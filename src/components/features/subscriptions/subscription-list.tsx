"use client";

import Link from "next/link";

import { MoneyText } from "@/components/features/money-text";
import { ServiceAvatar } from "@/components/features/service-avatar";
import { SubscriptionStatusBadge } from "@/components/features/subscriptions/subscription-status-badge";
import { SubscriptionUsagePanel } from "@/components/features/usage/subscription-usage-panel";
import { toTRY, type FxRates } from "@/lib/calc";
import { formatRelative } from "@/lib/format";
import { CATEGORY_TONE_CLASS, subscriptionCategory } from "@/lib/subscription";
import {
  monthlyCostTryMinor,
  snapshotFor,
  type UsageFrequencyValue,
  type UsageSnapshot,
  type UsageStatus,
} from "@/lib/usage";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { SubscriptionListItem } from "@/server/queries/subscription";
import { planLabel } from "@/lib/i18n/translate";
import { useT } from "@/components/i18n-provider";

function displayName(item: SubscriptionListItem): string {
  return item.customName ?? item.service?.name ?? item.planName;
}

export type SubscriptionListUsage = {
  snapshots: Map<string, UsageSnapshot>;
};

export function SubscriptionList({
  items,
  rates,
  usage,
}: {
  items: SubscriptionListItem[];
  rates: FxRates;
  usage: SubscriptionListUsage;
}) {
  const t = useT();
  return (
    <ul className="grid gap-3">
      {items.map((item) => {
        const name = displayName(item);
        const cancelled = item.status === "CANCELLED";
        const category = subscriptionCategory(item);
        const tryMinor = toTRY(item.priceMinor, item.currency, rates);
        const snapshot = snapshotFor(usage.snapshots, item.id);
        const monthlyMinor = monthlyCostTryMinor(
          {
            priceMinor: item.priceMinor,
            currency: item.currency,
            billingCycle: item.billingCycle,
            status: item.status as UsageStatus,
          },
          rates,
        );

        return (
          <li key={item.id}>
            <article
              className={cn(
                "bg-card ring-foreground/10 flex min-h-11 flex-col gap-3 rounded-xl p-4 ring-1",
                cancelled && "opacity-60",
              )}
            >
              <Link
                href={`/abonelikler/${item.id}`}
                className="hover:bg-muted focus-visible:ring-ring flex min-h-11 flex-col gap-3 rounded-lg focus-visible:ring-3 focus-visible:outline-none sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <ServiceAvatar
                    name={name}
                    brandColor={item.service?.brandColor}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-pretty">{t(name)}</p>
                      <SubscriptionStatusBadge status={item.status} />
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-xs",
                          CATEGORY_TONE_CLASS[
                            category.slug as keyof typeof CATEGORY_TONE_CLASS
                          ] ?? CATEGORY_TONE_CLASS.diger,
                        )}
                      >
                        {t(category.name)}
                      </span>
                    </div>
                    <p className="text-muted-foreground text-sm">
                      {planLabel(t, item.planName)}
                    </p>
                    <p className="text-muted-foreground text-sm">
                      {t("Sonraki ödeme {zaman}", {
                        zaman: formatRelative(
                          item.nextRenewalDate,
                          undefined,
                          t.locale,
                        ),
                      })}
                    </p>
                    {snapshot.lastUsedAt ? (
                      <p className="text-muted-foreground text-sm">
                        {t("Son kullanım {zaman}", {
                          zaman: formatRelative(
                            snapshot.lastUsedAt,
                            undefined,
                            t.locale,
                          ),
                        })}
                      </p>
                    ) : (
                      <p className="text-muted-foreground text-sm">
                        {t("Henüz kullanım kaydı yok")}
                      </p>
                    )}
                  </div>
                </div>
                <MoneyText
                  amountMinor={item.priceMinor}
                  currency={item.currency}
                  tryMinor={item.currency === "TRY" ? undefined : tryMinor}
                  className="font-medium sm:shrink-0 sm:justify-end"
                />
              </Link>
              <Link
                href={`/abonelikler/${item.id}#duzenle`}
                aria-label={t("{ad} aboneliğini düzenle", { ad: name })}
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "self-start",
                )}
              >
                {t("Düzenle")}
              </Link>
              <SubscriptionUsagePanel
                subscriptionId={item.id}
                status={item.status as UsageStatus}
                monthlyMinor={monthlyMinor}
                checkInCount30={snapshot.checkInCount30}
                fullWindow={snapshot.fullWindow}
                frequency={snapshot.frequency as UsageFrequencyValue | null}
                checkedInToday={snapshot.checkedInToday}
                compact
              />
            </article>
          </li>
        );
      })}
    </ul>
  );
}
