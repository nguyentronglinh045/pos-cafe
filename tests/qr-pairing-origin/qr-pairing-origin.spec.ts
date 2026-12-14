import { expect, test, type Page } from "@playwright/test";
import { loginAsAdmin } from "../smoke/helpers";
import { qrPng, readQrInBrowser } from "../qr-pairing/qrImages";

// TC-QRP-28 (a), (c) with VITE_PUBLIC_APP_ORIGIN=https://pos.example.test on http://localhost:4173.
// (b), without the variable, is TC-QRP-01 in tests/qr-pairing/qr-pairing-panel.spec.ts.
const PUBLIC_ORIGIN = "https://pos.example.test";
const OPEN_ORIGIN = "http://localhost:4173";
const TOKEN_A = "A".repeat(20) + "a-_" + "1".repeat(20);

const redeems = (page: Page) => page.evaluate(() =>
  (((window as unknown as Record<string, unknown>).__posQrPairingLog as Array<{ name: string; tokenIndex?: number }>) ?? [])
    .filter(entry => entry.name === "redeemCode"));

test("(a): the panel QR carries the public origin, not the origin in use", async ({ page, context }) => {
  await page.goto("/");
  expect(new URL(page.url()).origin).toBe(OPEN_ORIGIN);
  await loginAsAdmin(page);
  await page.getByTestId("nav-settings").click();
  await page.getByTestId("settings-drawer").getByTestId("settings-section-pairing").click();
  const qr = page.getByTestId("pairing-qr-image");
  await expect(qr).toBeVisible();
  const link = await readQrInBrowser(context, await qr.screenshot());
  expect(link).toMatch(/^https:\/\/pos\.example\.test\/#pair-token=[A-Za-z0-9_-]{43}$/);
});

test("(c): images with the public origin and with the open origin are both accepted", async ({ browser }) => {
  for (const origin of [PUBLIC_ORIGIN, OPEN_ORIGIN]) {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.addInitScript(token => {
      (window as unknown as Record<string, unknown>).__posQrPairingPlan = { tokens: [{ token, result: { kind: "paired", storeNo: 1 } }] };
    }, TOKEN_A);
    await page.goto("/");
    await page.getByTestId("go-store-pairing").click();
    await expect(page.getByTestId("pairing-import-button")).toBeEnabled();
    const [chooser] = await Promise.all([page.waitForEvent("filechooser"), page.getByTestId("pairing-import-button").click()]);
    await chooser.setFiles({ name: "qr.png", mimeType: "image/png", buffer: qrPng(`${origin}/#pair-token=${TOKEN_A}`) });
    await expect(page.getByTestId("passcode-screen")).toBeVisible();
    expect(await redeems(page)).toEqual([{ name: "redeemCode", tokenIndex: 0 }]);
    await context.close();
  }
});
