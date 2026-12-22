import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";

import { MoneyText } from "@/components/features/money-text";
import { PageFallback } from "@/components/features/page-fallback";
import { PageHeader } from "@/components/features/page-header";
import { ServiceAvatar } from "@/components/features/service-avatar";
import { EditSubscriptionForm } from "@/components/features/subscriptions/edit-subscription-form";
import { SubscriptionDetailActions } from "@/components/features/subscriptions/subscription-detail-actions";
import { SubscriptionStatusBadge } from "@/components/features/subscriptions/subscription-status-badge";
import { toIsoDateUtc } from "@/lib/calc";
import { formatDate, formatRelative } from "@/lib/format";
import { CYCLE_LABELS } from "@/lib/subscription";
import { getOwnedSubscriptionDetail } from "@/server/queries/subscription";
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
  const subscription = await getOwnedSubscriptionDetail(user.id, id);

  if (!subscription) {
    notFound();
  }

  const name =
    subscription.customName ??
    subscription.service?.name ??
    subscription.planName;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={name}
        description={`${subscription.planName} · sonraki ödeme ${formatRelative(subscription.nextRenewalDate)}`}
      />

      <section className="flex flex-col gap-4 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
        <div className="flex items-start gap-3">
          <ServiceAvatar
            name={name}
            brandColor={subscription.service?.brandColor}
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold">{name}</h2>
              <SubscriptionStatusBadge status={subscription.status} />
            </div>
            <p className="text-sm text-muted-foreground">
              {subscription.planName} · {CYCLE_LABELS[subscription.billingCycle]}
            </p>
          </div>
          <MoneyText
            amountMinor={subscription.priceMinor}
            currency={subscription.currency}
            className="text-lg font-semibold"
          />
        </div>
        <dl className="grid gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-muted-foreground">Başlangıç</dt>
            <dd>{formatDate(subscription.startDate)}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Sonraki ödeme</dt>
            <dd>
              {formatDate(subscription.nextRenewalDate)} (
              {formatRelative(subscription.nextRenewalDate)})
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Ödeme etiketi</dt>
            <dd>{subscription.paymentLabel ?? "Belirtilmedi"}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Otomatik yenileme</dt>
            <dd>{subscription.autoRenew ? "Açık" : "Kapalı"}</dd>
          </div>
        </dl>
        <SubscriptionDetailActions
          id={subscription.id}
          status={subscription.status}
        />
      </section>

      {subscription.service?.cancelUrl || subscription.service?.cancelSteps ? (
        <section className="flex flex-col gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
          <h2 className="text-lg font-semibold">İptal rehberi</h2>
          {subscription.service.cancelSteps ? (
            <p className="text-sm text-pretty">{subscription.service.cancelSteps}</p>
          ) : null}
          {subscription.service.cancelUrl ? (
            <a
              href={subscription.service.cancelUrl}
              target="_blank"
              rel="noreferrer"
              className="text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              İptal sayfasını aç
            </a>
          ) : null}
        </section>
      ) : null}

      {subscription.priceHistory.length > 0 ? (
        <section className="flex flex-col gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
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

      <section className="flex flex-col gap-4 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
        <h2 className="text-lg font-semibold">Düzenle</h2>
        <EditSubscriptionForm
          id={subscription.id}
          serviceId={subscription.serviceId}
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
            subscription.trialEndsAt ? toIsoDateUtc(subscription.trialEndsAt) : ""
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
