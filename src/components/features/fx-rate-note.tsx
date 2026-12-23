"use client";

import { formatDate } from "@/lib/format";
import { parseIsoDateUtc } from "@/lib/calc";
import { useT } from "@/components/i18n-provider";

type FxRateNoteProps = {
  missing: boolean;
  stale: boolean;
  dateIso: string | null;
};

export function FxRateNote({ missing, stale, dateIso }: FxRateNoteProps) {
  const t = useT();
  if (missing) {
    return (
      <p role="status" className="text-warning text-sm">
        {t(
          "Kur bilgisi yok. Dövizli tutarların TL karşılığı şu an hesaplanamıyor.",
        )}
      </p>
    );
  }

  if (!stale || !dateIso) {
    return null;
  }

  const date = parseIsoDateUtc(dateIso);
  if (!date) {
    return null;
  }

  return (
    <p role="status" className="text-muted-foreground text-sm">
      {t("Kur: {tarih}", { tarih: formatDate(date, t.locale) })}
    </p>
  );
}
