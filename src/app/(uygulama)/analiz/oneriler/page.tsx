import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SparklesIcon } from "lucide-react";

import { AlternativesSkeleton } from "@/components/features/alternatives/alternatives-skeleton";
import { SuggestionList } from "@/components/features/alternatives/suggestion-list";
import { SuggestionPreview } from "@/components/features/alternatives/suggestion-preview";
import { EmptyState } from "@/components/features/empty-state";
import { FxRateNote } from "@/components/features/fx-rate-note";
import { PageHeader } from "@/components/features/page-header";
import { PremiumLock } from "@/components/features/premium/premium-lock";
import { buttonVariants } from "@/components/ui/button";
import { hasFeature } from "@/server/entitlements";
import { getT } from "@/server/i18n";
import { getAlternativesPageData } from "@/server/queries/alternatives";
import { requireUser } from "@/server/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Öneriler") };
}

async function AlternativesContent() {
  const t = await getT();
  const user = await requireUser();
  const premium = await hasFeature(user, "ai_suggestions");

  if (!premium) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          title={t("Öneriler")}
          description={t(
            "Daha uygun plan ve tasarruf önerileri Premium ile açılır.",
          )}
          backHref="/analiz"
          backLabel={t("Analize dön")}
        />
        <PremiumLock
          title={t("Yapay zekâ önerileri")}
          description={t(
            "Premium ile daha ucuz plan, muadil servis ve rotasyon önerilerini görebilirsin.",
          )}
          preview={<SuggestionPreview />}
        />
      </div>
    );
  }

  const data = await getAlternativesPageData(user.id);

  if (!data.hasSubscriptions) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          title={t("Öneriler")}
          description={t(
            "Abonelik ekleyince tasarruf önerileri burada açılacak.",
          )}
          backHref="/analiz"
          backLabel={t("Analize dön")}
        />
        <EmptyState
          icon={<SparklesIcon className="size-8" />}
          title={t("Henüz öneri yok")}
          description={t(
            "En az bir abonelik ekleyince daha uygun seçenekleri görebilirsin.",
          )}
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
        title={t("Öneriler")}
        description={t(
          "Daha uygun plan, muadil servis ve bırakma önerileri. Son karar senin.",
        )}
        action={
          <Link
            href="/analiz"
            className={buttonVariants({ variant: "outline" })}
          >
            {t("Analize dön")}
          </Link>
        }
      />
      <FxRateNote
        missing={data.rates.missing}
        stale={data.rates.stale}
        dateIso={data.rates.dateIso}
      />
      <p className="text-muted-foreground text-sm text-pretty">
        {t("YZ önerisidir, fiyatları kontrol et.")}
      </p>
      {data.fallback ? (
        <p className="text-sm text-pretty">
          {t("Yapay zekâ şu an kullanılamıyor. Kural tabanlı öneriler gösteriliyor.")}
        </p>
      ) : null}
      {data.quotaExceeded ? (
        <p className="text-warning text-sm text-pretty">
          {t("Bugünkü yapay zekâ öneri hakkın doldu. Yarın yeniden deneyebilirsin.")}
        </p>
      ) : null}
      {data.rateLimited ? (
        <p className="text-warning text-sm text-pretty">
          {t("Çok fazla deneme, 1 dakika sonra tekrar dene")}
        </p>
      ) : null}
      {data.suggestions.length === 0 ? (
        <EmptyState
          icon={<SparklesIcon className="size-8" />}
          title={t("Zaten iyi durumdasın")}
          description={t(
            "Şu an daha uygun bir plan veya bırakma önerisi görünmüyor.",
          )}
        />
      ) : (
        <SuggestionList items={data.suggestions} />
      )}
    </div>
  );
}

export default function AlternativesPage() {
  return (
    <Suspense fallback={<AlternativesSkeleton />}>
      <AlternativesContent />
    </Suspense>
  );
}
