import { expect, test, type Page } from "@playwright/test";
import { loginAsAdmin } from "../smoke/helpers";
import { encodePng, headers, padTo, qrGifTwoFrames, qrPng, readQrInBrowser } from "./qrImages";

// E2E mock of image import on the pairing screen (add-qr-device-pairing, QRP-T11).
const TOKEN_A = "A".repeat(20) + "a-_" + "1".repeat(20);
const TOKEN_A2 = "B".repeat(20) + "b-_" + "2".repeat(20);
const READING = "Đang đọc mã…";
const TOO_LARGE = "Ảnh lớn hơn 10 MB. Hãy chọn ảnh nhỏ hơn.";
const UNREADABLE = "Không đọc được mã QR trong ảnh. Hãy chọn ảnh rõ hơn và chụp đủ cả mã.";
const NOT_POS = "Ảnh này không chứa mã ghép POS Cafe.";
const JSQR = /\/jsqr[^/]*\.js(\?|$)/i;

type Plan = { tokens?: Array<{ token: string; result?: unknown; hold?: boolean }> };

async function withPlan(page: Page, plan: Plan) {
  await page.addInitScript(value => { (window as unknown as Record<string, unknown>).__posQrPairingPlan = value; }, plan);
}
const callLog = (page: Page) => page.evaluate(() =>
  ((window as unknown as Record<string, unknown>).__posQrPairingLog as Array<{ name: string; tokenIndex?: number }>) ?? []);
const redeems = async (page: Page) => (await callLog(page)).filter(entry => entry.name === "redeemCode");

/** Counts createImageBitmap calls of the app page. */
async function countBitmaps(page: Page) {
  await page.addInitScript(() => {
    const original = window.createImageBitmap.bind(window);
    const target = window as unknown as Record<string, unknown>;
    target.__qrpBitmaps = 0;
    window.createImageBitmap = ((...args: Parameters<typeof createImageBitmap>) => {
      target.__qrpBitmaps = (target.__qrpBitmaps as number) + 1;
      return original(...args);
    }) as typeof createImageBitmap;
  });
}
const bitmaps = (page: Page) => page.evaluate(() => (window as unknown as Record<string, unknown>).__qrpBitmaps as number);

/** Holds every createImageBitmap call of the app page, so an image attempt stays in its reading step until released. */
async function holdImageRead(page: Page) {
  await page.addInitScript(() => {
    const original = window.createImageBitmap.bind(window);
    const target = window as unknown as Record<string, unknown>;
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    target.__qrpReleaseRead = release;
    target.__qrpHeldReads = 0;
    window.createImageBitmap = (async (...args: Parameters<typeof createImageBitmap>) => {
      target.__qrpHeldReads = (target.__qrpHeldReads as number) + 1;
      await gate;
      return original(...args);
    }) as typeof createImageBitmap;
  });
}
const heldReads = (page: Page) => page.evaluate(() => (window as unknown as Record<string, unknown>).__qrpHeldReads as number);
const releaseRead = (page: Page) => page.evaluate(() => ((window as unknown as Record<string, unknown>).__qrpReleaseRead as () => void)());

async function openPairingScreen(page: Page) {
  await page.goto("/");
  await page.getByTestId("go-store-pairing").click();
  await expect(page.getByTestId("pairing-import-button")).toBeEnabled();
}
async function importImage(page: Page, file: { name: string; mimeType: string; buffer: Buffer }) {
  const [chooser] = await Promise.all([page.waitForEvent("filechooser"), page.getByTestId("pairing-import-button").click()]);
  await chooser.setFiles(file);
}
const png = (name: string, buffer: Buffer) => ({ name, mimeType: "image/png", buffer });
const linkOf = (page: Page, token: string) => `${new URL(page.url()).origin}/#pair-token=${token}`;

test("TC-QRP-05: the PNG downloaded from the panel pairs another browser; choosing the file loads no jsqr file", async ({ browser }, testInfo) => {
  const owner = await browser.newContext();
  const ownerPage = await owner.newPage();
  await ownerPage.goto("/");
  await loginAsAdmin(ownerPage);
  await ownerPage.getByTestId("nav-settings").click();
  await ownerPage.getByTestId("settings-drawer").getByTestId("settings-section-pairing").click();
  const [download] = await Promise.all([ownerPage.waitForEvent("download"), ownerPage.getByTestId("pairing-download-image").click()]);
  const file = testInfo.outputPath(download.suggestedFilename());
  await download.saveAs(file);
  const image = await (await import("node:fs/promises")).readFile(file);
  const link = await readQrInBrowser(owner, image);
  const prefix = `${new URL(ownerPage.url()).origin}/#pair-token=`;
  expect(link!.slice(0, prefix.length)).toBe(prefix);
  expect(link!.slice(prefix.length)).toMatch(/^[A-Za-z0-9_-]{43}$/);
  const token = link!.split("=")[1];
  await owner.close();

  const phone = await browser.newContext();
  const page = await phone.newPage();
  await withPlan(page, { tokens: [{ token, result: { kind: "paired", storeNo: 1 } }] });
  const jsqrRequests: string[] = [];
  page.on("request", request => { if (JSQR.test(request.url())) jsqrRequests.push(request.url()); });
  await openPairingScreen(page);
  // DEC-QRP-24: the decoder came with the app, so a deploy since the page loaded cannot break the import.
  const beforeImport = jsqrRequests.length;
  await importImage(page, png(download.suggestedFilename(), image));
  await expect(page.getByTestId("passcode-screen")).toBeVisible();
  await expect(page.getByText("Đã ghép thiết bị")).toBeVisible();
  expect(await redeems(page)).toEqual([{ name: "redeemCode", tokenIndex: 0 }]);
  expect(jsqrRequests.length).toBe(beforeImport);
  await phone.close();
});

