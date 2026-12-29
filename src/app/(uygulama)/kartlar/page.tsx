import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CreditCardIcon } from "lucide-react";

import { CardForm } from "@/components/features/cards/card-form";
import { EmptyState } from "@/components/features/empty-state";
import { PageFallback } from "@/components/features/page-fallback";
import { PageHeader } from "@/components/features/page-header";
import { StatusCue } from "@/components/features/status-cue";
import { cardExpiryState, formatExpiryMonth } from "@/lib/card";
import { listOwnedCards } from "@/server/queries/cards";
import { requireUser } from "@/server/session";
import { getT } from "@/server/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Kartlar") };
}

async function CardsContent() {
  const t = await getT();
  const user = await requireUser();
  const cards = await listOwnedCards(user.id);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("Kartlar")}
        description={t(
          "Hangi ödemenin hangi karttan çekildiğini gör. Kart numarası istenmez.",
        )}
        backHref="/abonelikler"
        backLabel={t("Aboneliklere dön")}
      />
      <section className="bg-card ring-foreground/10 flex flex-col gap-4 rounded-xl p-4 ring-1">
        <h2 className="text-lg font-semibold">{t("Kart ekle")}</h2>
        <CardForm />
      </section>
      {cards.length === 0 ? (
        <EmptyState
          icon={<CreditCardIcon className="size-8" />}
          title={t("Henüz kart yok")}
          description={t(
            "Karta bir ad ve son kullanma ayı yaz. Sonra aboneliği bu karta bağlayabilirsin.",
          )}
        />
      ) : (
        <ul className="grid gap-3">
          {cards.map((card) => {
            const expiry = cardExpiryState(card.expiryMonth);
            return (
              <li key={card.id}>
                <Link
                  href={`/kartlar/${card.id}`}
                  className="bg-card ring-foreground/10 hover:bg-muted focus-visible:ring-ring flex min-h-11 flex-col gap-2 rounded-xl p-4 ring-1 focus-visible:ring-3 focus-visible:outline-none"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium wrap-anywhere">{card.name}</p>
                    <p className="text-muted-foreground text-sm">
                      {t("Son kullanma {ay}", {
                        ay: formatExpiryMonth(card.expiryMonth),
                      })}
                    </p>
                  </div>
                  {expiry === "expired" ? (
                    <StatusCue tone="danger">{t("Kartın süresi dolmuş")}</StatusCue>
                  ) : null}
                  {expiry === "soon" ? (
                    <StatusCue tone="warning">
                      {t("Kartın süresi dolmak üzere")}
                    </StatusCue>
                  ) : null}
                  <p className="text-muted-foreground text-sm">
                    {t("{sayi} bağlı ödeme", {
                      sayi: card.subscriptions.length,
                    })}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default function CardsPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <CardsContent />
    </Suspense>
  );
}
