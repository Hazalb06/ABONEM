"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SparklesIcon } from "lucide-react";
import { toast } from "sonner";

import { MoneyText } from "@/components/features/money-text";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  shareSetupHref,
  type ConfidenceLevel,
  type SuggestionKind,
  type ValidatedSuggestion,
} from "@/lib/alternatives";
import { applyAlternativeSuggestion } from "@/server/actions/alternatives";
import { useT } from "@/components/i18n-provider";

const IGNORE_KEY = "abonem-ai-ignored";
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

function ruleTitle(
  t: (text: string) => string,
  kind: SuggestionKind,
): string {
  if (kind === "CANCEL") {
    return t("Bu aboneliği bırakırsan tasarruf edersin");
  }
  if (kind === "YEARLY") {
    return t("Yıllık plana geçmeyi düşünebilirsin");
  }
  if (kind === "SHARE") {
    return t("Aile planıyla paylaşmayı düşünebilirsin");
  }
  return t("Daha ucuz plana geçmeyi düşünebilirsin");
}

function ruleReason(
  t: (text: string) => string,
  kind: SuggestionKind,
): string {
  if (kind === "CANCEL") {
    return t("Kullanımına göre bu aboneliği bırakmayı düşünebilirsin.");
  }
  if (kind === "YEARLY") {
    return t("Katalogdaki yıllık plan aylık eşdeğerde daha ucuz.");
  }
  if (kind === "SHARE") {
    return t("Kişi başı maliyet aile planında daha düşük.");
  }
  return t("Katalogdaki başka bir plan daha uygun görünüyor.");
}

function confidenceLabel(
  t: (text: string) => string,
  confidence: ConfidenceLevel,
): string {
  if (confidence === "high") {
    return t("Güven: yüksek");
  }
  if (confidence === "low") {
    return t("Güven: düşük");
  }
  return t("Güven: orta");
}

export function SuggestionList({
  items,
}: {
  items: ValidatedSuggestion[];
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
    () => items.filter((item) => !ignored.includes(item.id)),
    [ignored, items],
  );

  function ignore(item: ValidatedSuggestion) {
    writeIgnored([...ignored, item.id]);
    toast.success(t("Öneri yok sayıldı."));
  }

  async function apply(item: ValidatedSuggestion) {
    setPendingId(item.id);
    const result = await applyAlternativeSuggestion({
      suggestionId: item.id,
    });
    setPendingId(null);
    setConfirmId(null);
    if (result.error) {
      toast.error(
        result.error === "Abonelik bulunamadı."
          ? t("Abonelik bulunamadı.")
          : result.error === "Bu özellik Premium ile açılır."
            ? t("Bu özellik Premium ile açılır.")
            : t("Bu öneri artık geçerli değil."),
      );
      return;
    }
    if (result.success) {
      toast.success(
        result.success === "Abonelik Abonem'de iptal edildi olarak işaretlendi."
          ? t("Abonelik Abonem'de iptal edildi olarak işaretlendi.")
          : t("Abonem kaydı güncellendi."),
      );
    }
    router.refresh();
  }

  if (visible.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        {t("Zaten iyi durumdasın")}
      </p>
    );
  }

  const confirming = items.find((item) => item.id === confirmId) ?? null;

  return (
    <>
      <ul className="flex flex-col gap-4">
        {visible.map((item) => (
          <li
            key={item.id}
            className="bg-card ring-foreground/10 flex flex-col gap-3 rounded-xl p-4 ring-1"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="flex items-center gap-2 font-medium">
                  {item.source === "ai" ? (
                    <SparklesIcon
                      className="text-primary size-4 shrink-0"
                      aria-hidden="true"
                    />
                  ) : null}
                  <span className="text-pretty">
                    {item.source === "rules"
                      ? ruleTitle(t, item.kind)
                      : item.title}
                  </span>
                </p>
                <p className="text-muted-foreground mt-1 text-sm">
                  {item.displayName}
                </p>
              </div>
              <Badge variant={item.source === "ai" ? "secondary" : "outline"}>
                {item.source === "ai" ? t("YZ önerisi") : t("Kural önerisi")}
              </Badge>
            </div>
            <div>
              <p className="text-sm font-medium">{t("Neden?")}</p>
              <p className="text-muted-foreground mt-1 text-sm text-pretty">
                {item.source === "rules"
                  ? ruleReason(t, item.kind)
                  : item.reason}
              </p>
            </div>
            <p className="text-success text-lg font-semibold">
              {t("Aylık tasarruf")}{" "}
              <MoneyText amountMinor={item.monthlySaveMinor} />
            </p>
            {item.kind === "CANCEL" ? (
              <p className="text-sm text-pretty">
                {t("{ad} aboneliğini bırakırsan ayda", { ad: item.displayName })}{" "}
                <MoneyText amountMinor={item.monthlySaveMinor} />{" "}
                {t("kazanırsın.")}
              </p>
            ) : null}
            {item.kind === "SHARE" ? (
              <p className="text-muted-foreground text-sm text-pretty">
                {t("Bu tasarruf, plan tüm üyelerle paylaşılırsa geçerlidir.")}
              </p>
            ) : null}
            <p className="text-muted-foreground text-xs">
              {confidenceLabel(t, item.confidence)}
            </p>
            <div className="flex flex-wrap gap-2">
              {item.kind === "SHARE" ? (
                <Link
                  href={shareSetupHref(item.subscriptionId)}
                  className={buttonVariants()}
                >
                  {t("Paylaşımı ayarla")}
                </Link>
              ) : item.apply ? (
                <Button
                  type="button"
                  disabled={pendingId === item.id}
                  onClick={() => setConfirmId(item.id)}
                >
                  {t("Uygula")}
                </Button>
              ) : null}
              <Button
                type="button"
                variant="ghost"
                onClick={() => ignore(item)}
              >
                {t("İlgilenmiyorum")}
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <Dialog
        open={confirming !== null}
        onOpenChange={(open) => {
          if (!open) {
            setConfirmId(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("Uygulamayı onayla")}</DialogTitle>
            <DialogDescription>
              {t(
                "Bu işlem yalnızca Abonem'deki kaydı değiştirir. Netflix, Spotify gibi gerçek aboneliğin değişmez.",
              )}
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
              disabled={pendingId !== null}
              onClick={() => {
                if (confirming) {
                  void apply(confirming);
                }
              }}
            >
              {t("Kaydı güncelle")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
