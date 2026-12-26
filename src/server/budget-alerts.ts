import "server-only";

import { istanbulTodayUtc } from "@/lib/calc";
import {
  budgetLevel,
  budgetOverageMinor,
  dashboardMonthlyTotal,
} from "@/lib/dashboard";
import { formatMoney } from "@/lib/format";
import { prisma } from "@/server/db";
import { DEFAULT_LOCALE } from "@/lib/i18n/config";
import { getTranslator, getUserLocales } from "@/server/i18n";
import { hasFeature } from "@/server/entitlements";
import { getDashboardData } from "@/server/queries/dashboard";

function monthStart(now: Date): Date {
  const today = istanbulTodayUtc(now);
  return new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1));
}

/** Aylık toplam mevcut panel hesabını kullanır; bütçe yoksa bildirim yok. */
export async function syncBudgetNotification(
  userId: string,
  now: Date = new Date(),
): Promise<void> {
  if (!(await hasFeature({ id: userId }, "budget_alerts"))) {
    return;
  }

  const data = await getDashboardData(userId);
  const spent = dashboardMonthlyTotal(data.subscriptions, data.rates);
  const level = budgetLevel(spent.totalMinor, data.monthlyBudgetMinor);
  if (level !== "danger" || !data.monthlyBudgetMinor) {
    return;
  }

  const overage = budgetOverageMinor(
    spent.totalMinor,
    data.monthlyBudgetMinor,
  );
  const locales = await getUserLocales();
  const t = await getTranslator(locales.get(userId) ?? DEFAULT_LOCALE);
  const scheduledFor = monthStart(now);
  const existing = await prisma.notification.findFirst({
    where: {
      userId,
      type: "budget_exceeded",
      scheduledFor,
    },
    select: { id: true },
  });
  if (existing) {
    return;
  }

  await prisma.notification.create({
    data: {
      userId,
      type: "budget_exceeded",
      scheduledFor,
      title: t("Aylık bütçeni aştın"),
      body: t("Bu ay {tutar} fazla harcadın.", {
        tutar: formatMoney(overage, data.rates.base, t.locale),
      }),
    },
  });
}
