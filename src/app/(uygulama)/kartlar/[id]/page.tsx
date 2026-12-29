import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { CardDeleteButton } from "@/components/features/cards/card-delete-button";
import { CardForm } from "@/components/features/cards/card-form";
import { PageFallback } from "@/components/features/page-fallback";
import { PageHeader } from "@/components/features/page-header";
import { ServiceAvatar } from "@/components/features/service-avatar";
import { StatusCue } from "@/components/features/status-cue";
import { cardExpiryState, formatExpiryMonth } from "@/lib/card";
import { getOwnedCard } from "@/server/queries/cards";
import { requireUser } from "@/server/session";
import { getT } from "@/server/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Kart") };
}

async function CardDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const t = await getT();
  const user = await requireUser();
  const { id } = await params;
  const card = await getOwnedCard(user.id, id);
  if (!card) {
    notFound();
  }

  const expiry = cardExpiryState(card.expiryMonth);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={card.name}
        description={t("Son kullanma {ay}", {
          ay: formatExpiryMonth(card.expiryMonth),
        })}
        backHref="/kartlar"
        backLabel={t("Kartlara dön")}
      />
      {expiry === "expired" ? (
        <StatusCue tone="danger">{t("Kartın süresi dolmuş")}</StatusCue>
      ) : null}
      {expiry === "soon" ? (
        <StatusCue tone="warning">{t("Kartın süresi dolmak üzere")}</StatusCue>
      ) : null}

      <section className="bg-card ring-foreground/10 flex flex-col gap-3 rounded-xl p-4 ring-1">
        <h2 className="text-lg font-semibold">{t("Bağlı ödemeler")}</h2>
        {card.subscriptions.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            {t("Bu karta bağlı ödeme yok.")}
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {card.subscriptions.map((item) => {
              const name = item.customName ?? item.service?.name ?? item.planName;
              return (
                <li key={item.id}>
                  <Link
                    href={`/abonelikler/${item.id}`}
                    className="hover:bg-muted focus-visible:ring-ring flex min-h-11 items-center gap-3 rounded-lg p-1 focus-visible:ring-3 focus-visible:outline-none"
                  >
                    <ServiceAvatar
                      name={name}
                      brandColor={item.service?.brandColor}
                    />
                    <span className="min-w-0 wrap-anywhere">{name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="bg-card ring-foreground/10 flex flex-col gap-4 rounded-xl p-4 ring-1">
        <h2 className="text-lg font-semibold">{t("Kartı düzenle")}</h2>
        <CardForm
          id={card.id}
          name={card.name}
          expiryMonth={card.expiryMonth}
        />
        <CardDeleteButton id={card.id} />
      </section>
    </div>
  );
}

export default function CardDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PageFallback />}>
      <CardDetailContent params={params} />
    </Suspense>
  );
}
