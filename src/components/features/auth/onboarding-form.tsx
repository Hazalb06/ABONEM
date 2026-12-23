"use client";

import { useActionState } from "react";

import { saveOnboarding, type OnboardingState } from "@/server/actions/onboarding";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: OnboardingState = {};

export function OnboardingForm() {
  const [state, action, pending] = useActionState(saveOnboarding, initialState);

  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="para-birimi">Varsayılan para birimi</Label>
        <select
          id="para-birimi"
          name="defaultCurrency"
          defaultValue="TRY"
          className="h-11 w-full rounded-lg border border-input bg-transparent px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <option value="TRY">Türk lirası (₺)</option>
          <option value="USD">ABD doları ($)</option>
          <option value="EUR">Euro (€)</option>
        </select>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="aylik-butce">Aylık bütçe (isteğe bağlı)</Label>
        <Input
          id="aylik-butce"
          name="monthlyBudget"
          inputMode="decimal"
          placeholder="1.500,00"
        />
        <p className="text-sm text-muted-foreground">
          Boş bırakabilirsin. Sonra profilden değiştirebilirsin.
        </p>
      </div>
      {state.error ? (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Kaydediliyor…" : "Ana sayfaya geç"}
      </Button>
    </form>
  );
}
