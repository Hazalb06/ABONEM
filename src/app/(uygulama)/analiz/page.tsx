import type { Metadata } from "next";
import { ChartPieIcon } from "lucide-react";

import { EmptyState } from "@/components/features/empty-state";
import { PageHeader } from "@/components/features/page-header";

export const metadata: Metadata = {
  title: "Analiz",
};

export default function AnalysisPage() {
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
