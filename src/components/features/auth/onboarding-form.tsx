"use client";

import { useActionState } from "react";

import {
  saveOnboarding,
  type OnboardingState,
} from "@/server/actions/onboarding";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CURRENCIES, CURRENCY_LABELS } from "@/lib/subscription";
import { useT } from "@/components/i18n-provider";

const initialState: OnboardingState = {};

export function OnboardingForm() {
  const t = useT();
  const [state, action, pending] = useActionState(saveOnboarding, initialState);

  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="para-birimi">{t("Varsayılan para birimi")}</Label>
        <select
          id="para-birimi"
          name="defaultCurrency"
          defaultValue="TRY"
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
        <Label htmlFor="aylik-butce">{t("Aylık bütçe (isteğe bağlı)")}</Label>
        <Input
          id="aylik-butce"
          name="monthlyBudget"
          inputMode="decimal"
          placeholder="1.500,00"
        />
        <p className="text-muted-foreground text-sm">
          {t("Boş bırakabilirsin. Sonra profilden değiştirebilirsin.")}
        </p>
      </div>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">
          {t("Öğrenci misin?")}
        </legend>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["yes", t("Evet")],
              ["no", t("Hayır")],
              ["skip", t("Atla")],
            ] as const
          ).map(([value, label]) => (
            <label
              key={value}
              className="border-input has-checked:border-primary has-checked:bg-primary/10 has-focus-visible:ring-ring/50 flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 text-sm has-focus-visible:ring-3"
            >
              <input
                type="radio"
                name="student"
                value={value}
                defaultChecked={value === "skip"}
                className="accent-primary size-4"
              />
              {label}
            </label>
          ))}
        </div>
        <p className="text-muted-foreground text-sm">
          {t(
            "Öğrenciysen öğrenci planlarını en üstte görürsün. Sonra profilden değiştirebilirsin.",
          )}
        </p>
      </fieldset>
      {state.error ? (
        <p role="alert" className="text-danger text-sm">
          {t(state.error)}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? t("Kaydediliyor…") : t("Ana sayfaya geç")}
      </Button>
    </form>
  );
}
