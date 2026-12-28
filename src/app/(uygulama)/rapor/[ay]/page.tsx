import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PageFallback } from "@/components/features/page-fallback";
import { ReportView } from "@/components/features/report/report-view";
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
  const user = await requireUser();
  const { ay } = await params;
  if (!parseMonthKey(ay) || ay > currentMonthKey()) {
    notFound();
  }

  const premiumAi = await hasFeature(user, "ai_report");
  const [data, canExport] = await Promise.all([
    getMonthlyReportPageData(user.id, ay, new Date(), premiumAi),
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
