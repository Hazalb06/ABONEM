"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { saveMoneySound, type SalaryState } from "@/server/actions/salary";
import { useT } from "@/components/i18n-provider";

const initialState: SalaryState = {};

export function MoneySoundToggle({ enabled }: { enabled: boolean }) {
  const t = useT();
  const [state, action, pending] = useActionState(saveMoneySound, initialState);

  return (
    <section className="bg-card ring-foreground/10 flex flex-col gap-3 rounded-xl p-4 ring-1">
      <h2 className="text-lg font-semibold">{t("Para sesi")}</h2>
      <form action={action} className="flex flex-col gap-3">
        <label className="flex min-h-11 items-center gap-3 text-sm">
          <input
            type="checkbox"
            name="playMoneySound"
            defaultChecked={enabled}
            className="accent-primary size-5"
          />
          {t("Abonelik eklenince kısa para sesi çal")}
        </label>
        {state.success ? (
          <p role="status" className="text-success text-sm">
            {t(state.success)}
          </p>
        ) : null}
        <Button type="submit" variant="outline" disabled={pending}>
          {pending ? t("Kaydediliyor…") : t("Ses tercihini kaydet")}
        </Button>
      </form>
    </section>
  );
}
