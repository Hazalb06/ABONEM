import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { PageFallback } from "@/components/features/page-fallback";
import { istanbulTodayUtc } from "@/lib/calc";
import { getT } from "@/server/i18n";
import { requireUser } from "@/server/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Yılın aboneliği") };
}

async function YearIndexRedirect() {
  await requireUser();
  redirect(`/rapor/yil/${istanbulTodayUtc().getUTCFullYear()}`);
  return null;
}

export default function YearIndexPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <YearIndexRedirect />
    </Suspense>
  );
}
