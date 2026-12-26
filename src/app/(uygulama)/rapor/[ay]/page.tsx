import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PageFallback } from "@/components/features/page-fallback";
import { ReportView } from "@/components/features/report/report-view";
import { PremiumLock } from "@/components/features/premium/premium-lock";
import { PageHeader } from "@/components/features/page-header";
import { currentMonthKey, parseMonthKey } from "@/lib/history";
import { hasFeature } from "@/server/entitlements";
import { getT } from "@/server/i18n";
import { getMonthlyReportPageData } from "@/server/queries/report";
import { requireUser } from "@/server/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Tasarruf raporu") };
}

async function ReportMonthContent({
  params,
}: {
  params: Promise<{ ay: string }>;
}) {
  const t = await getT();
  const user = await requireUser();
  const { ay } = await params;
  if (!parseMonthKey(ay) || ay > currentMonthKey()) {
    notFound();
  }

  const premium = await hasFeature(user, "ai_report");
  if (!premium) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          title={t("Tasarruf raporu")}
          description={t("Aylık tasarruf raporu Premium ile açılır.")}
        />
        <PremiumLock
          title={t("Tasarruf raporu")}
          description={t(
            "Premium ile aylık rapor, sağlık yorumu ve senaryo simülatörünü açabilirsin.",
          )}
        />
      </div>
    );
  }

  const [data, canExport] = await Promise.all([
    getMonthlyReportPageData(user.id, ay),
    hasFeature(user, "export"),
  ]);

  return <ReportView data={data} canExport={canExport} />;
}

export default function ReportMonthPage({
  params,
}: {
  params: Promise<{ ay: string }>;
}) {
  return (
    <Suspense fallback={<PageFallback />}>
      <ReportMonthContent params={params} />
    </Suspense>
  );
}
