import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SearchIcon } from "lucide-react";

import { CatalogPriceForm } from "@/components/features/admin/catalog-price-form";
import { EmptyState } from "@/components/features/empty-state";
import { MoneyText } from "@/components/features/money-text";
import { PageFallback } from "@/components/features/page-fallback";
import { PageHeader } from "@/components/features/page-header";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  adminCatalogHref,
  parseAdminCatalogQuery,
} from "@/lib/admin-catalog";
import { CYCLE_LABELS } from "@/lib/subscription";
import { planLabel } from "@/lib/i18n/translate";
import { listAdminCatalogPlans } from "@/server/queries/admin-catalog";
import { requireAdmin } from "@/server/session";
import { getT } from "@/server/i18n";

export async function generateMetadata(): Promise<Metadata> {
  await requireAdmin();
  const t = await getT();
  return { title: t("Katalog yönetimi") };
}

async function CatalogAdminContent({
  searchParams,
}: {
  searchParams: Promise<{ ara?: string; sayfa?: string }>;
}) {
  const t = await getT();
  await requireAdmin();
  const params = parseAdminCatalogQuery(await searchParams);
  const result = await listAdminCatalogPlans(params);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("Katalog yönetimi")}
        description={t(
          "Katalog fiyatını güncelleyince o planı kullananlara kontrol bildirimi gider.",
        )}
        backHref="/profil"
        backLabel={t("Profile dön")}
      />
      <form
        method="get"
        action="/yonetim/katalog"
        className="flex flex-col gap-2 sm:flex-row sm:items-end"
      >
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <Label htmlFor="katalog-ara">{t("Servis veya plan ara")}</Label>
          <Input
            id="katalog-ara"
            name="ara"
            type="search"
            defaultValue={params.query}
            maxLength={80}
          />
        </div>
        <Button type="submit">{t("Ara")}</Button>
      </form>
      <p className="text-muted-foreground text-sm">
        {t("{adet} plan", { adet: result.total })}
      </p>
      {result.plans.length === 0 ? (
        <EmptyState
          icon={<SearchIcon className="size-8" />}
          title={t("Eşleşen plan yok")}
          description={t("Aramayı değiştir veya temizleyip yeniden dene.")}
        />
      ) : (
        <ul className="flex flex-col gap-4">
          {result.plans.map((plan) => (
            <li
              key={plan.id}
              className="bg-card ring-foreground/10 flex flex-col gap-3 rounded-xl p-4 ring-1"
            >
              <div>
                <h2 className="font-medium text-pretty">
                  {plan.serviceName} · {planLabel(t, plan.name)}
                </h2>
                <p className="text-muted-foreground text-sm">
                  {plan.verified ? (
                    <>
                      <MoneyText
                        amountMinor={plan.priceMinor}
                        currency={plan.currency}
                      />{" "}
                      / {t(CYCLE_LABELS[plan.billingCycle])}
                    </>
                  ) : (
                    t("Fiyat yok")
                  )}
                </p>
              </div>
              <CatalogPriceForm
                planId={plan.id}
                priceMinor={plan.priceMinor}
                verified={plan.verified}
              />
            </li>
          ))}
        </ul>
      )}
      {result.pageCount > 1 ? (
        <nav
          aria-label={t("Sayfa {sayfa} / {toplam}", {
            sayfa: result.page,
            toplam: result.pageCount,
          })}
          className="flex flex-wrap items-center justify-between gap-3"
        >
          {result.page > 1 ? (
            <Link
              href={adminCatalogHref(params.query, result.page - 1)}
              className={buttonVariants({ variant: "outline" })}
            >
              {t("Önceki sayfa")}
            </Link>
          ) : (
            <span />
          )}
          <p className="text-sm">
            {t("Sayfa {sayfa} / {toplam}", {
              sayfa: result.page,
              toplam: result.pageCount,
            })}
          </p>
          {result.page < result.pageCount ? (
            <Link
              href={adminCatalogHref(params.query, result.page + 1)}
              className={buttonVariants({ variant: "outline" })}
            >
              {t("Sonraki sayfa")}
            </Link>
          ) : (
            <span />
          )}
        </nav>
      ) : null}
    </div>
  );
}

export default function CatalogAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ ara?: string; sayfa?: string }>;
}) {
  return (
    <Suspense fallback={<PageFallback />}>
      <CatalogAdminContent searchParams={searchParams} />
    </Suspense>
  );
}
