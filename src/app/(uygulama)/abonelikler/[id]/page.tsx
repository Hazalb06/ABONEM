import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";

import { FxRateNote } from "@/components/features/fx-rate-note";
import { MoneyText } from "@/components/features/money-text";
import { PageFallback } from "@/components/features/page-fallback";
import { PageHeader } from "@/components/features/page-header";
import { ServiceAvatar } from "@/components/features/service-avatar";
import { EditSubscriptionForm } from "@/components/features/subscriptions/edit-subscription-form";
import { SubscriptionDetailActions } from "@/components/features/subscriptions/subscription-detail-actions";
import { SubscriptionStatusBadge } from "@/components/features/subscriptions/subscription-status-badge";
import { SubscriptionUsagePanel } from "@/components/features/usage/subscription-usage-panel";
import { UsageEstimateForm } from "@/components/features/usage/usage-estimate-form";
import { CatalogPriceNotice } from "@/components/features/subscriptions/catalog-price-notice";
import { UsageStrip } from "@/components/features/usage/usage-strip";
import { istanbulTodayUtc, toIsoDateUtc, toTRY } from "@/lib/calc";
import { formatDate, formatRelative } from "@/lib/format";
import {
  CATEGORY_TONE_CLASS,
  CYCLE_LABELS,
  subscriptionCategory,
} from "@/lib/subscription";
import {
  addUtcDays,
  monthlyCostTryMinor,
  STRIP_DAYS,
  usageStripDays,
  type UsageFrequencyValue,
  type UsageStatus,
} from "@/lib/usage";
import { cn } from "@/lib/utils";
import { getCatalog, findPriceDifference } from "@/server/queries/catalog";
import { getLatestFxRates } from "@/server/queries/fx";
import { getOwnedSubscriptionDetail } from "@/server/queries/subscription";
import {
  getOwnedUsageLogs,
  getUsageSnapshots,
  snapshotFor,
} from "@/server/queries/usage";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Abonelik",
};

