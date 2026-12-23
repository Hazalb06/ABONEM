"use client";

import { useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { CatalogCategory } from "@/server/queries/catalog";
import { useT } from "@/components/i18n-provider";

const STATUS_FILTERS = [
  { value: "", label: "Tümü" },
  { value: "ACTIVE", label: "Aktif" },
  { value: "TRIAL", label: "Deneme" },
  { value: "PAUSED", label: "Durduruldu" },
  { value: "CANCELLED", label: "İptal" },
] as const;

const SORTS = [
  { value: "tarih", label: "Tarih" },
  { value: "tutar", label: "Tutar" },
  { value: "ad", label: "Ad" },
] as const;

export function SubscriptionFilters({
  categories,
}: {
  categories: CatalogCategory[];
}) {
  const t = useT();
  const searchParams = useSearchParams();
  const status = searchParams.get("durum") ?? "";
  const sort = searchParams.get("sirala") ?? "tarih";
  const category = searchParams.get("kategori") ?? "";

  function update(next: {
    durum?: string;
    sirala?: string;
    kategori?: string;
  }) {
    const params = new URLSearchParams(searchParams.toString());
    const durum = next.durum ?? status;
    const sirala = next.sirala ?? sort;
    const kategori = next.kategori ?? category;

    if (durum) {
      params.set("durum", durum);
    } else {
      params.delete("durum");
    }

    if (sirala && sirala !== "tarih") {
      params.set("sirala", sirala);
    } else {
      params.delete("sirala");
    }

    if (kategori) {
      params.set("kategori", kategori);
    } else {
      params.delete("kategori");
    }

    const query = params.toString();
    // Liste zaten sayfada; sunucuya gitmeden anında süzülür.
    window.history.replaceState(
      null,
      "",
      query ? `/abonelikler?${query}` : "/abonelikler",
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label={t("Durum filtresi")}
      >
        {STATUS_FILTERS.map((item) => (
          <Button
            key={item.label}
            type="button"
            variant={status === item.value ? "default" : "outline"}
            aria-pressed={status === item.value}
            onClick={() => update({ durum: item.value })}
          >
            {t(item.label)}
          </Button>
        ))}
      </div>
      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label={t("Kategori filtresi")}
      >
        <Button
          type="button"
          variant={category === "" ? "default" : "outline"}
          aria-pressed={category === ""}
          onClick={() => update({ kategori: "" })}
        >
          {t("Tüm kategoriler")}
        </Button>
        {categories.map((item) => (
          <Button
            key={item.slug}
            type="button"
            variant={category === item.slug ? "default" : "outline"}
            aria-pressed={category === item.slug}
            onClick={() => update({ kategori: item.slug })}
          >
            {t(item.name)}
          </Button>
        ))}
      </div>
      <div className="flex max-w-xs flex-col gap-2">
        <Label htmlFor="siralama">{t("Sıralama")}</Label>
        <select
          id="siralama"
          className="border-input focus-visible:border-ring focus-visible:ring-ring/50 h-11 w-full rounded-lg border bg-transparent px-3 text-base outline-none focus-visible:ring-3"
          value={sort}
          onChange={(event) => update({ sirala: event.target.value })}
        >
          {SORTS.map((item) => (
            <option key={item.value} value={item.value}>
              {t(item.label)}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
