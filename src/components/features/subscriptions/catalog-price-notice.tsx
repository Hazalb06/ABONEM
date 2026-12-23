"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { MoneyText } from "@/components/features/money-text";
import { Button } from "@/components/ui/button";
import { applyCatalogPrice } from "@/server/actions/subscription";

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
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function apply() {
    setPending(true);
    const result = await applyCatalogPrice(subscriptionId);
    setPending(false);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success(result.success ?? "Fiyat güncellendi.");
    router.refresh();
  }

  return (
    <div className="bg-muted flex flex-col gap-3 rounded-lg p-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-pretty">
        Bu planın güncel fiyatı{" "}
        <MoneyText
          amountMinor={priceMinor}
          currency={currency as "TRY" | "USD" | "EUR"}
          className="font-medium"
        />{" "}
        ({checkedAt} kontrolü). Kampanyalı ödüyorsan değiştirmen gerekmez.
      </p>
      <Button type="button" disabled={pending} onClick={() => void apply()}>
        {pending ? "Güncelleniyor…" : "Fiyatı güncelle"}
      </Button>
    </div>
  );
}
