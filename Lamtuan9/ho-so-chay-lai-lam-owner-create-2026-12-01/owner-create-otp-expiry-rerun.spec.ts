import { expect, test } from "@playwright/test";

/**
 * Supplemental QA evidence, not part of ac85c0c.
 * The server expiry contract is independently covered by ownerProvisioningModel.test.ts;
 * here the browser receives its exact A_OTP_EXPIRED response deterministically.
 */
test("QA-LAM-OTP-EXPIRED: countdown, expired error, accessible controls", async ({ page }, testInfo) => {
  await page.clock.install();
  await page.goto("/?owner-create-mock=1");
  await page.getByTestId("go-create-store").click();
  await page.getByTestId("owner-create-email").fill(`lam-qa-${crypto.randomUUID()}@example.com`);
  await page.getByTestId("owner-create-name").fill("Quán kiểm tra OTP hết hạn");
  await page.getByTestId("owner-create-pin").fill("638251");
  await page.getByTestId("owner-create-send").click();
  await expect(page.getByTestId("owner-create-otp")).toBeVisible();
  await expect(page.getByTestId("owner-create-send")).toBeDisabled();

  let expiredReplies = 0;
  await page.route("**/__pos_owner_mock/verify", async route => {
    expiredReplies += 1;
    await route.fulfill({
      status: 400,
      contentType: "application/json",
      headers: { "X-POS-Mock-Now": String(Date.now()) },
      body: JSON.stringify({ ok: false, code: "A_OTP_EXPIRED" }),
    });
  });
  await page.clock.fastForward(10 * 60_000 + 1_000);
  await expect(page.getByTestId("owner-create-send")).toHaveText("Gửi lại");
  await expect(page.getByTestId("owner-create-send")).toBeEnabled();
  await page.getByTestId("owner-create-otp").fill("012345");
  await page.getByTestId("owner-create-verify").click();
  await expect(page.getByRole("alert")).toContainText("Mã xác minh đã hết hạn");
  await expect(page.getByTestId("owner-created-store-key")).toHaveCount(0);
  expect(expiredReplies).toBe(1);

  const measurements = await page.evaluate(() => {
    const verify = document.querySelector<HTMLElement>("[data-testid=owner-create-verify]");
    const resend = document.querySelector<HTMLElement>("[data-testid=owner-create-send]");
    return {
      viewport: `${window.innerWidth}x${window.innerHeight}`,
      horizontalOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      verticalScroll: Math.max(0, document.documentElement.scrollHeight - document.documentElement.clientHeight),
      verifyButtonHeight: verify?.getBoundingClientRect().height ?? 0,
      resendButtonHeight: resend?.getBoundingClientRect().height ?? 0,
    };
  });
  expect(measurements.horizontalOverflow).toBeLessThanOrEqual(1);
  expect(measurements.verifyButtonHeight).toBeGreaterThanOrEqual(44);
  expect(measurements.resendButtonHeight).toBeGreaterThanOrEqual(44);
  console.log("QA-LAM-MEASURE", JSON.stringify(measurements));

  const screenshot = testInfo.outputPath(`otp-het-han-${testInfo.project.name}.png`);
  await page.screenshot({ path: screenshot, fullPage: true });
  await testInfo.attach("OTP hết hạn - trạng thái giao diện", { path: screenshot, contentType: "image/png" });
});
