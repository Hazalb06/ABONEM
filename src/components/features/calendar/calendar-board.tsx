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
  MONTH_LABELS,
  WEEKDAY_LABELS,
  type CalendarDay,
  type CalendarPayment,
} from "@/lib/calendar";
import { formatDate } from "@/lib/format";
import { cn } from "cn";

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
            className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
          >
            Önceki ay
          </Link>
          <h2 className="text-lg font-semibold">
            {MONTH_LABELS[monthIndex]} {year}
          </h2>
          <Link
            href={nextHref}
            className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
          >
            Sonraki ay
          </Link>
        </div>
        <div className="flex gap-2 md:hidden">
          <Button
            type="button"
            variant={view === "liste" ? "default" : "outline"}
            onClick={() => setView("liste")}
          >
            Liste
          </Button>
          <Button
            type="button"
            variant={view === "takvim" ? "default" : "outline"}
            onClick={() => setView("takvim")}
          >
            Takvim
          </Button>
        </div>
      </div>

      <div className={cn(view === "liste" ? "block" : "hidden", "md:hidden")}>
        <PaymentList items={list} empty="Önümüzdeki günlerde ödeme yok." />
      </div>

      <div
        className={cn(
          view === "takvim" ? "block" : "hidden",
          "md:block",
        )}
      >
        <div
          className="grid grid-cols-7 gap-1"
          role="grid"
          aria-label={`${MONTH_LABELS[monthIndex]} ${year} ödeme takvimi`}
        >
          {WEEKDAY_LABELS.map((label) => (
            <div
              key={label}
              className="px-1 py-2 text-center text-xs font-medium text-muted-foreground"
            >
              {label}
            </div>
          ))}
          {days.map((day) => (
            <button
              key={day.dateIso}
              type="button"
              disabled={!day.inMonth}
              onClick={() => setSelectedIso(day.dateIso)}
              aria-current={day.isToday ? "date" : undefined}
              aria-label={dayLabel(day)}
              className={cn(
                "flex min-h-16 flex-col items-start gap-1 rounded-lg p-1 text-left focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none md:min-h-24 md:p-2",
                day.inMonth ? HEAT_CLASS[day.heat] : "bg-transparent opacity-40",
                day.isToday && "ring-2 ring-primary",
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
                        className="size-6 text-xs ring-2 ring-card"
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
        <p className="mt-3 text-xs text-muted-foreground">
          Bugün çerçeveyle işaretli. Yoğun günler daha koyu görünür; tutar yazıyla
          da durur.
        </p>
      </div>

      <div className="hidden md:block">
        <h2 className="mb-3 text-lg font-semibold">Yaklaşan ödemeler</h2>
        <PaymentList items={list} empty="Önümüzdeki günlerde ödeme yok." />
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
              {selected ? formatDate(new Date(`${selected.dateIso}T00:00:00.000Z`)) : "Gün"}
            </DialogTitle>
            <DialogDescription>
              Bu gündeki yenilemeler ve gün toplamı.
            </DialogDescription>
          </DialogHeader>
          {selected && selected.payments.length > 0 ? (
            <PaymentList items={selected.payments} empty="" />
          ) : (
            <p className="text-sm text-muted-foreground">Bu günde ödeme yok.</p>
          )}
          {selected && selected.payments.length > 0 ? (
            <p className="font-medium">
              Gün toplamı: <MoneyText amountMinor={selected.totalTryMinor} />
            </p>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function dayLabel(day: CalendarDay): string {
  if (!day.inMonth) {
    return `${day.day}, bu ayın dışında`;
  }
  if (day.payments.length === 0) {
    return `${day.day}, ödeme yok`;
  }
  return `${day.day}, ${day.payments.length} ödeme`;
}

function PaymentList({
  items,
  empty,
}: {
  items: CalendarPayment[];
  empty: string;
}) {
  if (items.length === 0) {
    return empty ? (
      <p className="text-sm text-muted-foreground">{empty}</p>
    ) : null;
  }

  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => (
        <li key={`${item.subscriptionId}-${item.dateIso}`}>
          <Link
            href={`/abonelikler/${item.subscriptionId}`}
            className="flex min-h-11 items-center gap-3 rounded-lg p-1 hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
          >
            <ServiceAvatar
              name={item.name}
              brandColor={item.brandColor ?? undefined}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{item.name}</p>
              <p className="text-sm text-muted-foreground">
                {formatDate(item.date)}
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
