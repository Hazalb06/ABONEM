import type { NextConfig } from "next";
import bundleAnalyzer from "@next/bundle-analyzer";

import {
  hstsHeader,
  STATIC_SECURITY_HEADERS,
} from "./src/lib/security-headers";

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});

const isProduction = process.env.NODE_ENV === "production";
const hsts = hstsHeader(isProduction);

const nextConfig: NextConfig = {
  poweredByHeader: false,
  agentRules: false,
  // Geliştirirken köşede çıkan İngilizce "N" kutusunu gizler.
  devIndicators: false,
  experimental: {
    agentUpgrade: false,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    const security = [
      ...STATIC_SECURITY_HEADERS,
      ...(hsts ? [hsts] : []),
    ];

    return [
      {
        source: "/:path*",
        headers: security,
      },
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
          ...security,
        ],
      },
    ];
  },
};

export default withBundleAnalyzer(nextConfig);
