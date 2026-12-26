"use client";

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

export function PwaRuntime() {
  const t = useT();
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

  if (!offline) {
    return null;
  }

  return (
    <div
      role="status"
      className="bg-warning text-warning-foreground px-4 py-2 text-center text-sm"
    >
      {t("Çevrimdışısın. Son gördüğün ana sayfa gösteriliyor.")}
    </div>
  );
}
