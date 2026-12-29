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
import { PlanCompareCard } from "@/components/features/subscriptions/plan-compare-card";
import { MonthlyAmountForm } from "@/components/features/subscriptions/monthly-amount-form";
import {
  currentPaymentMonthKey,
  installmentProgressLabel,
  isInstallmentFinished,
  resolveMonthAmount,
} from "@/lib/payment";
import { SharedSubscriptionPanel } from "@/components/features/subscriptions/shared-subscription-panel";
import { PriceHistoryChartLoader } from "@/components/features/subscriptions/price-history-chart-loader";
import { UsageStrip } from "@/components/features/usage/usage-strip";
import { istanbulTodayUtc, toIsoDateUtc, toBase } from "@/lib/calc";
import { formatDate, formatRelative } from "@/lib/format";
import {
  CATEGORY_TONE_CLASS,
  CYCLE_LABELS,
  subscriptionCategory,
} from "@/lib/subscription";
import {
  addUtcDays,
  monthlyCostBaseMinor,
  STRIP_DAYS,
  usageStripDays,
  type UsageFrequencyValue,
  type UsageStatus,
} from "@/lib/usage";
import { cn } from "@/lib/utils";
import { getCatalog, findPriceDifference } from "@/server/queries/catalog";
import { getUserFxRates } from "@/server/queries/fx";
import { getOwnedSubscriptionDetail } from "@/server/queries/subscription";
import { listOwnedCardOptions } from "@/server/queries/cards";
import { yearlyMonthlySavings, perPersonShareMinor } from "@/lib/savings";
import { formatLaborHours, laborHoursTenths } from "@/lib/salary";
import { getOwnSalaryMinor } from "@/server/queries/salary";
import { LOCALE_TAGS } from "@/lib/i18n/config";
import { peopleCount } from "@/lib/split";
import { formatExpiryMonth } from "@/lib/card";
import {
  getOwnedUsageLogs,
  getUsageSnapshots,
  snapshotFor,
} from "@/server/queries/usage";
import { hasFeature } from "@/server/entitlements";
import { requireUser } from "@/server/session";
import { planLabel } from "@/lib/i18n/translate";
import { getT } from "@/server/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Abonelik") };
}

