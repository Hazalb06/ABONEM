import { mkdirSync } from "node:fs";

import { expect, test } from "@playwright/test";

import {
  addNetflix,
  deleteAccount,
  register,
  signOut,
  uniqueEmail,
} from "./helpers";

test.describe.configure({ mode: "serial" });

test("kayıt, abonelik, toplam, check-in, kâr/zarar ve çıkış", async ({
  page,
}) => {
  const email = uniqueEmail("e2e-akis");
  const started = Date.now();

  await register(page, email);
  await addNetflix(page);

  await page.goto("/panel");
  await expect(page.getByRole("heading", { name: "Aylık toplam" })).toBeVisible();
  await expect(page.getByText("389,99 ₺").first()).toBeVisible();

  await page.goto("/abonelikler");
  await page.getByRole("link", { name: "Netflix Aktif Video Standart" }).click();
  await expect(page.getByRole("heading", { name: "Netflix", level: 1 })).toBeVisible();
  await page.getByRole("button", { name: "Bugün kullandım ✓" }).click();
  await expect(page.getByRole("button", { name: "Bugün kullanıldı" })).toBeVisible();

  await page.goto("/kar-zarar");
  await expect(page.getByRole("heading", { name: "Kâr/zarar" })).toBeVisible();

  await page.goto("/rapor");
  await expect(page.getByRole("heading", { name: "Tasarruf raporu" })).toBeVisible();
  await page.goto("/rapor/asistan");
  await expect(page.getByText("Premium ile aç", { exact: true })).toBeVisible();

  mkdirSync("docs/ekran-goruntuleri", { recursive: true });
  await page.goto("/panel");
  await page.screenshot({
    path: "docs/ekran-goruntuleri/panel.png",
    fullPage: true,
  });
  await page.goto("/");
  await page.screenshot({
    path: "docs/ekran-goruntuleri/ana-sayfa.png",
    fullPage: true,
  });

  const elapsed = Date.now() - started;
  expect(elapsed).toBeLessThan(90_000);

  await signOut(page);
  await page.goto("/giris");
  await page.getByLabel("E-posta").fill(email);
  await page.getByRole("textbox", { name: "Şifre" }).fill("E2eTest1a");
  await page.getByRole("button", { name: "Giriş yap" }).click();
  await expect(page).toHaveURL(/\/panel/);
  await deleteAccount(page, email);
});

test("yetkisiz panel girişi ister", async ({ page }) => {
  await page.goto("/panel");
  await expect(page).toHaveURL(/\/giris/);
});
