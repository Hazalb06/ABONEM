"use client";

import { useSearchParams } from "next/navigation";
import { RepeatIcon } from "lucide-react";

import { EmptyState } from "@/components/features/empty-state";
import { SubscriptionFilters } from "@/components/features/subscriptions/subscription-filters";
import {
  SubscriptionList,
  type SubscriptionListUsage,
} from "@/components/features/subscriptions/subscription-list";
import { toBase, type FxRates } from "@/lib/calc";
import { STATUSES, subscriptionCategory } from "@/lib/subscription";
import type { CatalogCategory } from "@/server/queries/catalog";
import type { SubscriptionListItem } from "@/server/queries/subscription";
import { useT } from "@/components/i18n-provider";

function displayName(item: SubscriptionListItem): string {
  return item.customName ?? item.service?.name ?? item.planName;
}

/** Süzme ve sıralama tarayıcıda yapılır; düğmeler beklemeden çalışır. */
export function SubscriptionBrowser({
  items,
  categories,
  rates,
  usage,
}: {
  items: SubscriptionListItem[];
  categories: CatalogCategory[];
  rates: FxRates;
  usage: SubscriptionListUsage;
}) {
  const t = useT();
  const searchParams = useSearchParams();
  const status = STATUSES.find((value) => value === searchParams.get("durum"));
  const sort = searchParams.get("sirala");
  const category = categories.find(
    (item) => item.slug === searchParams.get("kategori"),
  )?.slug;

  const visible = items
    .filter(
      (item) =>
        (!status || item.status === status) &&
        (!category || subscriptionCategory(item).slug === category),
    )
    .sort((left, right) => {
      if (sort === "tutar") {
        const leftBase =
          toBase(left.priceMinor, left.currency, rates) ?? left.priceMinor;
        const rightBase =
          toBase(right.priceMinor, right.currency, rates) ?? right.priceMinor;
        return rightBase - leftBase;
      }
      if (sort === "ad") {
        return displayName(left).localeCompare(displayName(right), "tr");
      }
      return left.nextRenewalDate.getTime() - right.nextRenewalDate.getTime();
    });

  return (
    <>
      <SubscriptionFilters categories={categories} />
      {visible.length === 0 ? (
        <EmptyState
          icon={<RepeatIcon className="size-8" />}
          title={t("Bu filtrede kayıt yok")}
          description={t(
            "Başka bir durum veya kategori seç, ya da yeni abonelik ekle.",
          )}
        />
      ) : (
        <SubscriptionList items={visible} rates={rates} usage={usage} />
      )}
    </>
  );
}
