"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  deleteMonthlySalary,
  saveMonthlySalary,
  type SalaryState,
} from "@/server/actions/salary";
import { useT } from "@/components/i18n-provider";

const initialState: SalaryState = {};

export function SalaryForm({ salaryInput }: { salaryInput: string }) {
  const t = useT();
  const router = useRouter();
  const [state, action, pending] = useActionState(
    saveMonthlySalary,
    initialState,
  );

  return (
    <section className="bg-card ring-foreground/10 flex flex-col gap-3 rounded-xl p-4 ring-1">
      <h2 className="text-lg font-semibold">{t("Maaş")}</h2>
      <p className="text-muted-foreground text-sm text-pretty">
        {t(
          "İsteğe bağlı. Girersen aboneliklerin kaç saatlik emeğine mal olduğunu gösteririm. Maaşın yalnızca sana görünür.",
        )}
      </p>
      <form key={salaryInput} action={action} className="flex flex-col gap-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor="profil-maas">{t("Aylık maaş")}</Label>
          <Input
            id="profil-maas"
            name="monthlySalary"
            defaultValue={salaryInput}
            inputMode="decimal"
            autoComplete="off"
          />
        </div>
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
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={pending}>
            {pending ? t("Kaydediliyor…") : t("Maaşı kaydet")}
          </Button>
          {salaryInput ? (
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => {
                void deleteMonthlySalary().then(() => {
                  router.refresh();
                });
              }}
            >
              {t("Maaşı sil")}
            </Button>
          ) : null}
        </div>
      </form>
    </section>
  );
}
