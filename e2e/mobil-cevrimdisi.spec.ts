import { expect, test } from "@playwright/test";

import { deleteAccount, register, uniqueEmail } from "./helpers";

test.use({ viewport: { width: 360, height: 800 } });

test("360 px telefonda ana sayfa ve panel taşmaz", async ({ page }) => {
  await page.goto("/");
  const homeOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(homeOverflow).toBeLessThanOrEqual(1);

  const email = uniqueEmail("e2e-mobil");
  await register(page, email);
  await page.goto("/panel");
  const panelOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(panelOverflow).toBeLessThanOrEqual(1);
  await deleteAccount(page, email);
});

test("çevrimdışı ana sayfa açılır", async ({ page, context }) => {
  const email = uniqueEmail("e2e-offline");
  await register(page, email);
  await page.goto("/panel");
  await expect(
    page.getByRole("heading", { name: "3 aboneliğini ekle, harcamanı gör" }),
  ).toBeVisible();

  await expect
    .poll(async () =>
      page.evaluate(async () => {
        if (!("serviceWorker" in navigator) || !navigator.serviceWorker.controller) {
          return false;
        }
        const cache = await caches.open("abonem-pwa-3-panel");
        return Boolean(await cache.match("/panel"));
      }),
    )
    .toBe(true);

  await context.setOffline(true);
  await page.goto("/");
  await expect(page).toHaveURL(/\/panel/);
  await expect(
    page.getByRole("heading", { name: "3 aboneliğini ekle, harcamanı gör" }),
  ).toBeVisible();
  await expect(
    page.getByText("Çevrimdışısın. Son gördüğün bilgiler gösteriliyor."),
  ).toBeVisible();
  await context.setOffline(false);
  await deleteAccount(page, email);
});