async function SubscriptionDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const t = await getT();
  const user = await requireUser();
  const { id } = await params;
  const stripStart = addUtcDays(istanbulTodayUtc(), -(STRIP_DAYS - 1));
  const [
    subscription,
    catalog,
    rates,
    snapshots,
    usageLogs,
    canShare,
    cards,
    salaryMinor,
  ] = await Promise.all([
    getOwnedSubscriptionDetail(user.id, id),
    getCatalog(),
    getUserFxRates(user.id),
    getUsageSnapshots(user.id),
    getOwnedUsageLogs(user.id, id, stripStart),
    hasFeature(user, "shared"),
    listOwnedCardOptions(user.id),
    getOwnSalaryMinor(user.id),
  ]);

  if (!subscription) {
    notFound();
  }

  const snapshot = snapshotFor(snapshots, subscription.id);
  const resolved = resolveMonthAmount({
    amountKind: subscription.amountKind,
    priceMinor: subscription.priceMinor,
    monthlyAmounts: subscription.monthlyAmounts,
    monthKey: currentPaymentMonthKey(),
  });
  const installmentLabel = installmentProgressLabel({
    installmentCount: subscription.installmentCount,
    installmentPaid: subscription.installmentPaid,
  });
  const installmentFinished = isInstallmentFinished({
    installmentCount: subscription.installmentCount,
    installmentPaid: subscription.installmentPaid,
  });

  const name =
    subscription.customName ??
    subscription.service?.name ??
    subscription.planName;
  const category = subscriptionCategory(subscription);
  const baseMinor = toBase(
    resolved.amountMinor,
    subscription.currency,
    rates,
  );
  const monthlyMinor = monthlyCostBaseMinor(
    {
      priceMinor: resolved.amountMinor,
      currency: subscription.currency,
      billingCycle: subscription.billingCycle,
      status: subscription.status as UsageStatus,
    },
    rates,
  );
  const strip = usageStripDays(usageLogs);
  const catalogPlan = findPriceDifference(subscription, catalog.services);
  const catalogService = catalog.services.find(
    (service) => service.id === subscription.serviceId,
  );
  const currentPlan = catalogService?.plans.find(
    (plan) => plan.name === subscription.planName,
  );
  const cycleSavings = yearlyMonthlySavings({
    planName: subscription.planName,
    priceMinor: resolved.amountMinor,
    currency: subscription.currency,
    billingCycle: subscription.billingCycle,
    plans: catalogService?.plans ?? [],
  });
  const sharedPeople = subscription.isShared
    ? peopleCount(subscription.sharedMembers.length)
    : 1;
  const perPerson = subscription.isShared
    ? perPersonShareMinor(resolved.amountMinor, sharedPeople)
    : null;
  const laborTenths = laborHoursTenths(monthlyMinor, salaryMinor);

  const planHints = (catalogService?.plans ?? []).map((plan) => ({
    name: plan.name,
    priceMinor: plan.priceMinor,
    currency: plan.currency,
    billingCycle: plan.billingCycle,
    maxMembers: plan.maxMembers,
    isStudent: plan.isStudent,
    checkedAt: plan.checkedAt,
  }));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={name}
        description={t("{plan} · sonraki ödeme {zaman}", {
          plan: planLabel(t, subscription.planName),
          zaman: formatRelative(
            subscription.nextRenewalDate,
            undefined,
            t.locale,
          ),
        })}
        backHref="/abonelikler"
        backLabel={t("Aboneliklere dön")}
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
                <h2 className="text-lg font-semibold text-pretty wrap-anywhere">
                  {name}
                </h2>
                <SubscriptionStatusBadge status={subscription.status} />
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-xs",
                    CATEGORY_TONE_CLASS[
                      category.slug as keyof typeof CATEGORY_TONE_CLASS
                    ] ?? CATEGORY_TONE_CLASS.diger,
                  )}
                >
                  {t(category.name)}
                </span>
              </div>
              <p className="text-muted-foreground text-sm">
                {planLabel(t, subscription.planName)} ·{" "}
                {t(CYCLE_LABELS[subscription.billingCycle])}
              </p>
            </div>
          </div>
          <MoneyText
            amountMinor={resolved.amountMinor}
            currency={subscription.currency}
            baseMinor={baseMinor}
            className="text-lg font-semibold sm:justify-end"
          />
        </div>
        {resolved.estimated ? (
          <p className="text-muted-foreground text-sm">{t("Tahmini")}</p>
        ) : null}
        {installmentLabel ? (
          <p className="text-sm">
            {t("Taksit {ilerleme}", { ilerleme: installmentLabel })}
            {installmentFinished ? ` · ${t("Taksit bitti")}` : ""}
          </p>
        ) : null}
        {subscription.currency !== "TRY" && baseMinor !== null ? (
          <p className="text-sm">
            {t("Lira karşılığı")}:{" "}
            <MoneyText amountMinor={baseMinor} currency="TRY" />
          </p>
        ) : null}
        {laborTenths !== null ? (
          <p className="text-sm text-pretty">
            {t("Bu abonelik ayda {saat} saatlik emeğine mal oluyor.", {
              saat: formatLaborHours(laborTenths, LOCALE_TAGS[t.locale]),
            })}
          </p>
        ) : null}
        {perPerson !== null ? (
          <p className="text-sm">
            {t("Kişi başı tutar")}:{" "}
            <MoneyText
              amountMinor={perPerson}
              currency={subscription.currency}
              baseMinor={toBase(perPerson, subscription.currency, rates)}
            />
          </p>
        ) : null}
        {cycleSavings ? (
          <p className="text-sm text-pretty">
            {cycleSavings.direction === "switch-yearly"
              ? t("Yıllık alsan şu kadar tasarruf edersin:")
              : t("Yıllık ödediğin için şu kadar tasarruf ediyorsun:")}{" "}
            <MoneyText
              amountMinor={cycleSavings.saveMinor}
              currency={subscription.currency}
              baseMinor={toBase(
                cycleSavings.saveMinor,
                subscription.currency,
                rates,
              )}
            />
          </p>
        ) : null}
        <dl className="grid gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground text-sm">{t("Başlangıç")}</dt>
            <dd>{formatDate(subscription.startDate, t.locale)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-sm">
              {t("Sonraki ödeme")}
            </dt>
            <dd>
              {formatDate(subscription.nextRenewalDate, t.locale)} (
              {formatRelative(
                subscription.nextRenewalDate,
                undefined,
                t.locale,
              )}
              )
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-sm">
              {t("Ödeme etiketi")}
            </dt>
            <dd>{t(subscription.paymentLabel ?? t("Belirtilmedi"))}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-sm">{t("Kart")}</dt>
            <dd>
              {subscription.paymentCard ? (
                <a
                  href={`/kartlar/${subscription.paymentCard.id}`}
                  className="text-primary underline-offset-4 hover:underline"
                >
                  {subscription.paymentCard.name} ·{" "}
                  {formatExpiryMonth(subscription.paymentCard.expiryMonth)}
                </a>
              ) : (
                t("Kart seçilmedi")
              )}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-sm">
              {t("Otomatik yenileme")}
            </dt>
            <dd>{subscription.autoRenew ? t("Açık") : t("Kapalı")}</dd>
          </div>
          {subscription.notes ? (
            <div className="sm:col-span-2">
              <dt className="text-muted-foreground text-sm">{t("Not")}</dt>
              <dd className="break-words whitespace-pre-line">
                {subscription.notes}
              </dd>
            </div>
          ) : null}
          {subscription.status === "PAUSED" ? (
            <div className="sm:col-span-2">
              <dt className="text-muted-foreground text-sm">
                {t("Dondurma notu")}
              </dt>
              <dd className="break-words whitespace-pre-line">
                {subscription.pauseNote || t("Not yok")}
              </dd>
              {subscription.resumeDate ? (
                <p className="text-muted-foreground mt-1 text-sm">
                  {t("Dönüş tarihi")}:{" "}
                  {formatDate(subscription.resumeDate, t.locale)}
                </p>
              ) : null}
            </div>
          ) : null}
        </dl>
        {subscription.isMandatory ? null : (
          <SubscriptionUsagePanel
            subscriptionId={subscription.id}
            status={subscription.status as UsageStatus}
            monthlyMinor={monthlyMinor}
            checkInCount30={snapshot.checkInCount30}
            fullWindow={snapshot.fullWindow}
            frequency={snapshot.frequency as UsageFrequencyValue | null}
            checkedInToday={snapshot.checkedInToday}
          />
        )}
        {subscription.amountKind === "VARIABLE" ? (
          <MonthlyAmountForm
            subscriptionId={subscription.id}
            amountMinor={resolved.amountMinor}
            estimated={resolved.estimated}
          />
        ) : null}
        {catalogPlan ? (
          <CatalogPriceNotice
            subscriptionId={subscription.id}
            priceMinor={catalogPlan.priceMinor}
            currency={catalogPlan.currency}
            checkedAt={formatDate(
              new Date(`${catalogPlan.checkedAt}T00:00:00.000Z`),
              t.locale,
            )}
          />
        ) : null}
        {subscription.isMandatory ? null : snapshot.lastUsedAt ? (
          <p className="text-muted-foreground text-sm">
            {t("Son kullanım {zaman}", {
              zaman: `${formatDate(snapshot.lastUsedAt, t.locale)} (${formatRelative(snapshot.lastUsedAt, undefined, t.locale)})`,
            })}
          </p>
        ) : (
          <p className="text-muted-foreground text-sm">
            {snapshot.frequency
              ? t(
                  "Henüz kullanım kaydı yok. Sıklık tahminin hesapta kullanılır.",
                )
              : t(
                  "Henüz kullanım kaydı yok. Aşağıdan sıklığını seçersen hesap sana göre yapılır.",
                )}
          </p>
        )}
        <SubscriptionDetailActions
          id={subscription.id}
          status={subscription.status}
        />
      </section>

      {catalogService ? (
        <PlanCompareCard plans={planHints} rates={rates} />
      ) : null}

      <div id="ortak-abonelik" className="scroll-mt-20">
        <SharedSubscriptionPanel
          key={`${subscription.id}-${subscription.isShared}-${subscription.shareMode}-${subscription.sharedMembers.map((member) => `${member.id}:${member.shareMinor}`).join(",")}`}
          subscriptionId={subscription.id}
          priceMinor={subscription.priceMinor}
          currency={subscription.currency}
          rates={rates}
          isShared={subscription.isShared}
          shareMode={subscription.shareMode}
          members={subscription.sharedMembers.map((member) => ({
            id: member.id,
            name: member.name,
            shareMinor: member.shareMinor,
            sharePercent: member.sharePercent,
            paid: member.payments.some(
              (payment) =>
                payment.isPaid &&
                toIsoDateUtc(payment.periodDate) ===
                  toIsoDateUtc(subscription.nextRenewalDate),
            ),
          }))}
          maxMembers={currentPlan?.maxMembers ?? 0}
          periodIso={toIsoDateUtc(subscription.nextRenewalDate)}
          serviceName={subscription.service?.name ?? name}
          planName={subscription.planName}
          nextRenewalDate={toIsoDateUtc(subscription.nextRenewalDate)}
          locked={!canShare}
        />
      </div>

      {subscription.isMandatory ? null : (
        <>
          <UsageEstimateForm
            subscriptionId={subscription.id}
            frequency={snapshot.frequency as UsageFrequencyValue | null}
            importance={snapshot.importance}
          />
          <UsageStrip days={strip} />
        </>
      )}

      {subscription.service?.cancelUrl || subscription.service?.cancelSteps ? (
        <section className="bg-card ring-foreground/10 flex flex-col gap-3 rounded-xl p-4 ring-1">
          <h2 className="text-lg font-semibold">{t("İptal rehberi")}</h2>
          {subscription.service.cancelSteps ? (
            <p className="text-sm text-pretty">
              {t.locale === "tr"
                ? subscription.service.cancelSteps
                : t(
                    "{servis} hesabına gir, hesap veya üyelik ayarlarından aboneliği iptal et. App Store ya da Google Play üzerinden aldıysan mağazanın Abonelikler bölümünden iptal et.",
                    { servis: name },
                  )}
            </p>
          ) : null}
          {subscription.service.cancelUrl ? (
            <a
              href={subscription.service.cancelUrl}
              target="_blank"
              rel="noreferrer"
              className="text-primary text-sm font-medium underline-offset-4 hover:underline"
            >
              {t("İptal sayfasını aç")}
            </a>
          ) : null}
        </section>
      ) : null}

      {subscription.priceHistory.length > 0 ? (
        <section className="bg-card ring-foreground/10 flex flex-col gap-3 rounded-xl p-4 ring-1">
          <h2 className="text-lg font-semibold">{t("Fiyat geçmişi")}</h2>
          <PriceHistoryChartLoader
            points={[
              {
                label: formatDate(
                  subscription.priceHistory[
                    subscription.priceHistory.length - 1
                  ]?.changedAt ?? subscription.startDate,
                  t.locale,
                ),
                amountMinor:
                  toBase(
                    subscription.priceHistory[
                      subscription.priceHistory.length - 1
                    ]?.oldPriceMinor ?? subscription.priceMinor,
                    subscription.currency,
                    rates,
                  ) ??
                  subscription.priceHistory[
                    subscription.priceHistory.length - 1
                  ]?.oldPriceMinor ??
                  subscription.priceMinor,
              },
              ...subscription.priceHistory
                .slice()
                .reverse()
                .map((entry) => ({
                  label: formatDate(entry.changedAt, t.locale),
                  amountMinor:
                    toBase(entry.newPriceMinor, subscription.currency, rates) ??
                    entry.newPriceMinor,
                })),
            ]}
          />
          <ul className="flex flex-col gap-2 text-sm">
            {subscription.priceHistory.map((entry) => (
              <li key={entry.id}>
                {formatDate(entry.changedAt, t.locale)}:{" "}
                <MoneyText
                  amountMinor={entry.oldPriceMinor}
                  currency={subscription.currency}
                  baseMinor={toBase(
                    entry.oldPriceMinor,
                    subscription.currency,
                    rates,
                  )}
                />{" "}
                →{" "}
                <MoneyText
                  amountMinor={entry.newPriceMinor}
                  currency={subscription.currency}
                  baseMinor={toBase(
                    entry.newPriceMinor,
                    subscription.currency,
                    rates,
                  )}
                />
                {entry.newPriceMinor < entry.oldPriceMinor
                  ? ` · ${t("İndirim")}`
                  : entry.newPriceMinor > entry.oldPriceMinor
                    ? ` · ${t("Zam")}`
                    : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section
        id="duzenle"
        className="bg-card ring-foreground/10 flex scroll-mt-20 flex-col gap-4 rounded-xl p-4 ring-1"
      >
        <h2 className="text-lg font-semibold">{t("Aboneliği düzenle")}</h2>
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
          paymentCardId={subscription.paymentCardId ?? ""}
          cards={cards}
          notes={subscription.notes ?? ""}
          isTrial={subscription.status === "TRIAL"}
          trialEndsAt={
            subscription.trialEndsAt
              ? toIsoDateUtc(subscription.trialEndsAt)
              : ""
          }
          amountKind={subscription.amountKind}
          isMandatory={subscription.isMandatory}
          installmentCount={subscription.installmentCount}
          installmentPaid={subscription.installmentPaid}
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
