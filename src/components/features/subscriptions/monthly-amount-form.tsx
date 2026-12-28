"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatPriceInput, parsePriceInput } from "@/lib/subscription";
import { saveMonthlyAmount } from "@/server/actions/subscription";
import { useT } from "@/components/i18n-provider";

type MonthlyAmountFormProps = {
  subscriptionId: string;
  amountMinor: number;
  estimated: boolean;
};

export function MonthlyAmountForm({
  subscriptionId,
  amountMinor,
  estimated,
}: MonthlyAmountFormProps) {
  const t = useT();
  const router = useRouter();
  const [priceInput, setPriceInput] = useState(formatPriceInput(amountMinor));
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit() {
    const parsed = parsePriceInput(priceInput);
    if (parsed === null) {
      setError(t("Tutarı 229,99 gibi yaz."));
      return;
    }

    setPending(true);
    setError(null);
    const result = await saveMonthlyAmount({
      subscriptionId,
      amountMinor: parsed,
    });
    setPending(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    toast.success(t(result.success ?? t("Bu ayın tutarı kaydedildi.")));
    router.refresh();
  }

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="bu-ay-tutar">{t("Bu ayın tutarı")}</Label>
        <Input
          id="bu-ay-tutar"
          inputMode="decimal"
          value={priceInput}
          onChange={(event) => setPriceInput(event.target.value)}
        />
        {estimated ? (
          <p className="text-muted-foreground text-sm">
            {t("Bu ayın tutarı henüz girilmedi. Son tutar tahmini gösteriliyor.")}
          </p>
        ) : null}
      </div>
      {error ? (
        <p role="alert" className="text-danger text-sm">
          {t(error)}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? t("Kaydediliyor…") : t("Bu ayın tutarını kaydet")}
      </Button>
    </form>
  );
}
