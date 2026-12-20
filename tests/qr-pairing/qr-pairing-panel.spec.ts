import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import { loginAsAdmin } from "../smoke/helpers";
import { readQrInBrowser } from "./qrImages";

// Settings panel of add-qr-device-pairing on the mock dev server (QRP-T08 to QRP-T10).
const WARNING = "Lưu ý: mỗi mã QR dùng được trong 5 phút; ai có mã còn hạn đều ghép được máy vào quán. Không đăng ảnh mã ở nơi công khai.";
const INSTRUCTIONS = "Quét bằng camera điện thoại, hoặc mở POS Cafe → Đã có quán → Nhập ảnh mã QR.";

async function openPairingPanel(page: Page) {
  await page.goto("/");
  await loginAsAdmin(page);
  await page.getByTestId("nav-settings").click();
  await page.getByTestId("settings-drawer").getByTestId("settings-section-pairing").click();
  await expect(page.getByTestId("pairing-qr-image")).toBeVisible();
}

const pngSize = (bytes: Buffer) => ({ width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) });

test("TC-QRP-01 (mock), TC-QRP-28 (b): the owner sees a QR of at least 240 px with the link of the open origin, expiry, countdown, warning and instructions", async ({ page, context }, testInfo) => {
  await openPairingPanel(page);
  const link = await readQrInBrowser(context, await page.getByTestId("pairing-qr-image").screenshot());
  const origin = new URL(page.url()).origin;
  expect(link?.startsWith(`${origin}/#pair-token=`)).toBe(true);
  expect(link?.slice(`${origin}/#pair-token=`.length)).toMatch(/^[A-Za-z0-9_-]{43}$/);
  const box = await page.getByTestId("pairing-qr-image").boundingBox();
  expect(box!.width).toBeGreaterThanOrEqual(240);
  expect(box!.height).toBeGreaterThanOrEqual(240);
  await expect(page.getByTestId("pairing-expires-at")).toHaveText(/^Hết hạn lúc \d{2}:\d{2}$/);
  await expect(page.getByTestId("pairing-countdown")).toHaveText(/^Còn [45]:\d{2}$/);
  await expect(page.getByTestId("pairing-warning")).toHaveText(WARNING);
  await expect(page.getByTestId("pairing-instructions")).toHaveText(INSTRUCTIONS);
  expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).__posQrPairingLog))
    .toEqual(expect.arrayContaining([{ name: "issueCode" }]));
  await expect(page.getByTestId("pairing-qr-panel").getByRole("button", { name: /link|liên kết/i })).toHaveCount(0);
  const shot = testInfo.outputPath("settings-pairing.png");
  await page.getByTestId("settings-drawer").screenshot({ path: shot });
  await testInfo.attach("settings-pairing.png", { path: shot, contentType: "image/png" });
});

test("TC-QRP-05 (file), TC-QRP-06 (a): the PNG is 720 × 960 with the store number in its name; copying puts one image/png on the clipboard", async ({ page, context }, testInfo) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await openPairingPanel(page);
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByTestId("pairing-download-image").click()]);
  expect(download.suggestedFilename()).toMatch(/^ghep-may-quan-0001-\d{4}\.png$/);
  const file = testInfo.outputPath("pairing.png");
  await download.saveAs(file);
  const bytes = await readFile(file);
  expect(bytes.subarray(1, 4).toString("latin1")).toBe("PNG");
  expect(pngSize(bytes)).toEqual({ width: 720, height: 960 });
  await testInfo.attach("pairing.png", { path: file, contentType: "image/png" });
  // The PNG reads back to the link shown in the panel (QRP-T10).
  const shown = await readQrInBrowser(context, await page.getByTestId("pairing-qr-image").screenshot());
  expect(await readQrInBrowser(context, bytes)).toBe(shown);

  await page.evaluate(() => {
    const clipboard = navigator.clipboard as Clipboard & { writeTextCalls?: number };
    const original = clipboard.writeText.bind(clipboard);
    clipboard.writeText = (text: string) => { clipboard.writeTextCalls = (clipboard.writeTextCalls ?? 0) + 1; return original(text); };
  });
  await page.getByTestId("pairing-copy-image").click();
  await expect(page.getByText("Đã sao chép ảnh mã QR.")).toBeVisible();
  const clipboard = await page.evaluate(async () => {
    const items = await navigator.clipboard.read();
    const writeTextCalls = (navigator.clipboard as Clipboard & { writeTextCalls?: number }).writeTextCalls ?? 0;
    const png = new Uint8Array(await (await items[0].getType("image/png")).arrayBuffer());
    let binary = "";
    for (const byte of png) binary += String.fromCharCode(byte);
    return { types: items.map(item => [...item.types]), writeTextCalls, png: btoa(binary) };
  });
  expect({ types: clipboard.types, writeTextCalls: clipboard.writeTextCalls }).toEqual({ types: [["image/png"]], writeTextCalls: 0 });
  expect(await readQrInBrowser(context, Buffer.from(clipboard.png, "base64"))).toBe(shown);
});

test("TC-QRP-06 (b): without ClipboardItem the panel says so and the download still works", async ({ page }) => {
  await page.addInitScript(() => { delete (window as unknown as Record<string, unknown>).ClipboardItem; });
  await openPairingPanel(page);
  await page.getByTestId("pairing-copy-image").click();
  await expect(page.getByText("Không sao chép được ảnh. Hãy bấm Tải ảnh.")).toBeVisible();
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByTestId("pairing-download-image").click()]);
  expect(download.suggestedFilename()).toMatch(/\.png$/);
});

test("leaving the window and coming back re-checks permissions without a new code or a reset countdown", async ({ page }) => {
  await page.clock.install();
  await openPairingPanel(page);
  const issued = () => page.evaluate(() =>
    ((window as unknown as Record<string, unknown>).__posQrPairingLog as Array<{ name: string }>)
      .filter(entry => entry.name === "issueCode").length);
  expect(await issued()).toBe(1);
  const expiry = await page.getByTestId("pairing-expires-at").textContent();
  await page.clock.runFor(60_000);
  await expect(page.getByTestId("pairing-countdown")).toHaveText(/^Còn [34]:\d{2}$/);
  // Window focus and a tab shown again both make PermissionLifecycle re-check permissions with the server.
  for (const leave of ["focus", "visibility"] as const) {
    await page.evaluate(kind => {
      if (kind === "focus") window.dispatchEvent(new Event("focus"));
      else document.dispatchEvent(new Event("visibilitychange"));
    }, leave);
    await expect(page.getByTestId("permission-verification-gate")).toHaveCount(0);
    await expect(page.getByTestId("pairing-qr-image")).toBeVisible();
  }
  // A new code would restart the countdown at 5:00.
  await page.clock.runFor(1_000);
  await expect(page.getByTestId("pairing-countdown")).toHaveText(/^Còn [34]:\d{2}$/);
  await expect(page.getByTestId("pairing-expires-at")).toHaveText(expiry!);
  expect(await issued()).toBe(1);
});
