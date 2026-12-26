import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { PageFallback } from "@/components/features/page-fallback";
import { PageHeader } from "@/components/features/page-header";
import { buttonVariants } from "@/components/ui/button";
import { isPremiumActive } from "@/lib/premium";
import { getUserPlan } from "@/server/entitlements";
import { getT } from "@/server/i18n";
import { requireUser } from "@/server/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Ödeme sonucu") };
}

async function ResultContent({
  searchParams,
}: {
  searchParams: Promise<{ durum?: string }>;
}) {
  const t = await getT();
  const user = await requireUser();
  const [{ durum }, plan] = await Promise.all([
    searchParams,
    getUserPlan(user.id),
  ]);
  const premiumActive = isPremiumActive(plan);
  const success = durum === "basarili" && premiumActive;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={success ? t("Ödeme başarılı") : t("Ödeme tamamlanamadı")}
        description={
          success
            ? t("Premium açıldı. Aboneliklerini kullanmaya devam edebilirsin.")
            : t("Planın değişmedi. İstersen yeniden deneyebilirsin.")
        }
      />
      <div className="flex flex-wrap gap-2">
        <Link href="/premium" className={buttonVariants()}>
          {t("Premium'a dön")}
        </Link>
        <Link href="/panel" className={buttonVariants({ variant: "outline" })}>
          {t("Panele dön")}
        </Link>
      </div>
    </div>
  );
}

export default function PremiumResultPage({
  searchParams,
}: {
  searchParams: Promise<{ durum?: string }>;
}) {
  return (
    <Suspense fallback={<PageFallback />}>
      <ResultContent searchParams={searchParams} />
    </Suspense>
  );
}
