/** Service worker ile aynı önbellek kuralları. Kişisel yanıtlar burada tutulmaz. */

export const PWA_CACHE_VERSION = "abonem-pwa-3";

export const NEVER_CACHE_PREFIXES = [
  "/api/",
  "/giris",
  "/kayit",
  "/sifremi-unuttum",
  "/sifre-sifirla",
  "/premium",
] as const;

export function shouldNeverCachePath(pathname: string): boolean {
  return NEVER_CACHE_PREFIXES.some((prefix) => {
    if (prefix.endsWith("/")) {
      return pathname === prefix.slice(0, -1) || pathname.startsWith(prefix);
    }
    return pathname === prefix || pathname.startsWith(`${prefix}/`);
  });
}

export function isPanelPath(pathname: string): boolean {
  return pathname === "/panel" || pathname === "/panel/";
}

export function isStaticAssetPath(pathname: string): boolean {
  return (
    pathname.startsWith("/_next/static/") ||
    pathname.startsWith("/icons/") ||
    pathname === "/favicon.ico" ||
    pathname === "/manifest.webmanifest"
  );
}

export function canServeCachedPanel(
  currentUserId: string | null,
  cachedUserId: string | null,
  online: boolean,
): boolean {
  if (!cachedUserId) {
    return false;
  }
  if (online) {
    return Boolean(currentUserId && currentUserId === cachedUserId);
  }
  return true;
}
