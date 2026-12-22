import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";

import { PageFallback } from "@/components/features/page-fallback";
import { PageHeader } from "@/components/features/page-header";
import { getOwnedSubscription } from "@/server/queries/subscription";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Abonelik",
};

async function SubscriptionDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const subscription = await getOwnedSubscription(user.id, id);

  if (!subscription) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={subscription.customName ?? subscription.planName}
        description="Bu kayıt yalnızca sana ait."
      />
    </div>
  );
}

export default function SubscriptionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PageFallback />}>
      <SubscriptionDetailContent params={params} />
    </Suspense>
  );
}
