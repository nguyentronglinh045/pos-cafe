import { expect, test, type Page } from "@playwright/test";

// E2E mock of the QR pairing link (add-qr-device-pairing, QRP-T07). The mock plan is loaded with
// addInitScript so it is back after every reload; the call log starts empty on every page.
const TOKEN_A = "A".repeat(20) + "a-_" + "1".repeat(20);
const TOKEN_A2 = "B".repeat(20) + "b-_" + "2".repeat(20);
const KEY_B = "0022-X8F3QA";
const REDEEMING = "Đang ghép máy bằng mã QR…";
const UNAVAILABLE = "Chưa ghép được máy lúc này. Hãy quét lại mã QR hoặc nhập lại ảnh mã.";
const CODE_INVALID = "Mã QR đã hết hạn hoặc không còn hiệu lực. Nhờ quản lý mở mã mới trong Cài đặt.";

type Plan = {
  tokens?: Array<{ token: string; result?: unknown; delayMs?: number; hold?: boolean }>;
  pairStore?: Array<{ result?: unknown; delayMs?: number; hold?: boolean }>;
};

async function withPlan(page: Page, plan: Plan) {
  await page.addInitScript(value => { (window as unknown as Record<string, unknown>).__posQrPairingPlan = value; }, plan);
}

const callLog = (page: Page) => page.evaluate(() =>
  ((window as unknown as Record<string, unknown>).__posQrPairingLog as Array<{ name: string; tokenIndex?: number }>) ?? []);
const calls = async (page: Page, name: string) => (await callLog(page)).filter(entry => entry.name === name);

async function startKeyPairing(page: Page) {
  await page.goto("/");
  await page.getByTestId("go-store-pairing").click();
  await page.getByTestId("store-key-input").fill(KEY_B);
  await page.getByTestId("go-passcode").click();
}

test("TC-QRP-04 (mock), TC-QRP-21 (mock): the link pairs an unpaired device and leaves no token behind", async ({ page }) => {
  await withPlan(page, { tokens: [{ token: TOKEN_A, delayMs: 800, result: { kind: "paired", storeNo: 11 } }] });
  await page.goto(`/#pair-token=${TOKEN_A}`);
  await expect(page.getByTestId("pairing-status")).toHaveText(REDEEMING);
  expect(page.url()).not.toContain("#");
  await expect(page.getByText("Đã ghép thiết bị")).toBeVisible();
  await expect(page.getByTestId("passcode-screen")).toBeVisible();
  expect(await calls(page, "redeemCode")).toEqual([{ name: "redeemCode", tokenIndex: 0 }]);
  const stored = await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }) + location.href);
  expect(stored).not.toContain(TOKEN_A);
});

test("TC-QRP-08, TC-QRP-11 (client): expired and malformed links show PAIRING_CODE_INVALID", async ({ page }) => {
  await withPlan(page, { tokens: [{ token: TOKEN_A, result: { kind: "error", code: "PAIRING_CODE_INVALID" } }] });
  await page.goto(`/#pair-token=${TOKEN_A}`);
  await expect(page.getByTestId("pairing-status")).toHaveText(CODE_INVALID);
  await expect(page.getByTestId("store-key-input")).toBeEnabled();
  await expect(page.getByTestId("pairing-import-button")).toBeEnabled();
  for (const fragment of ["pair-token=abc", `pair-token=${TOKEN_A}&x=1`]) {
    // A new page each time: going to a URL that only differs by its fragment stays on the same page.
    await page.goto("about:blank");
    await page.goto(`/#${fragment}`);
    await expect(page.getByTestId("pairing-status")).toHaveText(CODE_INVALID);
    expect(page.url()).not.toContain("#");
    expect(await calls(page, "redeemCode")).toHaveLength(0);
  }
});

test("TC-QRP-07 (e): a second link during the exchange is dropped", async ({ page }) => {
  await withPlan(page, { tokens: [
    { token: TOKEN_A, delayMs: 1500, result: { kind: "paired", storeNo: 11 } },
    { token: TOKEN_A2, result: { kind: "paired", storeNo: 12 } },
  ] });
  await page.goto(`/#pair-token=${TOKEN_A}`);
  await expect(page.getByTestId("pairing-status")).toHaveText(REDEEMING);
  await page.evaluate(token => { location.hash = `pair-token=${token}`; }, TOKEN_A2);
  await expect.poll(() => page.url()).not.toContain("#");
  await expect(page.getByTestId("passcode-screen")).toBeVisible();
  expect(await calls(page, "redeemCode")).toEqual([{ name: "redeemCode", tokenIndex: 0 }]);
});

test("TC-QRP-07 (f1): a link during a key attempt is dropped", async ({ page }) => {
  await withPlan(page, { pairStore: [{ delayMs: 1500 }], tokens: [{ token: TOKEN_A, result: { kind: "paired", storeNo: 11 } }] });
  await startKeyPairing(page);
  await page.evaluate(token => { location.hash = `pair-token=${token}`; }, TOKEN_A);
  await expect.poll(() => page.url()).not.toContain("#");
  await expect(page.getByTestId("passcode-screen")).toBeVisible();
  expect(await calls(page, "redeemCode")).toHaveLength(0);
});

