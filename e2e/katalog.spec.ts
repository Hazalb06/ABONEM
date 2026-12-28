import { expect, test } from "@playwright/test";

import { deleteAccount, register, uniqueEmail } from "./helpers";

test("katalogda kapalı, kişiye göre ve fiyatsız planlar doğru açılır", async ({
  page,
}) => {
  const email = uniqueEmail("e2e-katalog");
  await register(page, email);
  await page.goto("/abonelikler/ekle");
  const search = page.getByLabel("Servis ara");

  await search.fill("IKEA");
  await expect(
    page.getByText("Eşleşen servis yok. Özel abonelik ekleyebilirsin."),
  ).toBeVisible();

  await search.fill("Apple TV");
  await page
    .getByRole("button", { name: /iCloud\+/ })
    .first()
    .click();
  await expect(
    page.getByText(
      "Türkiye'de Apple TV ve Apple Arcade iCloud+ ile birlikte gelir.",
    ),
  ).toBeVisible();
  await page.getByRole("button", { name: "Geri" }).click();

  await search.fill("Duolingo");
  await page
    .getByRole("button", { name: /Duolingo/ })
    .first()
    .click();
  await page
    .getByRole("button", { name: /Seç ve tutarını yaz/ })
    .first()
    .click();
  await expect(page.getByLabel("Tutar", { exact: true })).toBeFocused();
  await page.getByRole("button", { name: "Geri" }).click();
  await page.getByRole("button", { name: "Geri" }).click();

  await search.fill("MACFit");
  await page
    .getByRole("button", { name: /MACFit/ })
    .first()
    .click();
  await expect(page.getByText(/fiyatından başlayan/)).toBeVisible();
  await page.getByLabel("Ödeme türü").selectOption("Çoklu kulüp");
  await expect(page.getByText(/fiyatından başlayan/)).toHaveCount(0);
  await page.getByRole("button", { name: "Geri" }).click();

  await search.fill("Kira");
  await page
    .getByRole("button")
    .filter({ has: page.getByText("Kira", { exact: true }) })
    .click();
  await expect(
    page.getByText("Bu ödeme kişiye göre değişir. Kendi tutarını yaz."),
  ).toBeVisible();
  await page.getByLabel("Tutar", { exact: true }).fill("15000");
  await page.getByRole("button", { name: "Kaydet" }).click();
  await expect(page).toHaveURL(/\/abonelikler$/);
  await expect(page.getByRole("link", { name: /^Kira/ }).first()).toBeVisible();

  await deleteAccount(page, email);
});
