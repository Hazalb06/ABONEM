"use client";

import { formatDate } from "@/lib/format";
import { parseIsoDateUtc } from "@/lib/calc";
import type { UsageStripDay } from "@/lib/usage";
import { cn } from "@/lib/utils";
import { useT } from "@/components/i18n-provider";

type UsageStripProps = {
  days: UsageStripDay[];
};

export function UsageStrip({ days }: UsageStripProps) {
  const t = useT();
  const usedCount = days.filter((day) => day.used).length;

  return (
    <section className="bg-card ring-foreground/10 flex flex-col gap-3 rounded-xl p-4 ring-1">
      <div>
        <h2 className="text-lg font-semibold">{t("Son 8 hafta")}</h2>
        <p className="text-muted-foreground mt-1 text-sm">
          {t(
            "Dolu kutular o gün kullandığını gösterir. Bu dönemde {sayi} gün işaretlendi.",
            { sayi: usedCount },
          )}
        </p>
      </div>
      <ol
        className="grid w-fit grid-cols-7 gap-1"
        aria-label={t("Son 8 haftanın kullanım şeridi")}
      >
        {days.map((day) => {
          const date = parseIsoDateUtc(day.iso);
          const label = date
            ? `${formatDate(date, t.locale)}: ${day.used ? t("kullanıldı") : t("kullanılmadı")}`
            : day.iso;

          return (
            <li key={day.iso}>
              <span
                title={label}
                aria-label={label}
                className={cn(
                  "block size-4 rounded-sm",
                  day.used ? "bg-success" : "bg-muted",
                )}
              />
            </li>
          );
        })}
      </ol>
      <p className="text-muted-foreground text-xs">
        {t(
          "Soldan sağa eski günden bugüne. Renk tek başına yeterli olmasın diye her kutunun adı kullanıldı veya kullanılmadı der.",
        )}
      </p>
    </section>
  );
}
