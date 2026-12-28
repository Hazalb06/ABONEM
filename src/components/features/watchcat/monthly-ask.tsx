"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { MoneyText } from "@/components/features/money-text";
import { ServiceAvatar } from "@/components/features/service-avatar";
import { Button } from "@/components/ui/button";
import { answerMonthlyUsage } from "@/server/actions/watchcat";
import type { MonthlyAskItem } from "@/server/queries/watchcat";
import { useT } from "@/components/i18n-provider";

export function MonthlyAsk({
  items,
  wastedMinor,
}: {
  items: MonthlyAskItem[];
  wastedMinor: number;
}) {
  const t = useT();
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const current = items[0];

  if (!current && wastedMinor <= 0) {
    return null;
  }

  async function answer(opened: boolean) {
    if (!current) {
      return;
    }
    setPendingId(current.id);
    const result = await answerMonthlyUsage({
      subscriptionId: current.id,
      opened,
    });
    setPendingId(null);
    if (result.error) {
      toast.error(t(result.error));
      return;
    }
    toast.success(t(result.success ?? "Cevabın kaydedildi."));
    router.refresh();
  }

  return (
    <section className="bg-card ring-foreground/10 rounded-xl p-4 ring-1">
      <h2 className="text-lg font-semibold">{t("Bekçi kedi")}</h2>
      {current ? (
        <>
          <p className="mt-2 text-pretty">
            {t("Bu ay {ad} uygulamasını hiç açtın mı?", { ad: current.name })}
          </p>
          <div className="mt-3 flex items-center gap-3">
            <ServiceAvatar
              name={current.name}
              brandColor={current.brandColor ?? undefined}
            />
            <p className="text-muted-foreground text-sm">
              {t("Cevabın yalnızca bu ay için sorulur.")}
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              type="button"
              className="min-h-11"
              disabled={pendingId === current.id}
              onClick={() => void answer(true)}
            >
              {t("Evet, açtım")}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="min-h-11"
              disabled={pendingId === current.id}
              onClick={() => void answer(false)}
            >
              {t("Hayır, açmadım")}
            </Button>
          </div>
        </>
      ) : (
        <p className="text-muted-foreground mt-2 text-sm">
          {t("Bu ayın soruları bitti.")}
        </p>
      )}
      {wastedMinor > 0 ? (
        <p className="text-danger mt-4 text-sm text-pretty">
          {t("Bu ay boşa giden para:")}{" "}
          <MoneyText amountMinor={wastedMinor} />
        </p>
      ) : null}
    </section>
  );
}
