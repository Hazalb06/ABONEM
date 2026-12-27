/** İstek başına CSP. Nonce, satır içi Next.js ve layout betiklerini açar. */
/** Canlı yayın HTTPS kullanır; yerelde `next start` HTTP kalır. */

export function appUsesHttps(
  appUrl: string | undefined = process.env.NEXT_PUBLIC_APP_URL ??
    process.env.BETTER_AUTH_URL,
): boolean {
  return Boolean(appUrl?.startsWith("https://"));
}

export function buildContentSecurityPolicy(
  nonce: string,
  isDev: boolean,
  upgradeInsecure = !isDev && appUsesHttps(),
): string {
  const scriptSrc = [
    "'self'",
    `'nonce-${nonce}'`,
    "'strict-dynamic'",
    isDev ? "'unsafe-eval'" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const connectSrc = isDev ? "'self' ws: wss:" : "'self'";
  // Sonner boş <style> ekler; layout betiği nonce basar, hash yedektir.
  const sonnerStyleHash =
    "'sha256-StEaX+se6YS7pqjzrzMIA0KaX9zF/8zAhvQXZAe5epY='";

  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    `style-src 'self' 'nonce-${nonce}' ${sonnerStyleHash}`,
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self'",
    `connect-src ${connectSrc}`,
    "worker-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-src 'none'",
    "frame-ancestors 'none'",
    upgradeInsecure ? "upgrade-insecure-requests" : "",
  ]
    .filter(Boolean)
    .join("; ");
}

export const STATIC_SECURITY_HEADERS: { key: string; value: string }[] = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
];

export function hstsHeader(isProduction: boolean): {
  key: string;
  value: string;
} | null {
  if (!isProduction || !appUsesHttps()) {
    return null;
  }

  return {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  };
}
