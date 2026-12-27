import { existsSync } from "node:fs";

import { defineConfig, devices } from "@playwright/test";

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

function withDatabase(raw: string, name: string): string {
  const url = new URL(raw);
  url.pathname = `/${name}`;
  return url.toString();
}

function e2eDatabaseUrl(): string {
  if (process.env.E2E_DATABASE_URL) {
    return process.env.E2E_DATABASE_URL;
  }
  if (process.env.CI && process.env.DATABASE_URL) {
    return process.env.DATABASE_URL;
  }
  const source = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
  if (!source) {
    throw new Error("E2E için veritabanı adresi yok.");
  }
  return withDatabase(source, "abonem_e2e");
}

const databaseUrl = e2eDatabaseUrl();
const baseURL = "http://127.0.0.1:3005";

const serverEnv = {
  ...process.env,
  DATABASE_URL: databaseUrl,
  DIRECT_URL: databaseUrl,
  NEXT_PUBLIC_APP_URL: baseURL,
  BETTER_AUTH_URL: baseURL,
  DEMO_MODE: "false",
  RESEND_API_KEY: "",
  GOOGLE_GENERATIVE_AI_API_KEY: "",
  AI_GATEWAY_API_KEY: "",
  IYZICO_API_KEY: "",
  IYZICO_SECRET_KEY: "",
  UPSTASH_REDIS_REST_URL: "",
  UPSTASH_REDIS_REST_TOKEN: "",
  GOOGLE_CLIENT_ID: "",
  GOOGLE_CLIENT_SECRET: "",
};

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    locale: "tr-TR",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npx next start -p 3005",
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
    env: serverEnv,
  },
});
