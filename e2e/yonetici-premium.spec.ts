import { expect, test } from "@playwright/test";

import { makeE2eAdmin } from "./db";
import { deleteAccount, register, uniqueEmail } from "./helpers";

test("yönetici hediye Premium verir ve geri alır", async ({ browser }) => {
  const adminEmail = uniqueEmail("e2e-admin");
  const userEmail = uniqueEmail("e2e-hediye");
  const adminContext = await browser.newContext();
  const userContext = await browser.newContext();
  const admin = await adminContext.newPage();
  const user = await userContext.newPage();

  await register(admin, adminEmail, "E2E Yönetici");
  await register(user, userEmail, "E2E Hediye");
  await makeE2eAdmin(adminEmail);

  expect((await user.request.get("/api/premium/oneriler")).status()).toBe(403);

  await admin.goto("/profil");
  await admin.getByRole("link", { name: "Premium yönetimi" }).click();
  await expect(
    admin.getByRole("heading", { name: "Premium yönetimi" }),
  ).toBeVisible();

  await admin.getByLabel("Kayıtlı e-posta").fill(userEmail);
  await admin.getByRole("button", { name: "Kullanıcıyı bul" }).click();
  await expect(admin.getByText("Ücretsiz plan")).toBeVisible();

  await admin.getByLabel("Süre").selectOption("MONTH_3");
  await admin.getByRole("button", { name: "Premium ver" }).click();
  await expect(admin.getByText(/Premium açık/)).toBeVisible();
  await expect(
    admin.getByText(`${userEmail} kullanıcısına ${adminEmail} verdi`),
  ).toBeVisible();

  expect((await user.request.get("/api/premium/oneriler")).status()).toBe(200);
  await user.goto("/rapor/asistan");
  await expect(user.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(user.getByText("Premium ile aç", { exact: true })).toHaveCount(0);

  await admin.getByRole("button", { name: "Geri al" }).click();
  await admin
    .getByRole("dialog")
    .getByRole("button", { name: "Geri al" })
    .click();
  await expect(admin.getByText("Ücretsiz plan")).toBeVisible();
  await expect(admin.getByText("Geri alındı").first()).toBeVisible();

  expect((await user.request.get("/api/premium/oneriler")).status()).toBe(403);

  await deleteAccount(user, userEmail);
  await deleteAccount(admin, adminEmail);
  await userContext.close();
  await adminContext.close();
});
