import type { Metadata } from "next";
import { Suspense } from "react";

import { PageFallback } from "@/components/features/page-fallback";
import { PageHeader } from "@/components/features/page-header";
import { PremiumLock } from "@/components/features/premium/premium-lock";
import { AddSubscriptionWizard } from "@/components/features/subscriptions/add-subscription-wizard";
import { dashboardMonthlyTotal } from "@/lib/dashboard";
import { canAddCountedSubscription, isPremiumActive } from "@/lib/premium";
import { getCatalog } from "@/server/queries/catalog";
import { getDashboardData } from "@/server/queries/dashboard";
import { getUserFxRates } from "@/server/queries/fx";
import { getUserSettings } from "@/server/queries/settings";
import {
  countCountedSubscriptions,
  getOwnedServices,
} from "@/server/queries/subscription";
import { getUserPlan, hasFeature } from "@/server/entitlements";
import { requireUser } from "@/server/session";
import { getT } from "@/server/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Abonelik ekle") };
}

async function AddSubscriptionContent() {
  const t = await getT();
  const user = await requireUser();
  const [catalog, settings, owned, dashboard, rates, budgetAlerts, plan, counted] =
    await Promise.all([
      getCatalog(),
      getUserSettings(user.id),
      getOwnedServices(user.id),
      getDashboardData(user.id),
      getUserFxRates(user.id),
      hasFeature(user, "budget_alerts"),
      getUserPlan(user.id),
      countCountedSubscriptions(user.id),
    ]);
  const monthly = dashboardMonthlyTotal(dashboard.subscriptions, rates);
  const canAdd = canAddCountedSubscription({
    premiumActive: isPremiumActive(plan),
    countedCount: counted,
  });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("Abonelik ekle")}
        description={t("Üç adımda servis, plan ve ödeme ayrıntısını kaydet.")}
      />
      {canAdd ? (
        <AddSubscriptionWizard
          categories={catalog.categories}
          services={catalog.services}
          defaultCurrency={settings?.defaultCurrency ?? "TRY"}
          owned={owned}
          isStudent={settings?.isStudent ?? false}
          monthlyBudgetMinor={settings?.monthlyBudgetMinor ?? null}
          currentMonthlyMinor={monthly.totalMinor}
          rates={rates}
          budgetAlertsEnabled={budgetAlerts}
        />
      ) : (
        <PremiumLock
          title={t("Abonelik sınırı")}
          description={t(
            "Ücretsiz planda en fazla 5 abonelik ekleyebilirsin. Mevcut kayıtlarını düzenleyebilir ve silebilirsin.",
          )}
        />
      )}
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
