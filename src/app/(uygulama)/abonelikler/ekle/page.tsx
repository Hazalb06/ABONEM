import type { Metadata } from "next";
import { Suspense } from "react";
import { PlusIcon } from "lucide-react";

import { EmptyState } from "@/components/features/empty-state";
import { PageFallback } from "@/components/features/page-fallback";
import { PageHeader } from "@/components/features/page-header";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Abonelik ekle",
};

async function AddSubscriptionContent() {
  await requireUser();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Abonelik ekle"
        description="Servis, plan ve tarih adımları birazdan bu ekranda olacak."
      />
      <EmptyState
        icon={<PlusIcon className="size-8" />}
        title="Ekleme adımı hazırlanıyor"
        description="Şimdilik yerleşimi görüyorsun. Servis seçimi sonraki fazda açılacak."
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
