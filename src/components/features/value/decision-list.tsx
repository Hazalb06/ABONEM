"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { DecisionBadge } from "@/components/features/value/decision-badge";
import { ReasonText } from "@/components/features/value/reason-text";
import { MoneyText } from "@/components/features/money-text";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { valueShareSetupHref, type SubscriptionValue } from "@/lib/value";
import { applyValueDecision } from "@/server/actions/value";
import { useT } from "@/components/i18n-provider";

const IGNORE_KEY = "abonem-value-ignored";
const EMPTY_IGNORED: string[] = [];
const ignoreListeners = new Set<() => void>();
let cachedIgnoredRaw: string | null = null;
let cachedIgnored: string[] = EMPTY_IGNORED;

function readIgnored(): string[] {
  if (typeof window === "undefined") {
    return EMPTY_IGNORED;
  }
  try {
    const raw = window.localStorage.getItem(IGNORE_KEY);
    if (raw === cachedIgnoredRaw) {
      return cachedIgnored;
    }
    cachedIgnoredRaw = raw;
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    cachedIgnored = Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : EMPTY_IGNORED;
    return cachedIgnored;
  } catch {
    return EMPTY_IGNORED;
  }
}

function subscribeIgnored(onStoreChange: () => void) {
  ignoreListeners.add(onStoreChange);
  return () => {
    ignoreListeners.delete(onStoreChange);
  };
}

function writeIgnored(next: string[]) {
  window.localStorage.setItem(IGNORE_KEY, JSON.stringify(next));
  for (const listener of ignoreListeners) {
    listener();
  }
}

function ignoreId(item: SubscriptionValue): string {
  return `${item.id}:${item.decision}:${item.yearlyOffer?.planName ?? ""}`;
}

export function DecisionList({
  items,
  cancelLinks,
}: {
  items: SubscriptionValue[];
  cancelLinks: Record<string, boolean>;
}) {
  const t = useT();
  const router = useRouter();
  const ignored = useSyncExternalStore(
    subscribeIgnored,
    readIgnored,
    () => EMPTY_IGNORED,
  );
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const visible = useMemo(
    () => items.filter((item) => !ignored.includes(ignoreId(item))),
    [ignored, items],
  );

  function ignore(item: SubscriptionValue) {
    writeIgnored([...ignored, ignoreId(item)]);
    toast.success(t("Öneri yok sayıldı."));
  }

  async function apply(
    item: SubscriptionValue,
    action: "CANCEL" | "ON_DEMAND" | "SHARE" | "YEARLY",
  ) {
    setPendingId(item.id);
    const result = await applyValueDecision({
      subscriptionId: item.id,
      action,
    });
    setPendingId(null);
    setConfirmId(null);
    if (result.error) {
      toast.error(t(result.error));
      return;
    }
    if (result.success) {
      toast.success(t(result.success));
    }
    router.refresh();
  }

  if (visible.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        {t("Şu an gösterilecek bir öneri yok.")}
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-4">
      {visible.map((item) => {
        const canApply =
          item.decision === "CANCEL" || item.decision === "ON_DEMAND";
        return (
          <li
            key={item.id}
            className="bg-card ring-foreground/10 flex flex-col gap-3 rounded-xl p-4 ring-1"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-medium">{item.name}</p>
                <p className="text-muted-foreground text-sm">
                  {t("Değer skoru {skor}", { skor: item.score })}
                  {item.monthlyMinor !== null ? (
                    <>
                      {" · "}
                      <MoneyText amountMinor={item.monthlyMinor} />
                    </>
                  ) : null}
                </p>
              </div>
              <DecisionBadge decision={item.decision} />
            </div>
            {item.trialWarning ? (
              <p className="text-warning text-sm font-medium">
                {t("Deneme bitmeden karar ver.")}
              </p>
            ) : null}
            <div>
              <p className="text-sm font-medium">{t("Neden?")}</p>
              <ul className="text-muted-foreground mt-1 flex flex-col gap-1 text-sm">
                {item.reasons.map((reason, index) => (
                  <li key={`${item.id}-${reason.kind}-${index}`}>
                    <ReasonText reason={reason} />
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap gap-2">
              {canApply ? (
                <Button
                  type="button"
                  disabled={pendingId === item.id}
                  onClick={() => {
                    if (item.decision === "CANCEL") {
                      setConfirmId(item.id);
                      return;
                    }
                    void apply(item, "ON_DEMAND");
                  }}
                >
                  {t("Uygula")}
                </Button>
              ) : null}
              {item.decision === "SHARE" ? (
                <Link
                  href={valueShareSetupHref(item.id)}
                  className={buttonVariants()}
                >
                  {t("Paylaşımı ayarla")}
                </Link>
              ) : null}
              {item.yearlyOffer ? (
                <Button
                  type="button"
                  variant="outline"
                  disabled={pendingId === item.id}
                  onClick={() => void apply(item, "YEARLY")}
                >
                  {t("Yıllık plana geç")}
                </Button>
              ) : null}
              {item.decision !== "KEEP" || item.yearlyOffer ? (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => ignore(item)}
                >
                  {t("Yoksay")}
                </Button>
              ) : null}
              {item.cancelGuide ? (
                <Link
                  href={`/abonelikler/${item.id}`}
                  className={buttonVariants({ variant: "outline" })}
                >
                  {cancelLinks[item.id]
                    ? t("İptal rehberine git")
                    : t("Aboneliği aç")}
                </Link>
              ) : null}
            </div>
          </li>
        );
      })}
      <Dialog
        open={confirmId !== null}
        onOpenChange={(open) => {
          if (!open) {
            setConfirmId(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("İptali onayla")}</DialogTitle>
            <DialogDescription>
              {t("Bu aboneliği iptal etmek istediğine emin misin?")}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmId(null)}
            >
              {t("Vazgeç")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={pendingId !== null}
              onClick={() => {
                const item = items.find((entry) => entry.id === confirmId);
                if (item) {
                  void apply(item, "CANCEL");
                }
              }}
            >
              {t("İptal et")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ul>
  );
}
