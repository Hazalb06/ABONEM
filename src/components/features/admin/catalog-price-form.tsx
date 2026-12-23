"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatPriceInput } from "@/lib/subscription";
import {
  updateCatalogPlanPrice,
  type AdminCatalogState,
} from "@/server/actions/admin-catalog";
import { useT } from "@/components/i18n-provider";

const initialState: AdminCatalogState = {};

export function CatalogPriceForm({
  planId,
  priceMinor,
}: {
  planId: string;
  priceMinor: number;
}) {
  const t = useT();
  const [state, action, pending] = useActionState(
    updateCatalogPlanPrice,
    initialState,
  );

  return (
    <form action={action} className="flex flex-col gap-2 sm:flex-row sm:items-end">
      <input type="hidden" name="planId" value={planId} />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Label htmlFor={`plan-fiyat-${planId}`}>{t("Yeni fiyat")}</Label>
        <Input
          id={`plan-fiyat-${planId}`}
          name="price"
          inputMode="decimal"
          defaultValue={formatPriceInput(priceMinor)}
        />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? t("Kaydediliyor…") : t("Güncelle")}
      </Button>
      {state.error ? (
        <p role="alert" className="text-danger text-sm sm:basis-full">
          {t(state.error)}
        </p>
      ) : null}
      {state.success ? (
        <p role="status" className="text-success text-sm sm:basis-full">
          {t(state.success)}
        </p>
      ) : null}
    </form>
  );
}
