/* Abonem service worker: ek paket yok. API, giriş ve ödeme önbelleğe alınmaz. */
const VERSION = "abonem-pwa-2";
const STATIC_CACHE = VERSION + "-static";
const PANEL_CACHE = VERSION + "-panel";
const PANEL_KEY = "/panel";
const SESSION_KEY = "/__abonem_panel_session";
const NEVER_CACHE_PREFIXES = [
  "/api/",
  "/giris",
  "/kayit",
  "/sifremi-unuttum",
  "/sifre-sifirla",
  "/premium",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) =>
        cache.addAll([
          "/icons/icon-192.png",
          "/icons/icon-512.png",
          "/icons/icon-maskable-192.png",
          "/icons/icon-maskable-512.png",
          "/icons/apple-touch-icon.png",
        ]),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !key.startsWith(VERSION))
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "CLEAR_PANEL") {
    event.waitUntil(caches.delete(PANEL_CACHE));
  }
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

function shouldNeverCache(pathname) {
  return NEVER_CACHE_PREFIXES.some((prefix) => {
    if (prefix.endsWith("/")) {
      return pathname === prefix.slice(0, -1) || pathname.startsWith(prefix);
    }
    return pathname === prefix || pathname.startsWith(prefix + "/");
  });
}

function isStaticAsset(pathname) {
  return (
    pathname.startsWith("/_next/static/") ||
    pathname.startsWith("/icons/") ||
    pathname === "/favicon.ico" ||
    pathname === "/manifest.webmanifest"
  );
}

async function currentUserId() {
  try {
    const response = await fetch("/api/auth/get-session", {
      credentials: "include",
      cache: "no-store",
    });
    if (!response.ok) {
      return { online: true, userId: null };
    }
    const data = await response.json();
    const userId = data && data.user && data.user.id ? String(data.user.id) : null;
    return { online: true, userId };
  } catch {
    return { online: false, userId: null };
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);
  if (cached) {
    return cached;
  }
  const response = await fetch(request);
  if (response.ok) {
    await cache.put(request, response.clone());
  }
  return response;
}

async function readCachedPanel() {
  const cache = await caches.open(PANEL_CACHE);
  const cachedSession = await cache.match(SESSION_KEY);
  const cachedPanel = await cache.match(PANEL_KEY);
  if (!cachedSession || !cachedPanel) {
    return null;
  }
  const stored = await cachedSession.text();
  const current = await currentUserId();
  if (current.online) {
    if (!current.userId || current.userId !== stored) {
      return null;
    }
  }
  return cachedPanel;
}

async function storePanel(response) {
  const current = await currentUserId();
  if (!current.userId) {
    return;
  }
  const cache = await caches.open(PANEL_CACHE);
  await cache.put(PANEL_KEY, response.clone());
  await cache.put(SESSION_KEY, new Response(current.userId));
}

function offlineFallback() {
  return new Response(
    "<!doctype html><html lang=\"tr\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"><title>Abonem</title></head><body style=\"font-family:sans-serif;padding:24px;background:#f3ecdc;color:#2b1519\"><p>Çevrimdışısın. İnternet gelince ana sayfan yeniden açılır.</p></body></html>",
    { headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}

async function handleNavigate(request, url) {
  if (shouldNeverCache(url.pathname)) {
    return fetch(request);
  }

  try {
    const response = await fetch(request);
    const finalUrl = new URL(response.url);
    if (
      (url.pathname === "/panel" || url.pathname === "/panel/") &&
      finalUrl.pathname === "/panel" &&
      response.ok
    ) {
      await storePanel(response);
    }
    return response;
  } catch {
    const cached = await readCachedPanel();
    if (cached) {
      return cached;
    }
    return offlineFallback();
  }
}

self.addEventListener("push", (event) => {
  let payload = { title: "Abonem", body: "", url: "/takvim" };
  try {
    if (event.data) {
      payload = Object.assign(payload, event.data.json());
    }
  } catch {
    // Bozuk yük gelse de bildirim gösterilir.
  }
  event.waitUntil(
    self.registration.showNotification(payload.title || "Abonem", {
      body: payload.body || "",
      icon: "/icons/icon-192.png",
      data: { url: payload.url || "/takvim" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target =
    (event.notification.data && event.notification.data.url) || "/panel";
  event.waitUntil(self.clients.openWindow(target));
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }
  if (shouldNeverCache(url.pathname)) {
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(handleNavigate(request, url));
    return;
  }

  if (isStaticAsset(url.pathname)) {
    event.respondWith(cacheFirst(request));
  }
});
