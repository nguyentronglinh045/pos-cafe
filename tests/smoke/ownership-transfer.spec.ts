import { expect, test } from "@playwright/test";
import { loginAsAdmin } from "./helpers";

test("ownership transfer keeps its proof through a focus change and returns to the paired PIN screen", async ({ page }, info) => {
  const viewport = page.viewportSize();
  if (info.project.name === "portrait" && viewport) {
    await page.setViewportSize({ width: viewport.height, height: viewport.width });
  }
  await page.goto("/?ownership-transfer-mock=1");
  await loginAsAdmin(page);
  await page.getByTestId("nav-settings").click();
  await page.getByTestId("settings-section-transfer").click();
  const panel = page.getByTestId("ownership-transfer-panel");
  const field = (name: string) => panel.getByTestId(`ownership-transfer-${name}`);
  await field("start").click();
  await expect(field("owner-email")).toHaveValue("");
  await field("owner-email").fill("owner@example.test");
  await field("send-owner").click();
  await field("owner-code").fill("540218");
  await field("verify-owner").click();
  await field("recipient").selectOption({ label: "Người nhận thử" });
  await field("recipient-email").fill("recipient@example.test");
  await field("send-recipient").click();
  await expect(field("recipient-code")).toBeVisible();

  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(field("recipient-code")).toBeVisible();
  await field("recipient-code").fill("871245");
  await field("confirm").click();
  const pin = page.getByTestId("passcode-screen");
  await expect(pin).toBeVisible();
  await expect(pin.getByText("Đã chuyển quyền. Vui lòng đăng nhập lại.", { exact: true })).toBeVisible();
  await expect(page.getByTestId("store-pairing-screen")).toHaveCount(0);
});
