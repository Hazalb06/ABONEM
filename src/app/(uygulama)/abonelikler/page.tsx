import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { RepeatIcon } from "lucide-react";

import { EmptyState } from "@/components/features/empty-state";
import { FxRateNote } from "@/components/features/fx-rate-note";
import { PageFallback } from "@/components/features/page-fallback";
import { PageHeader } from "@/components/features/page-header";
import { SubscriptionFilters } from "@/components/features/subscriptions/subscription-filters";
import { SubscriptionList } from "@/components/features/subscriptions/subscription-list";
import { buttonVariants } from "@/components/ui/button";
import { toTRY } from "@/lib/calc";
import { STATUSES, subscriptionCategory } from "@/lib/subscription";
import { getCatalog } from "@/server/queries/catalog";
import { getLatestFxRates } from "@/server/queries/fx";
import { listOwnedSubscriptions } from "@/server/queries/subscription";
import { getUsageSnapshots } from "@/server/queries/usage";
import { requireUser } from "@/server/session";
import type { SubscriptionStatus } from "@/generated/prisma/enums";

export const metadata: Metadata = {
  title: "Abonelikler",
};

function isStatus(value: string | undefined): value is SubscriptionStatus {
  return Boolean(value && (STATUSES as readonly string[]).includes(value));
}

function displayName(item: {
  customName: string | null;
  planName: string;
  service: { name: string } | null;
}) {
  return item.customName ?? item.service?.name ?? item.planName;
}

async function SubscriptionsContent({
  searchParams,
}: {
  searchParams: Promise<{ durum?: string; sirala?: string; kategori?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const status = isStatus(params.durum) ? params.durum : undefined;
  const sort =
    params.sirala === "tutar" || params.sirala === "ad"
      ? params.sirala
      : "tarih";
  const [items, catalog, rates, snapshots] = await Promise.all([
    listOwnedSubscriptions(user.id, status),
    getCatalog(),
    getLatestFxRates(),
    getUsageSnapshots(user.id),
  ]);
  const categorySlug = catalog.categories.some(
    (item) => item.slug === params.kategori,
  )
    ? params.kategori
    : undefined;
  const filtered = categorySlug
    ? items.filter((item) => subscriptionCategory(item).slug === categorySlug)
    : items;

  const sorted = [...filtered].sort((left, right) => {
    if (sort === "tutar") {
      const leftTry =
        toTRY(left.priceMinor, left.currency, rates) ?? left.priceMinor;
      const rightTry =
        toTRY(right.priceMinor, right.currency, rates) ?? right.priceMinor;
      return rightTry - leftTry;
    }
    if (sort === "ad") {
      return displayName(left).localeCompare(displayName(right), "tr");
    }
    return left.nextRenewalDate.getTime() - right.nextRenewalDate.getTime();
  });

  const hasAny = items.length > 0 || Boolean(status) || Boolean(categorySlug);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Abonelikler"
        description="Eklediğin servisler burada durur. Filtrele, sırala veya yenisini ekle."
        action={
          <Link href="/abonelikler/ekle" className={buttonVariants()}>
            Abonelik ekle
          </Link>
        }
      />
      <FxRateNote
        missing={rates.missing}
        stale={rates.stale}
        dateIso={rates.dateIso}
      />
      {!hasAny ? (
        <EmptyState
          icon={<RepeatIcon className="size-8" />}
          title="İlk aboneliğini ekle"
          description="Katalogdan bir servis seç veya listede yoksa özel abonelik oluştur."
          action={
            <Link href="/abonelikler/ekle" className={buttonVariants()}>
              İlk aboneliğini ekle
            </Link>
          }
        />
      ) : (
        <>
          <Suspense fallback={null}>
            <SubscriptionFilters categories={catalog.categories} />
          </Suspense>
          {sorted.length === 0 ? (
            <EmptyState
              icon={<RepeatIcon className="size-8" />}
              title="Bu filtrede kayıt yok"
              description="Başka bir durum veya kategori seç, ya da yeni abonelik ekle."
            />
          ) : (
            <SubscriptionList
              items={sorted}
              rates={rates}
              usage={{ snapshots }}
            />
          )}
        </>
      )}
    </div>
  );
}

export default function SubscriptionsPage({
  searchParams,
}: {
  searchParams: Promise<{ durum?: string; sirala?: string; kategori?: string }>;
}) {
  return (
    <Suspense fallback={<PageFallback />}>
      <SubscriptionsContent searchParams={searchParams} />
    </Suspense>
  );
}
