"use client";

import Link from "next/link";
import { WalletIcon } from "lucide-react";

import { EmptyState } from "@/components/features/empty-state";
import { ServiceAvatar } from "@/components/features/service-avatar";
import { buttonVariants } from "@/components/ui/button";
import type { CatalogService } from "@/server/queries/catalog";
import { useT } from "@/components/i18n-provider";

type WelcomePanelProps = {
  services: CatalogService[];
};

export function WelcomePanel({ services }: WelcomePanelProps) {
  const t = useT();
  return (
    <div className="flex flex-col gap-6">
      <EmptyState
        icon={<WalletIcon className="size-8" />}
        title={t("3 aboneliğini ekle, harcamanı gör")}
        description={t(
          "Popüler bir servisle başla. Aylık toplamın ana sayfada hemen belirir.",
        )}
        action={
          <Link href="/abonelikler/ekle" className={buttonVariants()}>
            {t("Abonelik ekle")}
          </Link>
        }
      />
      {services.length > 0 ? (
        <section aria-labelledby="populer-baslik">
          <h2 id="populer-baslik" className="text-lg font-semibold">
            {t("Popüler servisler")}
          </h2>
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {services.map((service) => (
              <li key={service.id}>
                <Link
                  href="/abonelikler/ekle"
                  className="bg-card ring-foreground/10 hover:bg-muted focus-visible:ring-ring flex min-h-11 items-center gap-3 rounded-xl p-3 ring-1 focus-visible:ring-3 focus-visible:outline-none"
                >
                  <ServiceAvatar
                    name={service.name}
                    brandColor={service.brandColor}
                  />
                  <span className="min-w-0 truncate text-sm font-medium">
                    {service.name}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
