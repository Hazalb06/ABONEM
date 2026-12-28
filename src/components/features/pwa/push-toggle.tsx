"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useT } from "@/components/i18n-provider";

function subscribeNoop() {
  return () => undefined;
}

function pushSupported() {
  return (
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

function getSupportSnapshot() {
  return pushSupported();
}

function getServerSupportSnapshot() {
  return false;
}

function urlBase64ToUint8Array(base64: string): BufferSource {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  const buffer = new ArrayBuffer(raw.length);
  const output = new Uint8Array(buffer);
  for (let i = 0; i < raw.length; i += 1) {
    output[i] = raw.charCodeAt(i);
  }
  return output;
}

export function PushToggle({
  vapidPublicKey,
  registeredEndpoints,
}: {
  vapidPublicKey: string;
  registeredEndpoints: string[];
}) {
  const t = useT();
  const supported = useSyncExternalStore(
    subscribeNoop,
    getSupportSnapshot,
    getServerSupportSnapshot,
  );
  const [enabled, setEnabled] = useState(false);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!supported) {
      return;
    }
    let cancelled = false;
    navigator.serviceWorker.ready
      .then((registration) => registration.pushManager.getSubscription())
      .then((subscription) => {
        if (!cancelled) {
          // Tarayıcı kaydı başka hesaptan kalmış olabilir; sunucuya da bakılır.
          setEnabled(
            Boolean(
              subscription &&
              registeredEndpoints.includes(subscription.endpoint),
            ),
          );
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [supported, registeredEndpoints]);

  if (!supported) {
    return null;
  }

  async function enable() {
    setPending(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        toast.error(
          t("Bildirim izni verilmedi. Hatırlatmalar e-posta ile gelir."),
        );
        return;
      }

      const registration = await navigator.serviceWorker.getRegistration();
      if (!registration?.active) {
        toast.error(t("Telefon bildirimi açılamadı. Lütfen tekrar dene."));
        return;
      }
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
      });
      const json = subscription.toJSON();
      const response = await fetch("/api/push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          endpoint: json.endpoint,
          keys: json.keys,
        }),
      });
      if (response.status === 429) {
        toast.error(t("Çok fazla deneme, 1 dakika sonra tekrar dene"));
        return;
      }
      if (!response.ok) {
        toast.error(t("Telefon bildirimi açılamadı. Lütfen tekrar dene."));
        return;
      }
      setEnabled(true);
      toast.success(t("Telefon bildirimleri açıldı."));
    } catch {
      toast.error(t("Telefon bildirimi açılamadı. Lütfen tekrar dene."));
    } finally {
      setPending(false);
    }
  }

  async function disable() {
    setPending(true);
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      const subscription = await registration?.pushManager.getSubscription();
      if (subscription) {
        const response = await fetch("/api/push", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: subscription.endpoint }),
        });
        if (response.status === 429) {
          toast.error(t("Çok fazla deneme, 1 dakika sonra tekrar dene"));
          return;
        }
        if (!response.ok) {
          toast.error(t("Telefon bildirimi kapatılamadı. Lütfen tekrar dene."));
          return;
        }
        await subscription.unsubscribe();
      }
      setEnabled(false);
      toast.success(t("Telefon bildirimleri kapatıldı."));
    } catch {
      toast.error(t("Telefon bildirimi kapatılamadı. Lütfen tekrar dene."));
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="bg-card ring-foreground/10 flex flex-col gap-3 rounded-xl p-4 ring-1">
      <h2 id="telefon-bildirim-baslik" className="text-lg font-semibold">
        {t("Telefon bildirimleri")}
      </h2>
      <p className="text-muted-foreground text-sm text-pretty">
        {t(
          "Açınca yenileme hatırlatmaları telefona da gelir. İzin yalnızca bu düğmeye basınca istenir.",
        )}
      </p>
      <Button
        type="button"
        variant={enabled ? "outline" : "default"}
        disabled={pending}
        aria-pressed={enabled}
        aria-labelledby="telefon-bildirim-baslik"
        onClick={() => {
          void (enabled ? disable() : enable());
        }}
      >
        {pending
          ? t("Kaydediliyor…")
          : enabled
            ? t("Telefon bildirimlerini kapat")
            : t("Telefon bildirimlerini aç")}
      </Button>
    </section>
  );
}
