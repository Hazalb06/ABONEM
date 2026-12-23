"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { StarIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  FREQUENCY_LABELS,
  USAGE_FREQUENCIES,
  type UsageFrequencyValue,
} from "@/lib/usage";
import { cn } from "@/lib/utils";
import { saveUsageEstimate } from "@/server/actions/usage";
import { useT } from "@/components/i18n-provider";

type UsageEstimateFormProps = {
  subscriptionId: string;
  frequency: UsageFrequencyValue | null;
  importance: number | null;
};

export function UsageEstimateForm({
  subscriptionId,
  frequency,
  importance,
}: UsageEstimateFormProps) {
  const t = useT();
  const router = useRouter();
  const [selectedFrequency, setSelectedFrequency] =
    useState<UsageFrequencyValue>(frequency ?? "MONTHLY_FEW");
  const [selectedImportance, setSelectedImportance] = useState(importance ?? 3);
  const [pending, setPending] = useState(false);

  async function handleSave() {
    setPending(true);
    const result = await saveUsageEstimate({
      subscriptionId,
      frequency: selectedFrequency,
      importance: selectedImportance,
    });
    setPending(false);

    if (result.error) {
      toast.error(t(result.error));
      return;
    }

    toast.success(t(result.success ?? t("Kullanım tercihin kaydedildi.")));
    router.refresh();
  }

  return (
    <section className="bg-card ring-foreground/10 flex flex-col gap-4 rounded-xl p-4 ring-1">
      <div>
        <h2 className="text-lg font-semibold">
          {t("Ne sıklıkla kullanıyorsun?")}
        </h2>
        <p className="text-muted-foreground mt-1 text-sm text-pretty">
          {t(
            "Bunu, her gün işaretlemesen de kullanım başı maliyeti hesaplamak için soruyoruz. İlk 30 günden sonra gerçek kayıtların tahminin yerini alır.",
          )}
        </p>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="sr-only">{t("Kullanım sıklığı")}</legend>
        <div className="flex flex-wrap gap-2">
          {USAGE_FREQUENCIES.map((value) => {
            const selected = selectedFrequency === value;
            return (
              <Button
                key={value}
                type="button"
                variant={selected ? "default" : "outline"}
                aria-pressed={selected}
                onClick={() => setSelectedFrequency(value)}
              >
                {t(FREQUENCY_LABELS[value])}
              </Button>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-col gap-2">
        <Label id="onem-etiket">
          {t("Bu abonelik senin için ne kadar önemli?")}
        </Label>
        <div
          className="flex flex-wrap gap-1"
          role="radiogroup"
          aria-labelledby="onem-etiket"
        >
          {[1, 2, 3, 4, 5].map((value) => {
            const selected = selectedImportance >= value;
            return (
              <Button
                key={value}
                type="button"
                variant="ghost"
                size="icon"
                role="radio"
                aria-checked={selectedImportance === value}
                aria-label={t("{sayi} yıldız", { sayi: value })}
                onClick={() => setSelectedImportance(value)}
              >
                <StarIcon
                  className={cn(
                    "size-5",
                    selected
                      ? "fill-warning text-warning"
                      : "text-muted-foreground",
                  )}
                />
              </Button>
            );
          })}
        </div>
        <p className="text-muted-foreground text-sm">
          {t("Önem derecesi: {sayi} / 5", { sayi: selectedImportance })}
        </p>
      </div>

      <Button
        type="button"
        disabled={pending}
        onClick={() => void handleSave()}
      >
        {t("Kaydet")}
      </Button>
    </section>
  );
}
