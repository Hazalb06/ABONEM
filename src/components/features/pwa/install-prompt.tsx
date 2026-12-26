"use client";

import { useState, useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";
import { useT } from "@/components/i18n-provider";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

declare global {
  interface Window {
    abonemInstall?: BeforeInstallPromptEvent | null;
  }
}

const DISMISS_KEY = "abonem-install-dismissed";

function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator &&
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone))
  );
}

function isIos(): boolean {
  // Yeni iPad'ler kendini Mac gibi tanıtır; dokunma sayısı ayırır.
  return (
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
  );
}

function subscribeNoop() {
  return () => undefined;
}

function subscribeInstall(onStoreChange: () => void) {
  window.addEventListener("abonem-install", onStoreChange);
  return () => window.removeEventListener("abonem-install", onStoreChange);
}

function getDeferred() {
  return window.abonemInstall ?? null;
}

function getServerDeferred() {
  return null;
}

function wasDismissed(): boolean {
  try {
    return localStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

function getInstallEnvironment() {
  if (isStandalone() || wasDismissed()) {
    return "hidden";
  }
  return isIos() ? "ios" : "browser";
}

function getServerInstallEnvironment() {
  return "hidden";
}

export function InstallPrompt() {
  const t = useT();
  const environment = useSyncExternalStore(
    subscribeNoop,
    getInstallEnvironment,
    getServerInstallEnvironment,
  );
  const deferred = useSyncExternalStore(
    subscribeInstall,
    getDeferred,
    getServerDeferred,
  );
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || environment === "hidden") {
    return null;
  }

  if (environment !== "ios" && !deferred) {
    return null;
  }

  function dismiss() {
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Depolama kapalıysa kart yalnızca bu sayfada gizlenir.
    }
    setDismissed(true);
  }

  return (
    <section className="bg-card ring-foreground/10 flex flex-col gap-3 rounded-xl p-4 ring-1">
      <h2 className="text-lg font-semibold">{t("Ana ekrana ekle")}</h2>
      <p className="text-muted-foreground text-sm text-pretty">
        {environment === "ios"
          ? t("iPhone'da Paylaş düğmesine bas, sonra Ana Ekrana Ekle'yi seç.")
          : t("Abonem'i telefonuna uygulama gibi ekleyebilirsin.")}
      </p>
      <div className="flex flex-wrap gap-2">
        {deferred ? (
          <Button
            type="button"
            onClick={async () => {
              await deferred.prompt();
              await deferred.userChoice;
              window.abonemInstall = null;
              setDismissed(true);
            }}
          >
            {t("Uygulamayı yükle")}
          </Button>
        ) : null}
        <Button type="button" variant="outline" onClick={dismiss}>
          {t("Şimdi değil")}
        </Button>
      </div>
    </section>
  );
}
