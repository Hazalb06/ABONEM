import { expect, type Page } from "@playwright/test";

export const E2E_PASSWORD = "E2eTest1a";

export function uniqueEmail(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}@example.com`;
}

export async function register(
  page: Page,
  email: string,
  name = "E2E Kullanıcı",
): Promise<void> {
  await page.goto("/kayit");
  await page.getByLabel("Ad").fill(name);
  await page.getByLabel("E-posta").fill(email);
  await page.getByRole("textbox", { name: "Şifre" }).fill(E2E_PASSWORD);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Hesap oluştur" }).click();
  await expect(page.getByRole("button", { name: "Ana sayfaya geç" })).toBeVisible();
  await page.getByRole("button", { name: "Ana sayfaya geç" }).click();
  await expect(page).toHaveURL(/\/panel/);
}

export async function signIn(
  page: Page,
  email: string,
  password = E2E_PASSWORD,
): Promise<void> {
  await page.goto("/giris");
  await page.getByLabel("E-posta").fill(email);
  await page.getByRole("textbox", { name: "Şifre" }).fill(password);
  await page.getByRole("button", { name: "Giriş yap" }).click();
}

export async function signOut(page: Page): Promise<void> {
  await page.goto("/profil");
  await page.getByRole("button", { name: "Çıkış yap" }).first().click();
  await expect(page).toHaveURL(/\/giris/);
}

export async function addNetflix(page: Page): Promise<void> {
  await page.goto("/abonelikler/ekle");
  await page.getByLabel("Servis ara").fill("Netflix");
  await page.getByRole("button", { name: /Netflix/ }).first().click();
  await page.getByRole("button", { name: /Standart/ }).first().click();
  await page.getByRole("button", { name: "Kaydet" }).click();
  await expect(page).toHaveURL(/\/abonelikler$/);
  await expect(
    page.getByRole("link", { name: "Netflix Aktif Video Standart" }),
  ).toBeVisible();
}

export async function deleteAccount(page: Page, email: string): Promise<void> {
  await page.goto("/profil");
  await page.getByRole("button", { name: "Hesabı sil" }).click();
  await page.getByLabel("E-posta adresin").fill(email);
  await page.locator("#sil-sifre").fill(E2E_PASSWORD);
  await page.getByRole("button", { name: "Hesabımı kalıcı sil" }).click();
  await expect(page).toHaveURL("/");
}
