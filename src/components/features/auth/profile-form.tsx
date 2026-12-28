"use client";

import { useActionState } from "react";

import { ThemePreference } from "@/components/features/auth/theme-preference";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CurrencyCode } from "@/lib/calc";
import { updateProfile, type ProfileState } from "@/server/actions/profile";
import { LanguageSelect } from "@/components/features/language-select";
import { CURRENCIES, CURRENCY_LABELS } from "@/lib/subscription";
import { useT } from "@/components/i18n-provider";

type ProfileFormProps = {
  name: string;
  email: string;
  defaultCurrency: CurrencyCode;
  monthlyBudget: string;
  notifyRenewals: boolean;
  notifyPriceChanges: boolean;
  notifyEmail: boolean;
  reminderDaysBefore: number;
  isStudent: boolean;
  countOwnShareOnly: boolean;
};

const initialState: ProfileState = {};

export function ProfileForm({
  name,
  email,
  defaultCurrency,
  monthlyBudget,
  notifyRenewals,
  notifyPriceChanges,
  notifyEmail,
  reminderDaysBefore,
  isStudent,
  countOwnShareOnly,
}: ProfileFormProps) {
  const t = useT();
  const [state, action, pending] = useActionState(updateProfile, initialState);

  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="profil-ad">{t("Ad")}</Label>
        <Input
          id="profil-ad"
          name="name"
          defaultValue={name}
          autoComplete="name"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="profil-eposta">{t("E-posta")}</Label>
        <Input id="profil-eposta" value={email} readOnly className="bg-muted" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="profil-para">{t("Para birimi")}</Label>
        <select
          id="profil-para"
          name="defaultCurrency"
          defaultValue={defaultCurrency}
          className="border-input focus-visible:border-ring focus-visible:ring-ring/50 h-11 w-full rounded-lg border bg-transparent px-3 text-base outline-none focus-visible:ring-3"
        >
          {CURRENCIES.map((currency) => (
            <option key={currency} value={currency}>
              {t(CURRENCY_LABELS[currency])}
            </option>
          ))}
        </select>
        <p className="text-muted-foreground text-sm">
          {t("Toplamlar ve bütçen bu para biriminde gösterilir.")}
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="profil-butce">{t("Aylık bütçe")}</Label>
        <Input
          id="profil-butce"
          name="monthlyBudget"
          defaultValue={monthlyBudget}
          inputMode="decimal"
        />
        <p className="text-muted-foreground text-sm">
          {t("Boş veya 0 yazarsan bütçe uyarısı kapanır.")}
        </p>
      </div>
      <label className="flex min-h-11 items-center gap-3 text-sm">
        <input
          type="checkbox"
          name="isStudent"
          defaultChecked={isStudent}
          className="accent-primary size-5"
        />
        {t("Öğrenciyim, öğrenci planlarını öne çıkar")}
      </label>
      <label className="flex min-h-11 items-center gap-3 text-sm">
        <input
          type="checkbox"
          name="countOwnShareOnly"
          defaultChecked={countOwnShareOnly}
          className="accent-primary size-5"
        />
        {t("Toplamlarda yalnızca kendi payımı say")}
      </label>
      <fieldset className="flex flex-col gap-3">
        <legend className="text-sm font-medium">
          {t("Bildirim tercihleri")}
        </legend>
        <label className="flex min-h-11 items-center gap-3 text-sm">
          <input
            type="checkbox"
            name="notifyRenewals"
            defaultChecked={notifyRenewals}
            className="accent-primary size-5"
          />
          {t("Yenileme hatırlatmaları")}
        </label>
        <label className="flex min-h-11 items-center gap-3 text-sm">
          <input
            type="checkbox"
            name="notifyPriceChanges"
            defaultChecked={notifyPriceChanges}
            className="accent-primary size-5"
          />
          {t("Fiyat değişikliği bildirimleri")}
        </label>
        <label className="flex min-h-11 items-center gap-3 text-sm">
          <input
            type="checkbox"
            name="notifyEmail"
            defaultChecked={notifyEmail}
            className="accent-primary size-5"
          />
          {t("E-posta bildirimleri")}
        </label>
        <div className="flex flex-col gap-2">
          <Label htmlFor="hatirlatma-gun">
            {t("Kaç gün önce hatırlatılsın")}
          </Label>
          <select
            id="hatirlatma-gun"
            name="reminderDaysBefore"
            defaultValue={
              reminderDaysBefore === 1 ||
              reminderDaysBefore === 3 ||
              reminderDaysBefore === 7
                ? reminderDaysBefore
                : 3
            }
            className="border-input focus-visible:border-ring focus-visible:ring-ring/50 h-11 w-full rounded-lg border bg-transparent px-3 text-base outline-none focus-visible:ring-3"
          >
            <option value={1}>{t("1 gün önce")}</option>
            <option value={3}>{t("3 gün önce")}</option>
            <option value={7}>{t("7 gün önce")}</option>
          </select>
        </div>
      </fieldset>
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">{t("Dil")}</p>
        <LanguageSelect />
        <p className="text-muted-foreground text-sm">
          {t("Bildirimler ve e-postalar da bu dilde gelir.")}
        </p>
      </div>
      <ThemePreference />
      {state.error ? (
        <p role="alert" className="text-danger text-sm">
          {t(state.error)}
        </p>
      ) : null}
      {state.success ? (
        <p role="status" className="text-success text-sm">
          {t(state.success)}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? t("Kaydediliyor…") : t("Kaydet")}
      </Button>
    </form>
  );
}
