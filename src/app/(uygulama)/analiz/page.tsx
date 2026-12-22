import type { Metadata } from "next";
import { Suspense } from "react";
import { ChartPieIcon } from "lucide-react";

import { EmptyState } from "@/components/features/empty-state";
import { PageFallback } from "@/components/features/page-fallback";
import { PageHeader } from "@/components/features/page-header";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Analiz",
};

async function AnalysisContent() {
  await requireUser();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Analiz"
        description="Harcama dağılımı aboneliklerin oluşunca burada açılacak."
      />
      <EmptyState
        icon={<ChartPieIcon className="size-8" />}
        title="Henüz analiz yok"
        description="En az bir abonelik ekleyince kategori dağılımını görebileceksin."
      />
    </div>
  );
}

export default function AnalysisPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <AnalysisContent />
    </Suspense>
  );
}
