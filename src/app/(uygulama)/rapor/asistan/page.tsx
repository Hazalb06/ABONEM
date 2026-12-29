import type { Metadata } from "next";
import { Suspense } from "react";

import { PageFallback } from "@/components/features/page-fallback";
import { PageHeader } from "@/components/features/page-header";
import { PremiumLock } from "@/components/features/premium/premium-lock";
import { ReportAssistant } from "@/components/features/report/assistant";
import { ReportNav } from "@/components/features/report/report-nav";
import { hasFeature } from "@/server/entitlements";
import { getT } from "@/server/i18n";
import { requireUser } from "@/server/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Abonem'e sor") };
}

async function AssistantContent() {
  const t = await getT();
  const user = await requireUser();
  if (!(await hasFeature(user, "ai_report"))) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          title={t("Abonem'e sor")}
          description={t("Mini asistan Premium ile açılır.")}
          backHref="/analiz"
          backLabel={t("Analize dön")}
        />
        <PremiumLock
          title={t("Abonem'e sor")}
          description={t(
            "Yalnızca kendi aboneliklerin hakkında soru sorabilirsin.",
          )}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("Abonem'e sor")}
        description={t(
          "Abonelik ve harcaman hakkında sor. Konu dışı sorular yanıtlanmaz.",
        )}
        backHref="/analiz"
        backLabel={t("Analize dön")}
      />
      <ReportNav />
      <ReportAssistant />
    </div>
  );
}

export default function AssistantPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <AssistantContent />
    </Suspense>
  );
}
