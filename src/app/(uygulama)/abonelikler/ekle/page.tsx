import type { Metadata } from "next";
import { PlusIcon } from "lucide-react";

import { EmptyState } from "@/components/features/empty-state";
import { PageHeader } from "@/components/features/page-header";

export const metadata: Metadata = {
  title: "Abonelik ekle",
};

export default function AddSubscriptionPage() {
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
