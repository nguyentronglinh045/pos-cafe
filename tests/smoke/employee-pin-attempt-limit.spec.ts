import { expect, test } from "@playwright/test";
import type { Locator } from "@playwright/test";

// TC-PINL-10 (add-employee-pin-attempt-limit): full browser flow on the mock adapter.
// The mock counts wrong PINs per employee like the server: ten wrong PINs lock PIN sign-in
// for 600 seconds, and only that employee is locked. Forgot PIN clears the owner's lock.
const OWNER = "30000000-0000-4000-8000-000000000011";
const CASHIER = "30000000-0000-4000-8000-000000000013";
const WAITER = "30000000-0000-4000-8000-000000000014";
const START = new Date("2026-12-21T08:10:00.000Z");
const LOCK_AT = new Date("2026-12-21T08:12:00.000Z");
const OWNER_LOCK_AT = new Date("2026-12-21T08:15:00.000Z");
const WRONG = "000000";

async function enterPin(passcode: Locator, pin: string) {
  for (const digit of pin) await passcode.getByTestId(`pin-${digit}`).click();
  await passcode.getByTestId("unlock-button").click();
}

const keypad = (passcode: Locator) => [
  ...Array.from({ length: 10 }, (_, digit) => passcode.getByTestId(`pin-${digit}`)),
  passcode.getByTestId("pin-backspace"),
  passcode.getByTestId("unlock-button"),
];

async function expectKeypad(passcode: Locator, enabled: boolean) {
  for (const key of keypad(passcode).slice(0, 11)) {
    if (enabled) await expect(key).toBeEnabled();
    else await expect(key).toBeDisabled();
  }
  if (!enabled) await expect(passcode.getByTestId("unlock-button")).toBeDisabled();
}

async function wrongUntilWarning(passcode: Locator, who: string) {
  const error = passcode.getByTestId("pin-error");
  for (let attempt = 1; attempt <= 9; attempt += 1) {
    await enterPin(passcode, WRONG);
    const text = attempt < 6
      ? "PIN không đúng. Vui lòng thử lại."
      : `PIN không đúng. Bạn đã nhập sai ${attempt} lần. Sai thêm ${10 - attempt} lần, đăng nhập bằng PIN sẽ bị chặn 10 phút.`;
    await expect(error, `${who}, attempt ${attempt}`).toHaveText(text);
  }
}

test("ten wrong PINs lock only that employee and Forgot PIN unlocks the owner", async ({ page }, info) => {
  const viewport = page.viewportSize();
  if (info.project.name === "portrait" && viewport) {
    await page.setViewportSize({ width: viewport.height, height: viewport.width });
  }
  await page.clock.install({ time: START });
  await page.goto("/?forgot-owner-pin-mock=1");
  await page.getByTestId("go-store-pairing").click();
  await page.getByTestId("store-key-input").fill("0001-X8F3QA");
  await page.getByTestId("go-passcode").click();
  const passcode = page.getByTestId("passcode-screen");
  const message = passcode.getByTestId("pin-lockout-message");
  const countdown = passcode.getByTestId("pin-lockout-countdown");
  const cashierName = (await passcode.getByTestId(`employee-${CASHIER}`).innerText()).split("\n")[0].trim();
  const ownerName = (await passcode.getByTestId(`employee-${OWNER}`).innerText()).split("\n")[0].trim();

  // Step 1: the cashier's tenth wrong PIN locks the keypad until 15:22 store time (Asia/Saigon).
  await passcode.getByTestId(`employee-${CASHIER}`).click();
  await wrongUntilWarning(passcode, "cashier");
  await page.clock.pauseAt(LOCK_AT);
  await enterPin(passcode, WRONG);
  await expect(message).toHaveText(`PIN của ${cashierName} đang bị chặn tới 15:22.`);
  await expect(countdown).toHaveText("Còn 10:00");
  await expect(passcode.getByTestId("pin-error")).toHaveCount(0);
  await expectKeypad(passcode, false);
  await page.clock.runFor(1000);
  await expect(countdown).toHaveText("Còn 9:59");
  await page.clock.resume();

  // Step 2: another employee still signs in on the same device, then locks the session.
  await passcode.getByTestId(`employee-${WAITER}`).click();
  await expect(message).toHaveCount(0);
  await expectKeypad(passcode, true);
  await enterPin(passcode, "384729");
  await expect(page.getByTestId("floor-view")).toBeVisible();
  await page.getByTestId("nav-lock").click();
  await expect(passcode).toBeVisible();
  await passcode.getByTestId(`employee-${CASHIER}`).click();
  await expect(message).toHaveText(`PIN của ${cashierName} đang bị chặn tới 15:22.`);
  await expectKeypad(passcode, false);

  // Step 3: the owner is locked too, and Forgot PIN stays available and clears the lock.
  await passcode.getByTestId(`employee-${OWNER}`).click();
  await wrongUntilWarning(passcode, "owner");
  await page.clock.pauseAt(OWNER_LOCK_AT);
  await enterPin(passcode, WRONG);
  await expect(message).toHaveText(`PIN của ${ownerName} đang bị chặn tới 15:25.`);
  await expectKeypad(passcode, false);
  await page.clock.resume();
  const recovery = passcode.getByTestId("forgot-owner-pin");
  await expect(recovery).toBeEnabled();
  await recovery.click();
  const dialog = page.getByRole("dialog", { name: "Quên mã PIN" });
  await dialog.getByRole("button", { name: "Gửi mã xác minh" }).click();
  await dialog.getByLabel("Mã xác minh", { exact: true }).fill("540219");
  await dialog.getByLabel("PIN mới", { exact: true }).fill("538124");
  await dialog.getByLabel("Nhập lại PIN mới", { exact: true }).fill("538124");
  await dialog.getByRole("button", { name: "Đặt lại PIN" }).click();
  await expect(dialog.getByRole("status")).toHaveText("Đã đặt PIN mới. Vui lòng đăng nhập lại.");
  await dialog.getByRole("button", { name: "Về màn nhập PIN" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(message).toHaveCount(0);
  await expect(countdown).toHaveCount(0);
  await expectKeypad(passcode, true);

  // Step 4: the new owner PIN opens POS.
  await enterPin(passcode, "538124");
  await expect(page.getByTestId("floor-view")).toBeVisible();
  await expect(page.getByText(`Xin chào ${ownerName}`, { exact: true })).toBeVisible();
});