async function SubscriptionDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const stripStart = addUtcDays(istanbulTodayUtc(), -(STRIP_DAYS - 1));
  const [subscription, catalog, rates, snapshots, usageLogs] = await Promise.all(
    [
      getOwnedSubscriptionDetail(user.id, id),
      getCatalog(),
      getLatestFxRates(),
      getUsageSnapshots(user.id),
      getOwnedUsageLogs(user.id, id, stripStart),
    ],
  );

  if (!subscription) {
    notFound();
  }

  const snapshot = snapshotFor(snapshots, subscription.id);

  const name =
    subscription.customName ??
    subscription.service?.name ??
    subscription.planName;
  const category = subscriptionCategory(subscription);
  const tryMinor = toTRY(subscription.priceMinor, subscription.currency, rates);
  const monthlyMinor = monthlyCostTryMinor(
    {
      priceMinor: subscription.priceMinor,
      currency: subscription.currency,
      billingCycle: subscription.billingCycle,
      status: subscription.status as UsageStatus,
    },
    rates,
  );
  const strip = usageStripDays(usageLogs);
  const catalogPlan = findPriceDifference(subscription, catalog.services);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={name}
        description={`${subscription.planName} · sonraki ödeme ${formatRelative(subscription.nextRenewalDate)}`}
      />
      <FxRateNote
        missing={rates.missing}
        stale={rates.stale}
        dateIso={rates.dateIso}
      />

      <section className="bg-card ring-foreground/10 flex flex-col gap-4 rounded-xl p-4 ring-1">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <ServiceAvatar
              name={name}
              brandColor={subscription.service?.brandColor}
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-pretty">{name}</h2>
                <SubscriptionStatusBadge status={subscription.status} />
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-xs",
                    CATEGORY_TONE_CLASS[
                      category.slug as keyof typeof CATEGORY_TONE_CLASS
                    ] ?? CATEGORY_TONE_CLASS.diger,
                  )}
                >
                  {category.name}
                </span>
              </div>
              <p className="text-muted-foreground text-sm">
                {subscription.planName} ·{" "}
                {CYCLE_LABELS[subscription.billingCycle]}
              </p>
            </div>
          </div>
          <MoneyText
            amountMinor={subscription.priceMinor}
            currency={subscription.currency}
            tryMinor={subscription.currency === "TRY" ? undefined : tryMinor}
            className="text-lg font-semibold sm:justify-end"
          />
        </div>
        <dl className="grid gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground text-sm">Başlangıç</dt>
            <dd>{formatDate(subscription.startDate)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-sm">Sonraki ödeme</dt>
            <dd>
              {formatDate(subscription.nextRenewalDate)} (
              {formatRelative(subscription.nextRenewalDate)})
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-sm">Ödeme etiketi</dt>
            <dd>{subscription.paymentLabel ?? "Belirtilmedi"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-sm">Otomatik yenileme</dt>
            <dd>{subscription.autoRenew ? "Açık" : "Kapalı"}</dd>
          </div>
        </dl>
        <SubscriptionUsagePanel
          subscriptionId={subscription.id}
          status={subscription.status as UsageStatus}
          monthlyMinor={monthlyMinor}
          checkInCount30={snapshot.checkInCount30}
          fullWindow={snapshot.fullWindow}
          frequency={snapshot.frequency as UsageFrequencyValue | null}
          checkedInToday={snapshot.checkedInToday}
        />
        {catalogPlan ? (
          <CatalogPriceNotice
            subscriptionId={subscription.id}
            priceMinor={catalogPlan.priceMinor}
            currency={catalogPlan.currency}
            checkedAt={formatDate(new Date(`${catalogPlan.checkedAt}T00:00:00.000Z`))}
          />
        ) : null}
        {snapshot.lastUsedAt ? (
          <p className="text-muted-foreground text-sm">
            Son kullanım {formatDate(snapshot.lastUsedAt)} (
            {formatRelative(snapshot.lastUsedAt)})
          </p>
        ) : (
          <p className="text-muted-foreground text-sm">
            {snapshot.frequency
              ? "Henüz kullanım kaydı yok. Sıklık tahminin hesapta kullanılır."
              : "Henüz kullanım kaydı yok. Aşağıdan sıklığını seçersen hesap sana göre yapılır."}
          </p>
        )}
        <SubscriptionDetailActions
          id={subscription.id}
          status={subscription.status}
        />
      </section>

      <UsageEstimateForm
        subscriptionId={subscription.id}
        frequency={snapshot.frequency as UsageFrequencyValue | null}
        importance={snapshot.importance}
      />

      <UsageStrip days={strip} />

      {subscription.service?.cancelUrl || subscription.service?.cancelSteps ? (
        <section className="bg-card ring-foreground/10 flex flex-col gap-3 rounded-xl p-4 ring-1">
          <h2 className="text-lg font-semibold">İptal rehberi</h2>
          {subscription.service.cancelSteps ? (
            <p className="text-sm text-pretty">
              {subscription.service.cancelSteps}
            </p>
          ) : null}
          {subscription.service.cancelUrl ? (
            <a
              href={subscription.service.cancelUrl}
              target="_blank"
              rel="noreferrer"
              className="text-primary text-sm font-medium underline-offset-4 hover:underline"
            >
              İptal sayfasını aç
            </a>
          ) : null}
        </section>
      ) : null}

      {subscription.priceHistory.length > 0 ? (
        <section className="bg-card ring-foreground/10 flex flex-col gap-3 rounded-xl p-4 ring-1">
          <h2 className="text-lg font-semibold">Fiyat geçmişi</h2>
          <ul className="flex flex-col gap-2 text-sm">
            {subscription.priceHistory.map((entry) => (
              <li key={entry.id}>
                {formatDate(entry.changedAt)}:{" "}
                <MoneyText
                  amountMinor={entry.oldPriceMinor}
                  currency={subscription.currency}
                />{" "}
                →{" "}
                <MoneyText
                  amountMinor={entry.newPriceMinor}
                  currency={subscription.currency}
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section
        id="duzenle"
        className="bg-card ring-foreground/10 flex scroll-mt-20 flex-col gap-4 rounded-xl p-4 ring-1"
      >
        <h2 className="text-lg font-semibold">Aboneliği düzenle</h2>
        <EditSubscriptionForm
          key={`${subscription.id}-${subscription.priceMinor}`}
          id={subscription.id}
          serviceId={subscription.serviceId}
          categoryId={subscription.categoryId}
          categories={catalog.categories}
          customName={subscription.customName}
          planName={subscription.planName}
          priceMinor={subscription.priceMinor}
          currency={subscription.currency}
          billingCycle={subscription.billingCycle}
          startDate={toIsoDateUtc(subscription.startDate)}
          nextRenewalDate={toIsoDateUtc(subscription.nextRenewalDate)}
          autoRenew={subscription.autoRenew}
          paymentLabel={subscription.paymentLabel ?? ""}
          isTrial={subscription.status === "TRIAL"}
          trialEndsAt={
            subscription.trialEndsAt
              ? toIsoDateUtc(subscription.trialEndsAt)
              : ""
          }
        />
      </section>
    </div>
  );
}

export default function SubscriptionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PageFallback />}>
      <SubscriptionDetailContent params={params} />
    </Suspense>
  );
}
