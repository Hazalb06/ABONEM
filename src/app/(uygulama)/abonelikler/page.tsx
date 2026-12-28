import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { RepeatIcon } from "lucide-react";

import { EmptyState } from "@/components/features/empty-state";
import { FxRateNote } from "@/components/features/fx-rate-note";
import { PageFallback } from "@/components/features/page-fallback";
import { PageHeader } from "@/components/features/page-header";
import { SubscriptionBrowser } from "@/components/features/subscriptions/subscription-browser";
import { buttonVariants } from "@/components/ui/button";
import { getCatalog } from "@/server/queries/catalog";
import { getUserFxRates } from "@/server/queries/fx";
import { listOwnedSubscriptions } from "@/server/queries/subscription";
import { getUsageSnapshots } from "@/server/queries/usage";
import { requireUser } from "@/server/session";
import { getT } from "@/server/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Abonelikler") };
}

async function SubscriptionsContent() {
  const t = await getT();
  const user = await requireUser();
  const [items, catalog, rates, snapshots] = await Promise.all([
    listOwnedSubscriptions(user.id),
    getCatalog(),
    getUserFxRates(user.id),
    getUsageSnapshots(user.id),
  ]);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("Abonelikler")}
        description={t(
          "Eklediğin servisler burada durur. Filtrele, sırala veya yenisini ekle.",
        )}
        action={
          <div className="flex flex-wrap gap-2">
            <Link href="/kartlar" className={buttonVariants({ variant: "outline" })}>
              {t("Kartlar")}
            </Link>
            <Link href="/abonelikler/ekle" className={buttonVariants()}>
              {t("Abonelik ekle")}
            </Link>
          </div>
        }
      />
      <FxRateNote
        missing={rates.missing}
        stale={rates.stale}
        dateIso={rates.dateIso}
      />
      {items.length === 0 ? (
        <EmptyState
          icon={<RepeatIcon className="size-8" />}
          title={t("İlk aboneliğini ekle")}
          description={t(
            "Katalogdan bir servis seç veya listede yoksa özel abonelik oluştur.",
          )}
          action={
            <Link href="/abonelikler/ekle" className={buttonVariants()}>
              {t("İlk aboneliğini ekle")}
            </Link>
          }
        />
      ) : (
        <Suspense fallback={null}>
          <SubscriptionBrowser
            items={items}
            categories={catalog.categories}
            rates={rates}
            usage={{ snapshots }}
          />
        </Suspense>
      )}
    </div>
  );
}

export default function SubscriptionsPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <SubscriptionsContent />
    </Suspense>
  );
}
