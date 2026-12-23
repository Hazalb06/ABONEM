"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import { MoneyText } from "@/components/features/money-text";
import { ServiceAvatar } from "@/components/features/service-avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  WEEKDAY_LABELS,
  type CalendarDay,
  type CalendarPayment,
} from "@/lib/calendar";
import { formatDate } from "@/lib/format";
import { cn } from "cn";
import { rich } from "@/lib/i18n/rich";
import { monthYear, weekdayNames, type Translator } from "@/lib/i18n/translate";
import { useT } from "@/components/i18n-provider";

const HEAT_CLASS = {
  0: "bg-card",
  1: "bg-primary/10",
  2: "bg-primary/20",
  3: "bg-primary/30",
  4: "bg-primary/40",
} as const;

type CalendarBoardProps = {
  year: number;
  monthIndex: number;
  prevHref: string;
  nextHref: string;
  days: CalendarDay[];
  list: CalendarPayment[];
  initialDay?: string;
};

export function CalendarBoard({
  year,
  monthIndex,
  prevHref,
  nextHref,
  days,
  list,
  initialDay,
}: CalendarBoardProps) {
  const t = useT();
  const [view, setView] = useState<"liste" | "takvim">("liste");
  const [selectedIso, setSelectedIso] = useState<string | null>(
    initialDay ?? null,
  );

  const selected = useMemo(
    () => days.find((day) => day.dateIso === selectedIso) ?? null,
    [days, selectedIso],
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Link
            href={prevHref}
            className="hover:bg-muted focus-visible:ring-ring inline-flex min-h-11 items-center rounded-lg px-3 text-sm focus-visible:ring-3 focus-visible:outline-none"
          >
            {t("Önceki ay")}
          </Link>
          <h2 className="text-lg font-semibold">
            {monthYear(t.locale, year, monthIndex)}
          </h2>
          <Link
            href={nextHref}
            className="hover:bg-muted focus-visible:ring-ring inline-flex min-h-11 items-center rounded-lg px-3 text-sm focus-visible:ring-3 focus-visible:outline-none"
          >
            {t("Sonraki ay")}
          </Link>
        </div>
        <div className="flex gap-2 md:hidden">
          <Button
            type="button"
            variant={view === "liste" ? "default" : "outline"}
            onClick={() => setView("liste")}
          >
            {t("Liste")}
          </Button>
          <Button
            type="button"
            variant={view === "takvim" ? "default" : "outline"}
            onClick={() => setView("takvim")}
          >
            {t("Takvim")}
          </Button>
        </div>
      </div>

      <div className={cn(view === "liste" ? "block" : "hidden", "md:hidden")}>
        <PaymentList items={list} empty={t("Önümüzdeki günlerde ödeme yok.")} />
      </div>

      <div className={cn(view === "takvim" ? "block" : "hidden", "md:block")}>
        <div
          className="grid grid-cols-7 gap-1"
          role="grid"
          aria-label={t("{ay} ödeme takvimi", {
            ay: monthYear(t.locale, year, monthIndex),
          })}
        >
          {(t.locale === "tr" ? WEEKDAY_LABELS : weekdayNames(t.locale)).map(
            (label) => (
              <div
                key={label}
                className="text-muted-foreground px-1 py-2 text-center text-xs font-medium"
              >
                {label}
              </div>
            ),
          )}
          {days.map((day) => (
            <button
              key={day.dateIso}
              type="button"
              disabled={!day.inMonth}
              onClick={() => setSelectedIso(day.dateIso)}
              aria-current={day.isToday ? "date" : undefined}
              aria-label={dayLabel(t, day)}
              className={cn(
                "focus-visible:ring-ring flex min-h-16 flex-col items-start gap-1 rounded-lg p-1 text-left focus-visible:ring-3 focus-visible:outline-none md:min-h-24 md:p-2",
                day.inMonth
                  ? HEAT_CLASS[day.heat]
                  : "bg-transparent opacity-40",
                day.isToday && "ring-primary ring-2",
              )}
            >
              <span className="text-sm font-medium">{day.day}</span>
              {day.inMonth && day.payments.length > 0 ? (
                <>
                  <span className="flex -space-x-2">
                    {day.payments.slice(0, 3).map((payment) => (
                      <ServiceAvatar
                        key={`${payment.subscriptionId}-${payment.dateIso}`}
                        name={payment.name}
                        brandColor={payment.brandColor ?? undefined}
                        className="ring-card size-6 text-xs ring-2"
                      />
                    ))}
                  </span>
                  <span className="hidden text-xs tabular-nums md:inline">
                    <MoneyText amountMinor={day.totalTryMinor} />
                  </span>
                </>
              ) : null}
            </button>
          ))}
        </div>
        <p className="text-muted-foreground mt-3 text-xs">
          {t(
            "Bugün çerçeveyle işaretli. Yoğun günler daha koyu görünür; tutar yazıyla da durur.",
          )}
        </p>
      </div>

      <div className="hidden md:block">
        <h2 className="mb-3 text-lg font-semibold">{t("Yaklaşan ödemeler")}</h2>
        <PaymentList items={list} empty={t("Önümüzdeki günlerde ödeme yok.")} />
      </div>

      <Dialog
        open={selected !== null && selected.inMonth}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedIso(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {selected
                ? formatDate(
                    new Date(`${selected.dateIso}T00:00:00.000Z`),
                    t.locale,
                  )
                : t("Gün")}
            </DialogTitle>
            <DialogDescription>
              {t("Bu gündeki yenilemeler ve gün toplamı.")}
            </DialogDescription>
          </DialogHeader>
          {selected && selected.payments.length > 0 ? (
            <PaymentList items={selected.payments} empty="" />
          ) : (
            <p className="text-muted-foreground text-sm">
              {t("Bu günde ödeme yok.")}
            </p>
          )}
          {selected && selected.payments.length > 0 ? (
            <p className="font-medium">
              {rich(t, "Gün toplamı: {tutar}", {
                tutar: <MoneyText amountMinor={selected.totalTryMinor} />,
              })}
            </p>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function dayLabel(t: Translator, day: CalendarDay): string {
  if (!day.inMonth) {
    return t("{gun}, bu ayın dışında", { gun: day.day });
  }
  if (day.payments.length === 0) {
    return t("{gun}, ödeme yok", { gun: day.day });
  }
  return t("{gun}, {sayi} ödeme", { gun: day.day, sayi: day.payments.length });
}

function PaymentList({
  items,
  empty,
}: {
  items: CalendarPayment[];
  empty: string;
}) {
  const t = useT();
  if (items.length === 0) {
    return empty ? (
      <p className="text-muted-foreground text-sm">{empty}</p>
    ) : null;
  }

  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => (
        <li key={`${item.subscriptionId}-${item.dateIso}`}>
          <Link
            href={`/abonelikler/${item.subscriptionId}`}
            className="hover:bg-muted focus-visible:ring-ring flex min-h-11 items-center gap-3 rounded-lg p-1 focus-visible:ring-3 focus-visible:outline-none"
          >
            <ServiceAvatar
              name={item.name}
              brandColor={item.brandColor ?? undefined}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{t(item.name)}</p>
              <p className="text-muted-foreground text-sm">
                {formatDate(item.date, t.locale)}
              </p>
            </div>
            <MoneyText
              amountMinor={item.priceMinor}
              currency={item.currency}
              tryMinor={item.currency === "TRY" ? undefined : item.tryMinor}
              className="shrink-0 justify-end font-medium"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
