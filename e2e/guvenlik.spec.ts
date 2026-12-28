import { expect, test } from "@playwright/test";

import {
  deleteAccount,
  E2E_PASSWORD,
  register,
  signIn,
  signOut,
  uniqueEmail,
} from "./helpers";

test("aynı ağdan farklı hesaplar giriş yapabilir", async ({ browser }) => {
  const first = uniqueEmail("e2e-ag-a");
  const second = uniqueEmail("e2e-ag-b");
  const pageA = await browser.newPage();
  const pageB = await browser.newPage();

  await register(pageA, first, "Birinci");
  await register(pageB, second, "Ikinci");
  await signOut(pageA);
  await signOut(pageB);

  await signIn(pageA, first);
  await expect(pageA).toHaveURL(/\/panel/);
  await signIn(pageB, second);
  await expect(pageB).toHaveURL(/\/panel/);

  await deleteAccount(pageA, first);
  await deleteAccount(pageB, second);
  await pageA.close();
  await pageB.close();
});

test("aynı hesapla 6. giriş denemesi engellenir", async ({ page }) => {
  const email = uniqueEmail("e2e-sinir");
  await register(page, email);
  await signOut(page);

  for (let attempt = 0; attempt < 5; attempt += 1) {
    await signIn(page, email, "YanlisSifre1");
    await expect(page.getByRole("alert")).toBeVisible();
  }

  await signIn(page, email, "YanlisSifre1");
  await expect(
    page.getByText("Çok fazla deneme, 1 dakika sonra tekrar dene"),
  ).toBeVisible();

  await page.waitForTimeout(61_000);
  await signIn(page, email, E2E_PASSWORD);
  await expect(page).toHaveURL(/\/panel/);
  await deleteAccount(page, email);
});

test("yanlış şifreyle hesap silinmez", async ({ page }) => {
  const email = uniqueEmail("e2e-sil");
  await register(page, email);
  await page.goto("/profil");
  await page.getByRole("button", { name: "Hesabı sil" }).click();
  await page.getByLabel("E-posta adresin").fill(email);
  await page.locator("#sil-sifre").fill("YanlisSifre1");
  await page.getByRole("button", { name: "Hesabımı kalıcı sil" }).click();
  await expect(page.getByText("Şifre hatalı.")).toBeVisible();
  await page.goto("/panel");
  await expect(page).toHaveURL(/\/panel/);
  await deleteAccount(page, email);
});

test("yönetici olmayan Premium yönetimini göremez", async ({ page }) => {
  const email = uniqueEmail("e2e-yonetim");
  await register(page, email);
  await page.goto("/yonetim/premium");
  await expect(page.getByText("Sayfa bulunamadı")).toBeVisible();
  await page.goto("/profil");
  await expect(page.getByRole("link", { name: "Premium yönetimi" })).toHaveCount(
    0,
  );
  await deleteAccount(page, email);
});

test("hesap silme ucu dışarıya kapalıdır ve form gövdesi sınırı atlatamaz", async ({
  page,
  baseURL,
}) => {
  const email = uniqueEmail("e2e-uc");
  await register(page, email);
  const headers = { origin: baseURL ?? "" };

  const removed = await page.request.post("/api/auth/delete-user", {
    headers,
    data: {},
  });
  expect(removed.status()).toBe(404);

  const form = await page.request.post("/api/auth/sign-in/email", {
    headers,
    form: { email, password: "YanlisSifre1" },
  });
  expect(form.status()).toBe(415);

  await page.goto("/panel");
  await expect(page).toHaveURL(/\/panel/);
  await deleteAccount(page, email);
});
