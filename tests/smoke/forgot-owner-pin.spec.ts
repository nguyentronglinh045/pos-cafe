import { expect, test } from "@playwright/test";

test("only the owner can request a PIN reset before login and use the new PIN", async ({ page }, info) => {
  const viewport = page.viewportSize();
  if (info.project.name === "portrait" && viewport) {
    await page.setViewportSize({ width: viewport.height, height: viewport.width });
  }
  await page.goto("/?forgot-owner-pin-mock=1");
  await page.getByTestId("go-store-pairing").click();
  await page.getByTestId("store-key-input").fill("0001-X8F3QA");
  await page.getByTestId("go-passcode").click();

  const passcode = page.getByTestId("passcode-screen");
  const owner = passcode.getByTestId("employee-30000000-0000-4000-8000-000000000011");
  const cashier = passcode.getByTestId("employee-30000000-0000-4000-8000-000000000013");
  const recovery = passcode.getByTestId("forgot-owner-pin");
  await owner.click();
  await expect(recovery).toBeVisible();
  await cashier.click();
  await expect(recovery).toHaveCount(0);

  await owner.click();
  await recovery.click();
  const dialog = page.getByRole("dialog", { name: "Quên mã PIN" });
  await expect(dialog.getByLabel(/email/i)).toHaveCount(0);
  await dialog.getByRole("button", { name: "Gửi mã xác minh" }).click();
  await dialog.getByLabel("Mã xác minh", { exact: true }).fill("540219");
  await dialog.getByLabel("PIN mới", { exact: true }).fill("538124");
  await dialog.getByLabel("Nhập lại PIN mới", { exact: true }).fill("538124");
  await dialog.getByRole("button", { name: "Đặt lại PIN" }).click();
  await expect(dialog.getByRole("status")).toHaveText("Đã đặt PIN mới. Vui lòng đăng nhập lại.");
  await dialog.getByRole("button", { name: "Về màn nhập PIN" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(passcode).toBeVisible();

  for (const digit of "123456") await passcode.getByTestId(`pin-${digit}`).click();
  await passcode.getByTestId("unlock-button").click();
  await expect(passcode.getByText("PIN không đúng. Vui lòng thử lại.", { exact: true })).toBeVisible();

  for (const digit of "538124") await passcode.getByTestId(`pin-${digit}`).click();
  await passcode.getByTestId("unlock-button").click();
  await expect(page.getByTestId("floor-view")).toBeVisible();
});
