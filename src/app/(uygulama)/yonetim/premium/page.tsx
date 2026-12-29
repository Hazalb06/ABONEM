import type { Metadata } from "next";
import { Suspense } from "react";
import { GiftIcon } from "lucide-react";

import {
  GiftGrantForm,
  GiftLookupForm,
  GiftRevokeDialog,
} from "@/components/features/admin/gift-premium-forms";
import { EmptyState } from "@/components/features/empty-state";
import { PageFallback } from "@/components/features/page-fallback";
import { PageHeader } from "@/components/features/page-header";
import {
  canRevokeAdminGift,
  GIFT_DURATION_LABELS,
  giftLookupSchema,
  type GiftDuration,
} from "@/lib/admin-gift";
import { formatDate } from "@/lib/format";
import { isPaidPremiumActive, isPremiumActive } from "@/lib/premium";
import {
  findUserByEmailForAdmin,
  listGiftPremiums,
} from "@/server/queries/admin-gift";
import { requireAdmin } from "@/server/session";
import { getT } from "@/server/i18n";

export async function generateMetadata(): Promise<Metadata> {
  await requireAdmin();
  const t = await getT();
  return { title: t("Premium yönetimi") };
}

function durationLabel(duration: string): string {
  if (duration in GIFT_DURATION_LABELS) {
    return GIFT_DURATION_LABELS[duration as GiftDuration];
  }
  return duration;
}

async function PremiumAdminContent({
  searchParams,
}: {
  searchParams: Promise<{ eposta?: string }>;
}) {
  const t = await getT();
  await requireAdmin();
  const params = await searchParams;
  const emailQuery = (params.eposta ?? "").trim();
  const parsedEmail = giftLookupSchema.safeParse({ email: emailQuery });
  const [found, list] = await Promise.all([
    parsedEmail.success
      ? findUserByEmailForAdmin(parsedEmail.data.email)
      : Promise.resolve(null),
    listGiftPremiums(),
  ]);
  const searched = emailQuery.length > 0;
  const snapshot = found
    ? {
        plan: found.plan?.plan ?? "FREE",
        status: found.plan?.status ?? "ACTIVE",
        currentPeriodEnd: found.plan?.currentPeriodEnd ?? null,
        provider: found.plan?.provider ?? null,
        providerRef: found.plan?.providerRef ?? null,
        interval: found.plan?.interval ?? null,
        cancelAtPeriodEnd: found.plan?.cancelAtPeriodEnd ?? false,
      }
    : null;
  const paidLocked = snapshot ? isPaidPremiumActive(snapshot) : false;
  const giftActive = snapshot ? canRevokeAdminGift(snapshot) : false;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("Premium yönetimi")}
        description={t(
          "Kayıtlı kullanıcıya hediye Premium ver. Ödemeli Premium'da yalnızca süre uzar.",
        )}
        backHref="/profil"
        backLabel={t("Profile dön")}
      />
      <GiftLookupForm defaultEmail={emailQuery} />
      {searched && !found ? (
        <p role="alert" className="text-danger text-sm">
          {t("Bu e-posta ile kayıtlı kullanıcı yok.")}
        </p>
      ) : null}
      {found && snapshot ? (
        <section className="bg-card ring-foreground/10 flex flex-col gap-4 rounded-xl p-4 ring-1">
          <div>
            <h2 className="font-medium text-pretty">{found.name}</h2>
            <p className="text-muted-foreground text-sm wrap-anywhere">
              {found.email}
            </p>
            <p className="text-sm">
              {isPremiumActive(snapshot)
                ? t("Premium açık")
                : t("Ücretsiz plan")}
              {snapshot.currentPeriodEnd
                ? ` · ${t("Bitiş")}: ${formatDate(snapshot.currentPeriodEnd, t.locale)}`
                : ""}
            </p>
          </div>
          <GiftGrantForm email={found.email} paidLocked={paidLocked} />
          {giftActive ? <GiftRevokeDialog email={found.email} /> : null}
          {paidLocked ? (
            <p className="text-muted-foreground text-sm">
              {t("Ödemeli Premium geri alınamaz.")}
            </p>
          ) : null}
        </section>
      ) : null}

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">{t("Hediye Premiumlar")}</h2>
        {list.plans.length === 0 ? (
          <EmptyState
            icon={<GiftIcon className="size-8" />}
            title={t("Hediye Premium yok")}
            description={t("E-posta ile kullanıcı bulup Premium verebilirsin.")}
          />
        ) : (
          <ul className="flex flex-col gap-3">
            {list.plans.map((plan) => (
              <li
                key={plan.userId}
                className="bg-card ring-foreground/10 flex flex-col gap-1 rounded-xl p-4 ring-1"
              >
                <p className="font-medium wrap-anywhere">{plan.user.email}</p>
                <p className="text-muted-foreground text-sm">
                  {plan.currentPeriodEnd
                    ? t("Bitiş: {tarih}", {
                        tarih: formatDate(plan.currentPeriodEnd, t.locale),
                      })
                    : t("Bitiş yok")}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">{t("Hediye kayıtları")}</h2>
        {list.grants.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            {t("Henüz hediye kaydı yok.")}
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {list.grants.map((grant) => (
              <li
                key={grant.id}
                className="bg-card ring-foreground/10 flex flex-col gap-1 rounded-xl p-4 ring-1"
              >
                <p className="text-sm wrap-anywhere">
                  {t("{alan} kullanıcısına {veren} verdi", {
                    alan: grant.recipient.email,
                    veren: grant.grantedBy?.email ?? t("Silinmiş yönetici"),
                  })}
                </p>
                <p className="text-muted-foreground text-sm">
                  {t(durationLabel(grant.duration))} ·{" "}
                  {formatDate(grant.createdAt, t.locale)} ·{" "}
                  {t("Bitiş: {tarih}", {
                    tarih: formatDate(grant.periodEnd, t.locale),
                  })}
                </p>
                {grant.kind === "EXTEND_PAID" ? (
                  <p className="text-sm">{t("Ödemeli süre uzatıldı")}</p>
                ) : null}
                {grant.revokedAt ? (
                  <p className="text-sm">{t("Geri alındı")}</p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function PremiumAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ eposta?: string }>;
}) {
  return (
    <Suspense fallback={<PageFallback />}>
      <PremiumAdminContent searchParams={searchParams} />
    </Suspense>
  );
}
