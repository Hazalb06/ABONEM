"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  CURRENCIES,
  CURRENCY_LABELS,
  CYCLE_LABELS,
  CYCLES,
  NOTES_MAX_LENGTH,
  PAYMENT_LABELS,
} from "@/lib/subscription";
import { useT } from "@/components/i18n-provider";

export type SubscriptionDetailsValue = {
  startDate: string;
  nextRenewalDate: string;
  billingCycle: (typeof CYCLES)[number];
  currency: (typeof CURRENCIES)[number];
  paymentLabel: string;
  paymentCardId: string;
  notes: string;
  autoRenew: boolean;
  isTrial: boolean;
  trialEndsAt: string;
  priceInput: string;
  planName: string;
  amountKind: "FIXED" | "VARIABLE";
  isMandatory: boolean;
  installmentEnabled: boolean;
  installmentCount: string;
  installmentCurrent: string;
};

type CardOption = {
  id: string;
  name: string;
};

type SubscriptionFieldsProps = {
  value: SubscriptionDetailsValue;
  onChange: (next: SubscriptionDetailsValue) => void;
  showPlanPrice?: boolean;
  focusPrice?: boolean;
  hidePlanName?: boolean;
  cards?: CardOption[];
};

const selectClassName =
  "h-11 w-full rounded-lg border border-input bg-transparent px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function SubscriptionFields({
  value,
  onChange,
  showPlanPrice = false,
  focusPrice = false,
  hidePlanName = false,
  cards = [],
}: SubscriptionFieldsProps) {
  const t = useT();
  const [editingCurrency, setEditingCurrency] = useState(false);

  function patch(partial: Partial<SubscriptionDetailsValue>) {
    onChange({ ...value, ...partial });
  }

  return (
    <div className="flex flex-col gap-4">
      {showPlanPrice ? (
        <>
          {hidePlanName ? null : (
            <div className="flex flex-col gap-2">
              <Label htmlFor="plan-adi">{t("Plan adı")}</Label>
              <Input
                id="plan-adi"
                value={value.planName}
                maxLength={100}
                onChange={(event) => patch({ planName: event.target.value })}
              />
            </div>
          )}
          <div className="flex flex-col gap-2">
            <Label htmlFor="plan-tutar">{t("Tutar")}</Label>
            <Input
              id="plan-tutar"
              inputMode="decimal"
              autoFocus={focusPrice}
              value={value.priceInput}
              onChange={(event) => patch({ priceInput: event.target.value })}
              placeholder="229,99"
            />
            <p className="text-muted-foreground text-sm">
              {t("Tutarı 229,99 gibi yaz. Ücretsiz plan için 0 girebilirsin.")}
            </p>
          </div>
        </>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="baslangic-tarihi">{t("Başlangıç tarihi")}</Label>
          <Input
            id="baslangic-tarihi"
            type="date"
            value={value.startDate}
            onChange={(event) => patch({ startDate: event.target.value })}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="sonraki-odeme">{t("Sonraki ödeme tarihi")}</Label>
          <Input
            id="sonraki-odeme"
            type="date"
            value={value.nextRenewalDate}
            onChange={(event) => patch({ nextRenewalDate: event.target.value })}
          />
          <p className="text-muted-foreground text-sm">
            {t("Boş bırakırsan döngüye göre otomatik hesaplanır.")}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="dongu">{t("Döngü")}</Label>
          <select
            id="dongu"
            className={selectClassName}
            value={value.billingCycle}
            onChange={(event) =>
              patch({
                billingCycle: event.target
                  .value as SubscriptionDetailsValue["billingCycle"],
              })
            }
          >
            {CYCLES.map((cycle) => (
              <option key={cycle} value={cycle}>
                {t(CYCLE_LABELS[cycle])}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          {editingCurrency ? (
            <Label htmlFor="para-birimi">{t("Para birimi")}</Label>
          ) : (
            <p className="text-sm font-medium">{t("Para birimi")}</p>
          )}
          {editingCurrency ? (
            <select
              id="para-birimi"
              className={selectClassName}
              value={value.currency}
              onChange={(event) =>
                patch({
                  currency: event.target
                    .value as SubscriptionDetailsValue["currency"],
                })
              }
            >
              {CURRENCIES.map((currency) => (
                <option key={currency} value={currency}>
                  {t(CURRENCY_LABELS[currency])}
                </option>
              ))}
            </select>
          ) : (
            <div className="flex min-h-11 items-center justify-between gap-3">
              <span>{t(CURRENCY_LABELS[value.currency])}</span>
              <Button
                type="button"
                variant="ghost"
                aria-label={t("Para birimini değiştir")}
                onClick={() => setEditingCurrency(true)}
              >
                {t("Değiştir")}
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="odeme-etiketi">{t("Ödeme etiketi")}</Label>
        <select
          id="odeme-etiketi"
          className={selectClassName}
          value={
            PAYMENT_LABELS.includes(
              value.paymentLabel as (typeof PAYMENT_LABELS)[number],
            )
              ? value.paymentLabel
              : "Diğer"
          }
          onChange={(event) => patch({ paymentLabel: event.target.value })}
        >
          {PAYMENT_LABELS.map((label) => (
            <option key={label} value={label}>
              {t(label)}
            </option>
          ))}
        </select>
        <p className="text-muted-foreground text-sm">
          {t(
            "Kart numarası istenmez. Yalnızca Kredi kartı gibi bir etiket seç.",
          )}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="odeme-karti">{t("Çekildiği kart")}</Label>
        <select
          id="odeme-karti"
          className={selectClassName}
          value={value.paymentCardId}
          onChange={(event) => patch({ paymentCardId: event.target.value })}
        >
          <option value="">{t("Kart seçilmedi")}</option>
          {cards.map((card) => (
            <option key={card.id} value={card.id}>
              {card.name}
            </option>
          ))}
        </select>
        <p className="text-muted-foreground text-sm">
          {t("Kart eklemek için Kartlar sayfasını kullan. Numara istenmez.")}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="abonelik-notu">{t("Not (isteğe bağlı)")}</Label>
        <textarea
          id="abonelik-notu"
          rows={3}
          value={value.notes}
          maxLength={NOTES_MAX_LENGTH}
          onChange={(event) => patch({ notes: event.target.value })}
          placeholder={t("Örneğin: kardeşimle ortak kullanıyoruz")}
          className="border-input focus-visible:border-ring focus-visible:ring-ring/50 w-full rounded-lg border bg-transparent px-3 py-2 text-base outline-none focus-visible:ring-3"
        />
        <p className="text-muted-foreground text-sm">
          {t("Şifre veya kart numarası yazma.")}
        </p>
      </div>

      <label className="flex min-h-11 items-center gap-3 text-sm">
        <input
          type="checkbox"
          checked={value.autoRenew}
          onChange={(event) => patch({ autoRenew: event.target.checked })}
          className="accent-primary size-5"
        />
        {t("Otomatik yenileme")}
      </label>

      <label className="flex min-h-11 items-center gap-3 text-sm">
        <input
          type="checkbox"
          checked={value.isTrial}
          onChange={(event) => patch({ isTrial: event.target.checked })}
          className="accent-primary size-5"
        />
        {t("Ücretsiz deneme")}
      </label>

      {value.isTrial ? (
        <div className="flex flex-col gap-2">
          <Label htmlFor="deneme-bitis">{t("Deneme bitiş tarihi")}</Label>
          <Input
            id="deneme-bitis"
            type="date"
            value={value.trialEndsAt}
            onChange={(event) => patch({ trialEndsAt: event.target.value })}
          />
        </div>
      ) : null}

      <label className="flex min-h-11 items-center gap-3 text-sm">
        <input
          type="checkbox"
          checked={value.amountKind === "VARIABLE"}
          onChange={(event) =>
            patch({ amountKind: event.target.checked ? "VARIABLE" : "FIXED" })
          }
          className="accent-primary size-5"
        />
        {t("Her ay değişen tutar")}
      </label>

      <label className="flex min-h-11 items-center gap-3 text-sm">
        <input
          type="checkbox"
          checked={value.isMandatory}
          onChange={(event) => patch({ isMandatory: event.target.checked })}
          className="accent-primary size-5"
        />
        {t("Zorunlu ödeme (kira, fatura gibi)")}
      </label>

      <label className="flex min-h-11 items-center gap-3 text-sm">
        <input
          type="checkbox"
          checked={value.installmentEnabled}
          onChange={(event) =>
            patch({ installmentEnabled: event.target.checked })
          }
          className="accent-primary size-5"
        />
        {t("Taksitli ödeme")}
      </label>

      {value.installmentEnabled ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="taksit-sayisi">{t("Taksit sayısı")}</Label>
            <Input
              id="taksit-sayisi"
              inputMode="numeric"
              value={value.installmentCount}
              onChange={(event) =>
                patch({ installmentCount: event.target.value })
              }
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="taksit-sira">{t("Kaçıncı taksit")}</Label>
            <Input
              id="taksit-sira"
              inputMode="numeric"
              value={value.installmentCurrent}
              onChange={(event) =>
                patch({ installmentCurrent: event.target.value })
              }
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
