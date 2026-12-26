import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  PWA_CACHE_VERSION,
  canServeCachedPanel,
  isPanelPath,
  isStaticAssetPath,
  shouldNeverCachePath,
} from "@/lib/pwa-cache";

const sw = readFileSync(join(process.cwd(), "public", "sw.js"), "utf8");

describe("PWA önbellek kuralları", () => {
  it("API, giriş ve ödeme yollarını önbelleğe almaz", () => {
    expect(shouldNeverCachePath("/api/disa-aktar/json")).toBe(true);
    expect(shouldNeverCachePath("/api/auth/session")).toBe(true);
    expect(shouldNeverCachePath("/api/odeme/iyzico")).toBe(true);
    expect(shouldNeverCachePath("/giris")).toBe(true);
    expect(shouldNeverCachePath("/kayit")).toBe(true);
    expect(shouldNeverCachePath("/premium")).toBe(true);
    expect(shouldNeverCachePath("/premium/sonuc")).toBe(true);
    expect(shouldNeverCachePath("/panel")).toBe(false);
    expect(shouldNeverCachePath("/rapor/2026-12")).toBe(false);
  });

  it("yalnızca aynı kullanıcının panelini gösterir", () => {
    expect(canServeCachedPanel("user-a", "user-a", true)).toBe(true);
    expect(canServeCachedPanel("user-b", "user-a", true)).toBe(false);
    expect(canServeCachedPanel(null, "user-a", true)).toBe(false);
    expect(canServeCachedPanel(null, "user-a", false)).toBe(true);
    expect(canServeCachedPanel(null, null, false)).toBe(false);
  });

  it("panel ve statik dosya yollarını ayırır", () => {
    expect(isPanelPath("/panel")).toBe(true);
    expect(isStaticAssetPath("/_next/static/chunks/app.js")).toBe(true);
    expect(isStaticAssetPath("/api/cron/fx")).toBe(false);
  });

  it("service worker aynı yasak yolları içerir ve skipWaiting kullanır", () => {
    expect(sw).toContain('"/api/"');
    expect(sw).toContain('"/giris"');
    expect(sw).toContain('"/premium"');
    expect(sw).toContain(`"${PWA_CACHE_VERSION}"`);
    expect(sw).toContain("skipWaiting");
    expect(sw).toContain("CLEAR_PANEL");
    expect(sw).toContain("showNotification");
    expect(sw).toContain("/api/auth/get-session");
    expect(sw).not.toContain("workbox");
    expect(sw).not.toContain("debug-no-cookie");
  });
});
