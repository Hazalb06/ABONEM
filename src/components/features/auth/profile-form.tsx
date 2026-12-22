"use client";

import { useActionState } from "react";

import { ThemePreference } from "@/components/features/auth/theme-preference";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateProfile, type ProfileState } from "@/server/actions/profile";

type ProfileFormProps = {
  name: string;
  email: string;
  defaultCurrency: "TRY" | "USD" | "EUR";
  monthlyBudget: string;
  notifyRenewals: boolean;
  notifyPriceChanges: boolean;
  notifyEmail: boolean;
  reminderDaysBefore: number;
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
}: ProfileFormProps) {
  const [state, action, pending] = useActionState(updateProfile, initialState);

  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="profil-ad">Ad</Label>
        <Input id="profil-ad" name="name" defaultValue={name} autoComplete="name" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="profil-eposta">E-posta</Label>
        <Input
          id="profil-eposta"
          value={email}
          readOnly
          className="bg-muted"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="profil-para">Para birimi</Label>
        <select
          id="profil-para"
          name="defaultCurrency"
          defaultValue={defaultCurrency}
          className="h-11 w-full rounded-lg border border-input bg-transparent px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <option value="TRY">Türk lirası (₺)</option>
          <option value="USD">ABD doları ($)</option>
          <option value="EUR">Euro (€)</option>
        </select>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="profil-butce">Aylık bütçe</Label>
        <Input
          id="profil-butce"
          name="monthlyBudget"
          defaultValue={monthlyBudget}
          inputMode="decimal"
        />
      </div>
      <fieldset className="flex flex-col gap-3">
        <legend className="text-sm font-medium">Bildirim tercihleri</legend>
        <label className="flex min-h-11 items-center gap-3 text-sm">
          <input
            type="checkbox"
            name="notifyRenewals"
            defaultChecked={notifyRenewals}
            className="size-5 accent-primary"
          />
          Yenileme hatırlatmaları
        </label>
        <label className="flex min-h-11 items-center gap-3 text-sm">
          <input
            type="checkbox"
            name="notifyPriceChanges"
            defaultChecked={notifyPriceChanges}
            className="size-5 accent-primary"
          />
          Fiyat değişikliği bildirimleri
        </label>
        <label className="flex min-h-11 items-center gap-3 text-sm">
          <input
            type="checkbox"
            name="notifyEmail"
            defaultChecked={notifyEmail}
            className="size-5 accent-primary"
          />
          E-posta bildirimleri
        </label>
        <div className="flex flex-col gap-2">
          <Label htmlFor="hatirlatma-gun">Kaç gün önce hatırlatılsın</Label>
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
            className="h-11 w-full rounded-lg border border-input bg-transparent px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value={1}>1 gün önce</option>
            <option value={3}>3 gün önce</option>
            <option value={7}>7 gün önce</option>
          </select>
        </div>
      </fieldset>
      <ThemePreference />
      {state.error ? (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p role="status" className="text-sm text-success">
          {state.success}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Kaydediliyor…" : "Kaydet"}
      </Button>
    </form>
  );
}
