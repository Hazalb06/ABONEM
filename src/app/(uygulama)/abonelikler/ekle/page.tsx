import type { Metadata } from "next";
import { Suspense } from "react";

import { PageFallback } from "@/components/features/page-fallback";
import { PageHeader } from "@/components/features/page-header";
import { AddSubscriptionWizard } from "@/components/features/subscriptions/add-subscription-wizard";
import { getCatalog } from "@/server/queries/catalog";
import { getUserSettings } from "@/server/queries/settings";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Abonelik ekle",
};

async function AddSubscriptionContent() {
  const user = await requireUser();
  const [catalog, settings] = await Promise.all([
    getCatalog(),
    getUserSettings(user.id),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Abonelik ekle"
        description="Üç adımda servis, plan ve ödeme ayrıntısını kaydet."
      />
      <AddSubscriptionWizard
        categories={catalog.categories}
        services={catalog.services}
        defaultCurrency={settings?.defaultCurrency ?? "TRY"}
      />
    </div>
  );
}

export default function AddSubscriptionPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <AddSubscriptionContent />
    </Suspense>
  );
}
