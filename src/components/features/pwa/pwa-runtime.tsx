"use client";

import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";

import { useT } from "@/components/i18n-provider";

function subscribeOnline(onStoreChange: () => void) {
  window.addEventListener("online", onStoreChange);
  window.addEventListener("offline", onStoreChange);
  return () => {
    window.removeEventListener("online", onStoreChange);
    window.removeEventListener("offline", onStoreChange);
  };
}

function getOfflineSnapshot() {
  return !navigator.onLine;
}

function getServerOfflineSnapshot() {
  return false;
}

function loadedStaticAssets(): string[] {
  const paths = performance
    .getEntriesByType("resource")
    .map((entry) => new URL(entry.name, window.location.href))
    .filter(
      (url) =>
        url.origin === window.location.origin &&
        url.pathname.startsWith("/_next/static/"),
    )
    .map((url) => url.pathname + url.search);
  return [...new Set(paths)];
}

export function PwaRuntime() {
  const t = useT();
  const pathname = usePathname();
  const offline = useSyncExternalStore(
    subscribeOnline,
    getOfflineSnapshot,
    getServerOfflineSnapshot,
  );

  useEffect(() => {
    if (!("serviceWorker" in navigator)) {
      return;
    }

    const hadController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Kayıt başarısız olsa da uygulama çalışır.
    });

    let refreshing = false;
    function onControllerChange() {
      if (!hadController || refreshing) {
        return;
      }
      refreshing = true;
      window.location.reload();
    }

    navigator.serviceWorker.addEventListener(
      "controllerchange",
      onControllerChange,
    );
    return () => {
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        onControllerChange,
      );
    };
  }, []);

  // Panele ilk girişte de çevrimdışı kopya hazır olsun.
  useEffect(() => {
    if (pathname !== "/panel" || !("serviceWorker" in navigator)) {
      return;
    }
    const timer = window.setTimeout(() => {
      if (!navigator.onLine) {
        return;
      }
      navigator.serviceWorker.ready
        .then((registration) => {
          registration.active?.postMessage({
            type: "WARM_PANEL",
            assets: loadedStaticAssets(),
          });
        })
        .catch(() => undefined);
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  if (!offline) {
    return null;
  }

  return (
    <div
      role="status"
      className="bg-warning text-warning-foreground px-4 py-2 text-center text-sm"
    >
      {t("Çevrimdışısın. Son gördüğün bilgiler gösteriliyor.")}
    </div>
  );
}
