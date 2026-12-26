"use client";

import { MoneyText } from "@/components/features/money-text";
import type { ReasonPart } from "@/lib/value";
import { useT } from "@/components/i18n-provider";

export function ReasonText({ reason }: { reason: ReasonPart }) {
  const t = useT();

  switch (reason.kind) {
    case "free":
      return <span>{t("Ücretsiz abonelik, tutmanı öneririm.")}</span>;
    case "trial":
      return <span>{t("Deneme bitmeden karar ver.")}</span>;
    case "no-usage":
      return (
        <span>{t("Kullanım bilgisi girilmediği için iptal önerilmez.")}</span>
      );
    case "unused":
      return <span>{t("30 gündür kullanılmadı.")}</span>;
    case "never-used":
      return <span>{t("Bu ay hiç kullanılmadı")}</span>;
    case "low-score":
      return (
        <span>
          {t("Değer skoru {skor}. İptal etmeyi düşünebilirsin.", {
            skor: reason.score,
          })}
        </span>
      );
    case "keep":
      return (
        <span>
          {t("Değer skoru {skor}. Karar senin.", { skor: reason.score })}
        </span>
      );
    case "on-demand":
      return (
        <span>
          {t("Otomatik yenilemeyi kapatıp gerektiğinde açabilirsin.")}
        </span>
      );
    case "share":
      return (
        <span className="inline-flex flex-wrap items-center gap-1">
          {t("Bireysel")}
          <MoneyText amountMinor={reason.individualMinor} />
          {t("iken aile planında kişi başı")}
          <MoneyText amountMinor={reason.familyPerPersonMinor} />
          {t("olur ({kisi} kişi).", { kisi: reason.members })}
        </span>
      );
    case "uses":
      return (
        <span className="inline-flex flex-wrap items-center gap-1">
          {reason.costPerUseMinor === null
            ? t("Ayda {adet} kez kullanıyorsun.", { adet: reason.count })
            : t("Ayda {adet} kez kullanıyorsun, kullanım başı", {
                adet: reason.count,
              })}
          {reason.costPerUseMinor === null ? null : (
            <MoneyText amountMinor={reason.costPerUseMinor} />
          )}
        </span>
      );
    case "yearly":
      return (
        <span className="inline-flex flex-wrap items-center gap-1">
          {t("Yıllık plana geçersen ayda")}
          <MoneyText amountMinor={reason.saveMinor} />
          {t("tasarruf edebilirsin.")}
        </span>
      );
  }
}
