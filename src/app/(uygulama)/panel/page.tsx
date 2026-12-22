import type { Metadata } from "next";
import { Suspense } from "react";

import { AttentionBox } from "@/components/features/dashboard/attention-box";
import { BudgetProgress } from "@/components/features/dashboard/budget-progress";
import { DashboardSkeleton } from "@/components/features/dashboard/dashboard-skeleton";
import { ExpensiveList } from "@/components/features/dashboard/expensive-list";
import { SummaryCards } from "@/components/features/dashboard/summary-cards";
import { UpcomingPayments } from "@/components/features/dashboard/upcoming-payments";
import { WelcomePanel } from "@/components/features/dashboard/welcome-panel";
import { FxRateNote } from "@/components/features/fx-rate-note";
import {
  dashboardMonthlyTotal,
  dashboardYearlyTotal,
  endingTrials,
  remainingThisMonth,
  spendingItems,
  topExpensive,
  unusedSubscriptions,
  upcomingPayments,
} from "@/lib/dashboard";
import { getDashboardData } from "@/server/queries/dashboard";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Panel",
};

async function PanelContent() {
  const user = await requireUser();
  const data = await getDashboardData(user.id);

  if (data.subscriptions.length === 0) {
    return <WelcomePanel services={data.popularServices} />;
  }

  const monthly = dashboardMonthlyTotal(data.subscriptions, data.rates);
  const yearly = dashboardYearlyTotal(data.subscriptions, data.rates);
  const remaining = remainingThisMonth(data.subscriptions, data.rates);

  return (
    <div className="flex flex-col gap-6">
      <FxRateNote
        missing={data.rates.missing}
        stale={data.rates.stale}
        dateIso={data.rates.dateIso}
      />
      <SummaryCards
        monthly={monthly}
        yearly={yearly}
        remaining={remaining}
        activeCount={spendingItems(data.subscriptions).length}
      />
      {data.monthlyBudgetMinor !== null ? (
        <BudgetProgress
          spentMinor={monthly.totalMinor}
          budgetMinor={data.monthlyBudgetMinor}
        />
      ) : null}
      <div className="grid gap-4 lg:grid-cols-2">
        <UpcomingPayments
          items={upcomingPayments(data.subscriptions)}
          rates={data.rates}
        />
        <AttentionBox
          trials={endingTrials(data.subscriptions)}
          unused={unusedSubscriptions(data.subscriptions)}
        />
      </div>
      <ExpensiveList
        items={topExpensive(data.subscriptions, data.rates)}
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
