import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { EmptyState } from "@/components/features/empty-state";
import { PageFallback } from "@/components/features/page-fallback";
import { PageHeader } from "@/components/features/page-header";
import { PremiumLock } from "@/components/features/premium/premium-lock";
import { ReportNav } from "@/components/features/report/report-nav";
import { ScenarioSimulator } from "@/components/features/report/simulator";
import { buttonVariants } from "@/components/ui/button";
import { hasFeature } from "@/server/entitlements";
import { getT } from "@/server/i18n";
import { getSimulatorPageData } from "@/server/queries/report";
import { requireUser } from "@/server/session";
import { SlidersHorizontalIcon } from "lucide-react";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Ne olurdu?") };
}

async function SimulatorContent() {
  const t = await getT();
  const user = await requireUser();
  if (!(await hasFeature(user, "ai_report"))) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          title={t("Ne olurdu?")}
          description={t("Senaryo simülatörü Premium ile açılır.")}
          backHref="/analiz"
          backLabel={t("Analize dön")}
        />
        <PremiumLock
          title={t("Ne olurdu?")}
          description={t(
            "Abonelikleri kapatıp plan değiştirerek yeni toplamı anında görebilirsin.",
          )}
        />
      </div>
    );
  }

  const data = await getSimulatorPageData(user.id);
  if (data.items.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          title={t("Ne olurdu?")}
          backHref="/analiz"
          backLabel={t("Analize dön")}
        />
        <EmptyState
          icon={<SlidersHorizontalIcon className="size-8" />}
          title={t("Henüz senaryo yok")}
          description={t("En az bir abonelik ekleyince deneyebilirsin.")}
          action={
            <Link href="/abonelikler/ekle" className={buttonVariants()}>
              {t("Abonelik ekle")}
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("Ne olurdu?")}
        description={t(
          "Aboneliği kapat veya planı değiştir. Toplam tarayıcıda hesaplanır.",
        )}
        backHref="/analiz"
        backLabel={t("Analize dön")}
      />
      <ReportNav />
      {data.countOwnShareOnly ? (
        <p className="text-muted-foreground text-sm">
          {t("Paylaşılan aboneliklerde toplam yalnızca senin payını sayar.")}
        </p>
      ) : null}
      <ScenarioSimulator items={data.items} rates={data.rates} />
    </div>
  );
}

export default function SimulatorPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <SimulatorContent />
    </Suspense>
  );
}
