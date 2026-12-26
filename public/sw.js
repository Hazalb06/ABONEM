/* Abonem service worker: ek paket yok. API, giriş ve ödeme önbelleğe alınmaz. */
const VERSION = "abonem-pwa-3";
const STATIC_CACHE = VERSION + "-static";
const PANEL_CACHE = VERSION + "-panel";
const PANEL_KEY = "/panel";
const SESSION_KEY = "/__abonem_panel_session";
const WARM_INTERVAL_MS = 10 * 60 * 1000;
const STATIC_LIMIT = 300;
const OFFLINE_TEXT = {
  tr: "Çevrimdışısın. İnternet gelince ana sayfan yeniden açılır.",
  en: "You are offline. Your home page will open again when you are back online.",
  de: "Du bist offline. Deine Startseite öffnet sich wieder, sobald du online bist.",
  fr: "Tu es hors ligne. Ta page d'accueil s'ouvrira de nouveau une fois en ligne.",
  ru: "Нет подключения. Главная страница откроется снова, когда появится интернет.",
  it: "Sei offline. La tua pagina iniziale si riaprirà quando tornerai online.",
  es: "Estás sin conexión. Tu página de inicio se abrirá de nuevo al volver la conexión.",
  ja: "オフラインです。インターネットに接続すると、ホームが再び開きます。",
  ko: "오프라인 상태입니다. 인터넷에 연결되면 홈 화면이 다시 열립니다.",
  pt: "Estás offline. A tua página inicial volta a abrir quando tiveres ligação.",
};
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
          "/icons/abonem-yuz.svg",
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
  if (event.data && event.data.type === "WARM_PANEL") {
    event.waitUntil(warmPanel(event.data.assets));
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
    const userId =
      data && data.user && data.user.id ? String(data.user.id) : null;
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
  await cache.put(PANEL_KEY, response);
  await cache.put(
    SESSION_KEY,
    new Response(current.userId, {
      headers: { "X-Abonem-Saved": String(Date.now()) },
    }),
  );
}

/** İlk girişte ve uygulama içi geçişte de panelin çevrimdışı kopyası olsun. */
async function warmPanel(assets) {
  try {
    const statics = await caches.open(STATIC_CACHE);
    const paths = (Array.isArray(assets) ? assets : []).filter(
      (path) => typeof path === "string" && path.startsWith("/_next/static/"),
    );
    await Promise.all(
      paths.slice(0, STATIC_LIMIT).map(async (path) => {
        if (!(await statics.match(path))) {
          await statics.add(path).catch(() => undefined);
        }
      }),
    );
    const keys = await statics.keys();
    const old = keys.filter((key) =>
      new URL(key.url).pathname.startsWith("/_next/static/"),
    );
    await Promise.all(
      old
        .slice(0, Math.max(0, old.length - STATIC_LIMIT))
        .map((key) => statics.delete(key)),
    );

    const panel = await caches.open(PANEL_CACHE);
    const saved = await panel.match(SESSION_KEY);
    const savedAt = saved ? Number(saved.headers.get("X-Abonem-Saved")) : 0;
    if (saved && Date.now() - savedAt < WARM_INTERVAL_MS) {
      const current = await currentUserId();
      if (current.userId === (await saved.text())) {
        return;
      }
    }
    const response = await fetch(PANEL_KEY, {
      credentials: "same-origin",
      headers: { Accept: "text/html" },
    });
    if (response.ok && new URL(response.url).pathname === PANEL_KEY) {
      await storePanel(response);
    }
  } catch {
    // Kopya alınamasa da uygulama çalışır.
  }
}

function offlineFallback() {
  const code = String(self.navigator.language || "tr").slice(0, 2);
  const lang = OFFLINE_TEXT[code] ? code : "tr";
  return new Response(
    '<!doctype html><html lang="' +
      lang +
      '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Abonem</title></head><body style="font-family:sans-serif;padding:24px;background:#f3ecdc;color:#2b1519"><p>' +
      OFFLINE_TEXT[lang] +
      "</p></body></html>",
    { headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}

async function handleNavigate(request, url, event) {
  try {
    const response = await fetch(request);
    const finalUrl = new URL(response.url);
    if (
      (url.pathname === "/panel" || url.pathname === "/panel/") &&
      finalUrl.pathname === "/panel" &&
      response.ok
    ) {
      // Sayfa kaydı beklemeden açılır; kopya arkada saklanır.
      event.waitUntil(storePanel(response.clone()).catch(() => undefined));
    }
    return response;
  } catch {
    const cached = await readCachedPanel();
    if (cached) {
      // Kopya yalnızca ana sayfanındır; başka adreste açılırsa sayfa karışır.
      return url.pathname === PANEL_KEY
        ? cached
        : Response.redirect(PANEL_KEY, 302);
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
  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((windows) => {
        const url = new URL(target, self.location.origin).href;
        const open = windows.find((client) => client.url === url);
        return open ? open.focus() : self.clients.openWindow(url);
      }),
  );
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
    event.respondWith(handleNavigate(request, url, event));
    return;
  }

  if (isStaticAsset(url.pathname)) {
    event.respondWith(cacheFirst(request));
  }
});