test("TC-QRP-30 (a), (c): a touch screen opens the rear camera and the photo pairs; a mouse sees no camera button", async ({ browser, page }) => {
  await openPairingScreen(page);
  await expect(page.getByTestId("pairing-capture-button")).toHaveCount(0);

  const phone = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  const phonePage = await phone.newPage();
  await withPlan(phonePage, { tokens: [{ token: TOKEN_A, result: { kind: "paired", storeNo: 1 } }] });
  await openPairingScreen(phonePage);
  expect(await phonePage.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(true);
  const capture = phonePage.getByTestId("pairing-capture-button");
  await expect(capture).toBeEnabled();
  await expect(phonePage.getByTestId("pairing-import-button")).toBeVisible();
  const [chooser] = await Promise.all([phonePage.waitForEvent("filechooser"), capture.click()]);
  expect(await chooser.element().getAttribute("capture")).toBe("environment");
  expect(chooser.isMultiple()).toBe(false);
  await chooser.setFiles(png("photo.png", qrPng(linkOf(phonePage, TOKEN_A))));
  await expect(phonePage.getByTestId("passcode-screen")).toBeVisible();
  expect(await redeems(phonePage)).toEqual([{ name: "redeemCode", tokenIndex: 0 }]);
  await phone.close();
});

test("TC-QRP-07 (f3): a link opened while the image is read is dropped", async ({ page }) => {
  await withPlan(page, { tokens: [{ token: TOKEN_A, result: { kind: "paired", storeNo: 1 } }, { token: TOKEN_A2, result: { kind: "paired", storeNo: 1 } }] });
  await holdImageRead(page);
  await openPairingScreen(page);
  await importImage(page, png("a.png", qrPng(linkOf(page, TOKEN_A))));
  await expect(page.getByTestId("pairing-status")).toHaveText(READING);
  await expect.poll(() => heldReads(page)).toBeGreaterThan(0);
  await page.evaluate(token => { window.location.hash = `pair-token=${token}`; }, TOKEN_A2);
  await expect.poll(() => page.url()).not.toContain("#");
  await releaseRead(page);
  await expect(page.getByTestId("passcode-screen")).toBeVisible();
  expect(await redeems(page)).toEqual([{ name: "redeemCode", tokenIndex: 0 }]);
  expect(page.url()).not.toContain("#");
});

test.describe("TC-QRP-07 (f4): leaving an image attempt", () => {
  test("(f4-c) back while the image is being read reloads to the landing screen", async ({ page }) => {
    await withPlan(page, { tokens: [{ token: TOKEN_A, result: { kind: "paired", storeNo: 1 } }] });
    await holdImageRead(page);
    await openPairingScreen(page);
    await importImage(page, png("a.png", qrPng(linkOf(page, TOKEN_A))));
    await expect(page.getByTestId("pairing-status")).toHaveText(READING);
    await expect.poll(() => heldReads(page)).toBeGreaterThan(0);
    await page.evaluate(() => { (window as unknown as Record<string, unknown>).__qrpBeforeReload = true; });
    page.on("dialog", dialog => { throw new Error(`Unexpected dialog: ${dialog.message()}`); });
    await page.getByRole("button", { name: "Quay lại" }).click();
    await expect.poll(() => page.evaluate(() => (window as unknown as Record<string, unknown>).__qrpBeforeReload)).toBeUndefined();
    await expect(page.getByTestId("landing-screen")).toBeVisible();
    const log = await callLog(page);
    expect(log.filter(entry => ["unpairStore", "redeemCode", "pairStore"].includes(entry.name))).toEqual([]);
    await expect(page.getByTestId("passcode-screen")).toHaveCount(0);
    expect(await page.evaluate(() => sessionStorage.getItem("pos-cafe:pairing-target"))).toBeNull();
  });

  test("(f4-f): a failed read ends the attempt; back changes screen without reloading", async ({ page }) => {
    await withPlan(page, { tokens: [{ token: TOKEN_A, result: { kind: "paired", storeNo: 1 } }] });
    await openPairingScreen(page);
    await importImage(page, png("gradient.png", gradientPng()));
    await expect(page.getByTestId("pairing-status")).toHaveText(UNREADABLE);
    await expect(page.getByTestId("go-passcode")).toBeEnabled();
    await expect(page.getByTestId("pairing-import-button")).toBeEnabled();
    await expect(page.getByTestId("store-key-input")).toBeEnabled();
    expect(await redeems(page)).toEqual([]);
    await page.evaluate(() => { (window as unknown as Record<string, unknown>).__qrpBeforeReload = true; });
    await page.getByRole("button", { name: "Quay lại" }).click();
    await expect(page.getByTestId("landing-screen")).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).__qrpBeforeReload)).toBe(true);
  });
});

