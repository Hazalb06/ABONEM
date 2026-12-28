import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { PageFallback } from "@/components/features/page-fallback";
import { currentMonthKey } from "@/lib/history";
import { getT } from "@/server/i18n";
import { requireUser } from "@/server/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Tasarruf raporu") };
}

async function ReportIndexRedirect() {
  await requireUser();
  redirect(`/rapor/${currentMonthKey()}`);
  return null;
}

export default function ReportIndexPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <ReportIndexRedirect />
    </Suspense>
  );
}
