import type { Metadata } from "next";
import { Suspense } from "react";

import { AttentionBox } from "@/components/features/dashboard/attention-box";
import { BudgetProgress } from "@/components/features/dashboard/budget-progress";
import { MonthSpendSummary } from "@/components/features/dashboard/month-spend-summary";
import { DashboardSkeleton } from "@/components/features/dashboard/dashboard-skeleton";
import { ExpensiveList } from "@/components/features/dashboard/expensive-list";
import { SummaryCards } from "@/components/features/dashboard/summary-cards";
import { UpcomingPayments } from "@/components/features/dashboard/upcoming-payments";
import { WelcomePanel } from "@/components/features/dashboard/welcome-panel";
import { InstallPrompt } from "@/components/features/pwa/install-prompt";
import { PageHeader } from "@/components/features/page-header";
import { WeeklySurvey } from "@/components/features/usage/weekly-survey";
import { YearSpendCard } from "@/components/features/dashboard/year-spend-card";
import { MonthlyAsk } from "@/components/features/watchcat/monthly-ask";
import { FxRateNote } from "@/components/features/fx-rate-note";
import {
  dashboardMonthlyTotal,
  dashboardYearlyTotal,
  dueResumeItems,
  endingTrials,
  remainingThisMonth,
  spendingItems,
  trialMonthlyTotal,
  topExpensive,
  unusedSubscriptions,
  upcomingPayments,
  isBudgetActive,
} from "@/lib/dashboard";
import { getAnalysisData } from "@/server/queries/analysis";
import { getDashboardData } from "@/server/queries/dashboard";
import {
  getUsageSnapshots,
  getWeeklySurveyItems,
  snapshotFor,
} from "@/server/queries/usage";
import { hasFeature } from "@/server/entitlements";
import { requireUser } from "@/server/session";
import { PremiumLock } from "@/components/features/premium/premium-lock";
import { getT } from "@/server/i18n";
import { getYearSpendCard } from "@/server/queries/year-spend";
import { getMonthlyAskState } from "@/server/queries/watchcat";
import { syncInviteForUser } from "@/server/invite-cookie";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Ana sayfa") };
}

async function PanelContent() {
  const t = await getT();
  const user = await requireUser();
  await syncInviteForUser(user);
  const [data, snapshots, surveyItems, analysis, budgetAlerts, yearSpend, monthlyAsk] =
    await Promise.all([
      getDashboardData(user.id),
      getUsageSnapshots(user.id),
      getWeeklySurveyItems(user.id),
      getAnalysisData(user.id, "bu-ay"),
      hasFeature(user, "budget_alerts"),
      getYearSpendCard(user.id),
      getMonthlyAskState(user.id),
    ]);

  if (data.subscriptions.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <InstallPrompt />
        <WelcomePanel services={data.popularServices} />
        <YearSpendCard year={yearSpend.year} total={yearSpend.total} />
      </div>
    );
  }

  const subscriptions = data.subscriptions.map((item) => {
    const snapshot = snapshotFor(snapshots, item.id);
    return {
      ...item,
      lastUsedAt: snapshot.lastUsedAt,
      frequency: snapshot.frequency,
    };
  });

  const firstName = user.name?.trim().split(/\s+/)[0];
  const monthly = dashboardMonthlyTotal(subscriptions, data.rates);
  const yearly = dashboardYearlyTotal(subscriptions, data.rates);
  const remaining = remainingThisMonth(subscriptions, data.rates);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("Ana sayfa")}
        description={
          firstName
            ? t("Merhaba {ad}. Aboneliklerinin özeti burada.", {
                ad: firstName,
              })
            : t("Aboneliklerinin özeti burada.")
        }
      />
      <InstallPrompt />
      <FxRateNote
        missing={data.rates.missing}
        stale={data.rates.stale}
        dateIso={data.rates.dateIso}
      />
      <SummaryCards
        monthly={monthly}
        yearly={yearly}
        remaining={remaining}
        activeCount={spendingItems(subscriptions).length}
        trial={trialMonthlyTotal(subscriptions, data.rates)}
      />
      {data.countOwnShareOnly ? (
        <p className="text-muted-foreground text-sm">
          {t("Paylaşılan aboneliklerde toplam yalnızca senin payını sayar.")}
        </p>
      ) : null}
      <YearSpendCard year={yearSpend.year} total={yearSpend.total} />
      <MonthSpendSummary history={analysis.history} />
      <MonthlyAsk
        items={monthlyAsk.pending}
        wastedMinor={monthlyAsk.wastedMinor}
      />
      {budgetAlerts ? (
        isBudgetActive(data.monthlyBudgetMinor) ? (
          <BudgetProgress
            spentMinor={monthly.totalMinor}
            budgetMinor={data.monthlyBudgetMinor}
          />
        ) : (
          <p className="text-muted-foreground text-sm">
            {t("Harcama hedefi isteğe bağlı. Profilden aylık bütçe olarak belirleyebilirsin.")}
          </p>
        )
      ) : (
        <PremiumLock
          title={t("Bütçe uyarıları")}
          description={t("Bütçe uyarılarını görmek için Premium gerekir.")}
          preview={
            isBudgetActive(data.monthlyBudgetMinor) ? (
              <BudgetProgress
                spentMinor={monthly.totalMinor}
                budgetMinor={data.monthlyBudgetMinor}
              />
            ) : undefined
          }
        />
      )}
      <WeeklySurvey items={surveyItems} />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <UpcomingPayments
          items={upcomingPayments(subscriptions)}
          rates={data.rates}
        />
        <AttentionBox
          trials={endingTrials(subscriptions)}
          unused={unusedSubscriptions(subscriptions)}
          resumes={dueResumeItems(subscriptions)}
        />
      </div>
      <ExpensiveList
        items={topExpensive(subscriptions, data.rates)}
        ratesMissing={data.rates.missing}
      />
    </div>
  );
}

export default function PanelPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <PanelContent />
    </Suspense>
  );
}