test("TC-QRP-07 (f2): during a link attempt only the key field and the exits stay usable", async ({ page }) => {
  await withPlan(page, { tokens: [{ token: TOKEN_A, delayMs: 2500, result: { kind: "paired", storeNo: 11 } }] });
  await page.goto(`/#pair-token=${TOKEN_A}`);
  await expect(page.getByTestId("pairing-status")).toHaveText(REDEEMING);
  await expect(page.getByTestId("go-passcode")).toBeDisabled();
  await expect(page.getByTestId("pairing-import-button")).toBeDisabled();
  await expect(page.getByTestId("store-key-input")).toBeEnabled();
  await expect(page.getByRole("button", { name: "Quay lại" })).toBeEnabled();
  await expect(page.getByRole("button", { name: "Chưa có quán? Tạo quán mới" })).toBeEnabled();
  await page.getByTestId("store-key-input").fill(KEY_B);
  await page.getByTestId("store-key-input").press("Enter");
  await expect(page.getByTestId("passcode-screen")).toBeVisible();
  expect(await calls(page, "pairStore")).toHaveLength(0);
  expect(await calls(page, "redeemCode")).toHaveLength(1);
});

test.describe("TC-QRP-07 (f4): leaving an attempt", () => {
  async function markPage(page: Page) {
    await page.evaluate(() => { (window as unknown as Record<string, unknown>).__qrpBeforeReload = true; });
  }
  async function expectReloaded(page: Page, screen: string) {
    await expect.poll(() => page.evaluate(() => (window as unknown as Record<string, unknown>).__qrpBeforeReload)).toBeUndefined();
    await expect(page.getByTestId(screen)).toBeVisible();
    expect(page.url()).not.toContain("#");
    const log = await callLog(page);
    expect(log.filter(entry => ["unpairStore", "redeemCode", "pairStore"].includes(entry.name))).toEqual([]);
    await expect(page.getByText("Đã ghép thiết bị")).toHaveCount(0);
    await expect(page.getByTestId("passcode-screen")).toHaveCount(0);
    expect(await page.evaluate(() => sessionStorage.getItem("pos-cafe:pairing-target"))).toBeNull();
  }

  test("(f4-a) back during a held link exchange reloads to the landing screen", async ({ page }) => {
    await withPlan(page, { tokens: [{ token: TOKEN_A, hold: true }] });
    await page.goto(`/#pair-token=${TOKEN_A}`);
    await expect(page.getByTestId("pairing-status")).toHaveText(REDEEMING);
    await markPage(page);
    page.on("dialog", dialog => { throw new Error(`Unexpected dialog: ${dialog.message()}`); });
    await page.getByRole("button", { name: "Quay lại" }).click();
    await expectReloaded(page, "landing-screen");
  });

  test("(f4-b) create store during a held key attempt reloads to the create-store screen", async ({ page }) => {
    await withPlan(page, { pairStore: [{ hold: true }] });
    await startKeyPairing(page);
    await expect(page.getByTestId("go-passcode")).toBeDisabled();
    await markPage(page);
    await page.getByRole("button", { name: "Chưa có quán? Tạo quán mới" }).click();
    await expectReloaded(page, "create-store-preview-notice");
  });

  test("(f4-g) the reload still happens when sessionStorage refuses writes", async ({ page }) => {
    await withPlan(page, { pairStore: [{ hold: true }] });
    await page.addInitScript(() => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function setItem(this: Storage, key: string, value: string) {
        if (this === window.sessionStorage) throw new DOMException("blocked", "SecurityError");
        return original.call(this, key, value);
      };
    });
    await startKeyPairing(page);
    await expect(page.getByTestId("go-passcode")).toBeDisabled();
    await markPage(page);
    await page.getByRole("button", { name: "Chưa có quán? Tạo quán mới" }).click();
    await expectReloaded(page, "landing-screen");
  });

  test("(f4-d) back after a finished link error changes screen without reloading", async ({ page }) => {
    await withPlan(page, { tokens: [{ token: TOKEN_A, result: { kind: "error", code: "PAIRING_UNAVAILABLE" } }] });
    await page.goto(`/#pair-token=${TOKEN_A}`);
    await expect(page.getByTestId("pairing-status")).toHaveText(UNAVAILABLE);
    await expect(page.getByTestId("go-passcode")).toBeEnabled();
    await expect(page.getByTestId("pairing-import-button")).toBeEnabled();
    await markPage(page);
    await page.getByRole("button", { name: "Quay lại" }).click();
    await expect(page.getByTestId("landing-screen")).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).__qrpBeforeReload)).toBe(true);
    expect(await page.evaluate(() => sessionStorage.getItem("pos-cafe:pairing-target"))).toBeNull();
  });

  test("(f4-e) create store after a failed key attempt changes screen without reloading", async ({ page }) => {
    await withPlan(page, { pairStore: [{ result: { kind: "error", code: "AUTH_REQUIRED", message: "Phiên cửa hàng không hợp lệ." } }] });
    await startKeyPairing(page);
    await expect(page.getByText("Phiên cửa hàng không hợp lệ.")).toBeVisible();
    await expect(page.getByTestId("go-passcode")).toBeEnabled();
    await expect(page.getByTestId("pairing-import-button")).toBeEnabled();
    await markPage(page);
    await page.getByRole("button", { name: "Chưa có quán? Tạo quán mới" }).click();
    await expect(page.getByTestId("create-store-preview-notice")).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).__qrpBeforeReload)).toBe(true);
  });
});

test("TC-QRP-23 (e): the pairing instructions wrap on a 375 × 812 phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByTestId("go-store-pairing").click();
  const instructions = page.getByTestId("store-pairing-instructions");
  await expect(instructions).toHaveText("Nhập Store Key do quản lý cung cấp, hoặc quét mã QR trong Cài đặt của máy đã ghép.");
  const size = await instructions.evaluate(element => ({ scroll: element.scrollWidth, client: element.clientWidth }));
  expect(size.scroll).toBeLessThanOrEqual(size.client);
});
