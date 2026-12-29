import type { Metadata } from "next";
import { Suspense } from "react";

import { PageFallback } from "@/components/features/page-fallback";
import { PageHeader } from "@/components/features/page-header";
import { AddSubscriptionWizard } from "@/components/features/subscriptions/add-subscription-wizard";
import { dashboardMonthlyTotal } from "@/lib/dashboard";
import { getCatalog } from "@/server/queries/catalog";
import { getDashboardData } from "@/server/queries/dashboard";
import { getUserFxRates } from "@/server/queries/fx";
import { getUserSettings } from "@/server/queries/settings";
import { getOwnedServices } from "@/server/queries/subscription";
import { listOwnedCardOptions } from "@/server/queries/cards";
import { getOwnMoneySound } from "@/server/queries/salary";
import { hasFeature } from "@/server/entitlements";
import { requireUser } from "@/server/session";
import { getT } from "@/server/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Abonelik ekle") };
}

async function AddSubscriptionContent() {
  const t = await getT();
  const user = await requireUser();
  const [catalog, settings, owned, dashboard, rates, budgetAlerts, cards, playMoneySound] =
    await Promise.all([
      getCatalog(),
      getUserSettings(user.id),
      getOwnedServices(user.id),
      getDashboardData(user.id),
      getUserFxRates(user.id),
      hasFeature(user, "budget_alerts"),
      listOwnedCardOptions(user.id),
      getOwnMoneySound(user.id),
    ]);
  const monthly = dashboardMonthlyTotal(dashboard.subscriptions, rates);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("Abonelik ekle")}
        description={t("Üç adımda servis, plan ve ödeme ayrıntısını kaydet.")}
        backHref="/abonelikler"
        backLabel={t("Aboneliklere dön")}
      />
      <AddSubscriptionWizard
        categories={catalog.categories}
        services={catalog.services.filter(
          (service) => service.plans.length > 0,
        )}
        defaultCurrency={settings?.defaultCurrency ?? "TRY"}
        owned={owned}
        isStudent={settings?.isStudent ?? false}
        monthlyBudgetMinor={settings?.monthlyBudgetMinor ?? null}
        currentMonthlyMinor={monthly.totalMinor}
        rates={rates}
        budgetAlertsEnabled={budgetAlerts}
        cards={cards}
        playMoneySound={playMoneySound}
      />
    </div>
  );
}

export default function AddSubscriptionPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <AddSubscriptionContent />
    </Suspense>
  );
}
