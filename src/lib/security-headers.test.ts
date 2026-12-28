import { describe, expect, it } from "vitest";

import {
  buildContentSecurityPolicy,
  hstsHeader,
  STATIC_SECURITY_HEADERS,
} from "@/lib/security-headers";

describe("güvenlik başlıkları", () => {
  it("CSP nonce ve çerçeve yasağını içerir", () => {
    const csp = buildContentSecurityPolicy("abc123", false);
    expect(csp).toContain("'nonce-abc123'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("worker-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("style-src-attr 'unsafe-inline'");
    expect(csp).toContain(
      "'sha256-StEaX+se6YS7pqjzrzMIA0KaX9zF/8zAhvQXZAe5epY='",
    );
    expect(csp).not.toContain("unsafe-eval");
  });

  it("geliştirmede eval ve websocket açılır", () => {
    const csp = buildContentSecurityPolicy("n", true);
    expect(csp).toContain("'unsafe-eval'");
    expect(csp).toContain("ws:");
  });

  it("zorunlu başlıklar tanımlıdır", () => {
    const keys = STATIC_SECURITY_HEADERS.map((item) => item.key);
    expect(keys).toContain("X-Content-Type-Options");
    expect(keys).toContain("Referrer-Policy");
    expect(keys).toContain("Permissions-Policy");
    expect(hstsHeader(false)).toBeNull();
  });

  it("HTTPS olmayan yerelde istekleri yükseltmez", () => {
    const csp = buildContentSecurityPolicy("n", false, false);
    expect(csp).not.toContain("upgrade-insecure-requests");
    const httpsCsp = buildContentSecurityPolicy("n", false, true);
    expect(httpsCsp).toContain("upgrade-insecure-requests");
  });

  it("HSTS yalnızca HTTPS üretimde açılır", () => {
    const previous = process.env.NEXT_PUBLIC_APP_URL;
    process.env.NEXT_PUBLIC_APP_URL = "https://ornek.com";
    expect(hstsHeader(true)?.value).toContain("max-age=63072000");
    process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
    expect(hstsHeader(true)).toBeNull();
    process.env.NEXT_PUBLIC_APP_URL = previous;
  });
});
