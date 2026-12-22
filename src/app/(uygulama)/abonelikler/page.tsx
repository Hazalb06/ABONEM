import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { RepeatIcon } from "lucide-react";

import { EmptyState } from "@/components/features/empty-state";
import { PageFallback } from "@/components/features/page-fallback";
import { PageHeader } from "@/components/features/page-header";
import { SubscriptionFilters } from "@/components/features/subscriptions/subscription-filters";
import { SubscriptionList } from "@/components/features/subscriptions/subscription-list";
import { buttonVariants } from "@/components/ui/button";
import { STATUSES } from "@/lib/subscription";
import { listOwnedSubscriptions } from "@/server/queries/subscription";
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
  searchParams: Promise<{ durum?: string; sirala?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const status = isStatus(params.durum) ? params.durum : undefined;
  const sort = params.sirala === "tutar" || params.sirala === "ad" ? params.sirala : "tarih";
  const items = await listOwnedSubscriptions(user.id, status);

  const sorted = [...items].sort((left, right) => {
    if (sort === "tutar") {
      return right.priceMinor - left.priceMinor;
    }
    if (sort === "ad") {
      return displayName(left).localeCompare(displayName(right), "tr");
    }
    return left.nextRenewalDate.getTime() - right.nextRenewalDate.getTime();
  });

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
      {items.length === 0 && !status ? (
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
            <SubscriptionFilters />
          </Suspense>
          {sorted.length === 0 ? (
            <EmptyState
              icon={<RepeatIcon className="size-8" />}
              title="Bu filtrede kayıt yok"
              description="Başka bir durum seç veya yeni abonelik ekle."
            />
          ) : (
            <SubscriptionList items={sorted} />
          )}
        </>
      )}
    </div>
  );
}

export default function SubscriptionsPage({
  searchParams,
}: {
  searchParams: Promise<{ durum?: string; sirala?: string }>;
}) {
  return (
    <Suspense fallback={<PageFallback />}>
      <SubscriptionsContent searchParams={searchParams} />
    </Suspense>
  );
}
