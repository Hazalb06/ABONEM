"use client";

import { useActionState, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  canSaveCatalogPrice,
  catalogPriceInputDefault,
} from "@/lib/admin-catalog";
import {
  updateCatalogPlanPrice,
  type AdminCatalogState,
} from "@/server/actions/admin-catalog";
import { useT } from "@/components/i18n-provider";

const initialState: AdminCatalogState = {};

export function CatalogPriceForm({
  planId,
  priceMinor,
  verified,
}: {
  planId: string;
  priceMinor: number;
  verified: boolean;
}) {
  const t = useT();
  const [price, setPrice] = useState(() =>
    catalogPriceInputDefault(priceMinor, verified),
  );
  const [state, action, pending] = useActionState(
    updateCatalogPlanPrice,
    initialState,
  );
  const canSave = canSaveCatalogPrice(price);

  return (
    <form action={action} className="flex flex-col gap-2 sm:flex-row sm:items-end">
      <input type="hidden" name="planId" value={planId} />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Label htmlFor={`plan-fiyat-${planId}`}>{t("Yeni fiyat")}</Label>
        <Input
          id={`plan-fiyat-${planId}`}
          name="price"
          inputMode="decimal"
          required
          value={price}
          onChange={(event) => setPrice(event.target.value)}
        />
      </div>
      <Button type="submit" disabled={pending || !canSave}>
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
