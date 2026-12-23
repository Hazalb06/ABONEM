"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { MoneyText } from "@/components/features/money-text";
import { Button } from "@/components/ui/button";
import { applyCatalogPrice } from "@/server/actions/subscription";
import { rich } from "@/lib/i18n/rich";
import { useT } from "@/components/i18n-provider";

type CatalogPriceNoticeProps = {
  subscriptionId: string;
  priceMinor: number;
  currency: string;
  checkedAt: string;
};

export function CatalogPriceNotice({
  subscriptionId,
  priceMinor,
  currency,
  checkedAt,
}: CatalogPriceNoticeProps) {
  const t = useT();
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function apply() {
    setPending(true);
    const result = await applyCatalogPrice(subscriptionId);
    setPending(false);

    if (result.error) {
      toast.error(t(result.error));
      return;
    }

    toast.success(t(result.success ?? t("Fiyat güncellendi.")));
    router.refresh();
  }

  return (
    <div className="bg-muted flex flex-col gap-3 rounded-lg p-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-pretty">
        {rich(
          t,
          "Bu planın güncel fiyatı {tutar} ({tarih} kontrolü). Kampanyalı ödüyorsan değiştirmen gerekmez.",
          {
            tutar: (
              <MoneyText
                amountMinor={priceMinor}
                currency={currency}
                className="font-medium"
              />
            ),
            tarih: checkedAt,
          },
        )}
      </p>
      <Button type="button" disabled={pending} onClick={() => void apply()}>
        {pending ? t("Güncelleniyor…") : t("Fiyatı güncelle")}
      </Button>
    </div>
  );
}
