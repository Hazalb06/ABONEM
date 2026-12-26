export async function clearPushSubscription(): Promise<void> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return;
  }

  try {
    // `ready` kayıt yoksa hiç bitmez; çıkış düğmesi takılmasın.
    const registration = await navigator.serviceWorker.getRegistration();
    const subscription = await registration?.pushManager?.getSubscription();
    if (!subscription) {
      return;
    }
    await fetch("/api/push", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ endpoint: subscription.endpoint }),
    });
    await subscription.unsubscribe();
  } catch {
    // Çıkış yine devam eder.
  }
}

export async function clearPanelCache(): Promise<void> {
  if (typeof window === "undefined") {
    return;
  }

  try {
    navigator.serviceWorker?.controller?.postMessage({ type: "CLEAR_PANEL" });
  } catch {
    // Service worker yoksa çıkış yine devam eder.
  }

  if ("caches" in window) {
    try {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.includes("-panel"))
          .map((key) => caches.delete(key)),
      );
    } catch {
      // Önbellek silinemese de oturum kapanır.
    }
  }
}