test.describe("TC-QRP-13: images that cannot be used", () => {
  test("(a)–(e), (g), (i)–(k), (m)–(p): each shows its message, without decoding refused headers or redeeming", async ({ page }) => {
    await countBitmaps(page);
    const external: string[] = [];
    page.on("request", request => { if (new URL(request.url()).hostname === "example.com") external.push(request.url()); });
    await openPairingScreen(page);
    const origin = new URL(page.url()).origin;
    const cases: Array<{ id: string; file: { name: string; mimeType: string; buffer: Buffer }; message: string; decoded: boolean }> = [
      { id: "a", file: png("big.png", padTo(qrPng(`${origin}/#pair-token=${TOKEN_A}`), 10_485_761)), message: TOO_LARGE, decoded: false },
      { id: "b", file: png("doc.png", Buffer.from("%PDF-1.4\n%\xe2\xe3\xcf\xd3\n1 0 obj\n<<>>\nendobj\n", "latin1")), message: UNREADABLE, decoded: false },
      { id: "c", file: png("view.png", gradientPng()), message: UNREADABLE, decoded: true },
      { id: "d", file: png("promo.png", qrPng("https://example.com/khuyen-mai")), message: NOT_POS, decoded: true },
      { id: "e", file: png("other.png", qrPng(`https://pos-cafe-git-other.vercel.app/#pair-token=${TOKEN_A}`)), message: NOT_POS, decoded: true },
      { id: "g", file: png("huge.png", headers.png(8000, 6000)), message: UNREADABLE, decoded: false },
      { id: "i", file: png("bomb.png", headers.png(20000, 20000)), message: UNREADABLE, decoded: false },
      { id: "j", file: png("cut.png", headers.truncatedPng()), message: UNREADABLE, decoded: false },
      { id: "k", file: png("long.png", qrPng(`${origin}/#pair-token=${TOKEN_A}`.padEnd(2049, "x"), 3)), message: NOT_POS, decoded: true },
      { id: "m", file: { name: "exif.jpg", mimeType: "image/jpeg", buffer: headers.jpegWithExifThumbnail() }, message: UNREADABLE, decoded: false },
      { id: "n", file: { name: "down.bmp", mimeType: "image/bmp", buffer: headers.bmp40(8000, -6000) }, message: UNREADABLE, decoded: false },
      { id: "o", file: { name: "frame.gif", mimeType: "image/gif", buffer: headers.gifFrame(1, 20000) }, message: UNREADABLE, decoded: false },
      { id: "p", file: { name: "zero.bmp", mimeType: "image/bmp", buffer: headers.bmp40(0, 100) }, message: UNREADABLE, decoded: false },
    ];
    for (const { id, file, message, decoded } of cases) {
      const before = await bitmaps(page);
      await importImage(page, file);
      await expect(page.getByTestId("pairing-status"), `case (${id})`).toHaveText(message);
      await expect(page.getByTestId("pairing-import-button"), `case (${id})`).toBeEnabled();
      if (!decoded) expect(await bitmaps(page), `case (${id}) createImageBitmap`).toBe(before);
    }
    expect(await redeems(page)).toEqual([]);
    expect(external).toEqual([]);
  });

  test("(f), (h), (q): a 10 MB PNG, the first frame of a GIF and a file without type are read and redeemed once each", async ({ browser }) => {
    for (const make of [
      (link: string) => png("exact.png", padTo(qrPng(link), 10_485_760)),
      (link: string) => ({ name: "anim.gif", mimeType: "image/gif", buffer: qrGifTwoFrames(link) }),
      (link: string) => ({ name: "noname", mimeType: "", buffer: qrPng(link) }),
    ]) {
      const context = await browser.newContext();
      const page = await context.newPage();
      await withPlan(page, { tokens: [{ token: TOKEN_A, result: { kind: "paired", storeNo: 1 } }] });
      await openPairingScreen(page);
      await importImage(page, make(linkOf(page, TOKEN_A)));
      await expect(page.getByTestId("passcode-screen")).toBeVisible();
      expect(await redeems(page)).toEqual([{ name: "redeemCode", tokenIndex: 0 }]);
      await context.close();
    }
  });
});

/** An image without any QR: a gray gradient. */
function gradientPng() {
  const size = 200;
  const pixels = new Uint8Array(size * size);
  for (let i = 0; i < pixels.length; i++) pixels[i] = (i % size) + 30;
  return encodePng(pixels, size, size);
}
