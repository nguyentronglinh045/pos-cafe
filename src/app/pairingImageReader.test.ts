import { describe, expect, it, vi } from "vitest";
import { isAppError } from "@/core/appError";
import { pairingLinkParser } from "@/core/pairingLink";
import { pairingQrModules, PAIRING_QR_MARGIN } from "./drawers/admin/pairingQrImage";
import {
  loadJsQr, readPairingImage, PAIRING_IMAGE_MAX_BYTES, type PairingImageReaderDeps, type RgbaImage,
} from "./pairingImageReader";

const ORIGIN = "https://pos.example.test";
const OPEN_ORIGIN = "http://localhost:4173";
const TOKEN = "AbCdEfGhIjKlMnOpQrStUvWxYz0123456789-_abcde";
const be32 = (value: number) => [value >>> 24 & 255, value >>> 16 & 255, value >>> 8 & 255, value & 255];
const pngHeader = (width: number, height: number) => new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  ...be32(13), ...[..."IHDR"].map(c => c.charCodeAt(0)), ...be32(width), ...be32(height), 8, 6, 0, 0, 0, ...be32(0)]);

/** RGBA of a QR for `text`, 4 px per module, white quiet zone. */
function qrRgba(text: string): RgbaImage {
  const modules = pairingQrModules(text);
  const cells = modules.length + PAIRING_QR_MARGIN * 2;
  const size = cells * 4;
  const data = new Uint8ClampedArray(size * size * 4).fill(255);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const row = Math.floor(y / 4) - PAIRING_QR_MARGIN, col = Math.floor(x / 4) - PAIRING_QR_MARGIN;
    if (modules[row]?.[col]) data.fill(0, (y * size + x) * 4, (y * size + x) * 4 + 3);
  }
  return { data, width: size, height: size };
}
const blank: RgbaImage = { data: new Uint8ClampedArray(64 * 64 * 4).fill(255), width: 64, height: 64 };

function deps(image: RgbaImage | null, overrides: Partial<PairingImageReaderDeps> = {}) {
  const rasterize = vi.fn(async () => image ?? blank);
  return { rasterize, deps: { loadDecoder: loadJsQr, rasterize, allowedOrigins: [ORIGIN, OPEN_ORIGIN], ...overrides } };
}
async function codeOf(promise: Promise<unknown>) {
  try { await promise; } catch (error) { return isAppError(error) ? error.code : String(error); }
  return "resolved";
}
const pngFile = (width = 400, height = 400, size?: number) => {
  const header = pngHeader(width, height);
  return new File([header, new Uint8Array(Math.max(0, (size ?? header.length) - header.length))], "qr.png", { type: "image/png" });
};

describe("readPairingImage (TC-QRP-13)", () => {
  it("(f), (q): a valid PNG of exactly 10 MB, or with an empty type, gives its token", async () => {
    const link = `${ORIGIN}/#pair-token=${TOKEN}`;
    const { deps: d } = deps(qrRgba(link));
    await expect(readPairingImage(pngFile(400, 400, PAIRING_IMAGE_MAX_BYTES), d)).resolves.toBe(TOKEN);
    const untyped = new File([pngHeader(400, 400)], "qr", { type: "" });
    await expect(readPairingImage(untyped, d)).resolves.toBe(TOKEN);
  });

  it("TC-QRP-28 (c): accepts the public origin and the origin in use", async () => {
    for (const origin of [ORIGIN, OPEN_ORIGIN]) {
      await expect(readPairingImage(pngFile(), deps(qrRgba(`${origin}/#pair-token=${TOKEN}`)).deps)).resolves.toBe(TOKEN);
    }
  });

  it("(a): one byte over 10 MB is refused before reading the file", async () => {
    const arrayBuffer = vi.fn();
    const loadDecoder = vi.fn(loadJsQr);
    const { rasterize, deps: d } = deps(null, { loadDecoder });
    expect(await codeOf(readPairingImage({ size: PAIRING_IMAGE_MAX_BYTES + 1, arrayBuffer } as unknown as Blob, d)))
      .toBe("PAIRING_IMAGE_TOO_LARGE");
    expect(arrayBuffer).not.toHaveBeenCalled();
    expect(loadDecoder).not.toHaveBeenCalled();
    expect(rasterize).not.toHaveBeenCalled();
  });

  it("(b), (g), (i), (j), (p): unknown format, too many pixels or a broken header never reach the rasterizer", async () => {
    const pdf = new File([new TextEncoder().encode("%PDF-1.4\n%âãÏÓ\n")], "x.png", { type: "image/png" });
    const truncated = new File([pngHeader(400, 400).slice(0, 20)], "x.png", { type: "image/png" });
    const zeroWidthBmp = new File([new Uint8Array([0x42, 0x4d, ...new Array(12).fill(0), 40, 0, 0, 0, 0, 0, 0, 0, 10, 0, 0, 0])], "x.bmp");
    for (const file of [pdf, pngFile(8000, 6000), pngFile(20000, 20000), truncated, zeroWidthBmp]) {
      const { rasterize, deps: d } = deps(null);
      expect(await codeOf(readPairingImage(file, d))).toBe("PAIRING_IMAGE_UNREADABLE");
      expect(rasterize).not.toHaveBeenCalled();
    }
  });

  it("(c): an image without a QR is unreadable", async () => {
    expect(await codeOf(readPairingImage(pngFile(), deps(blank).deps))).toBe("PAIRING_IMAGE_UNREADABLE");
  });

  it("(d), (e): a QR that is not a pairing link of an allowed origin is not a POS code", async () => {
    for (const text of ["https://example.com/khuyen-mai", `https://pos-cafe-git-other.vercel.app/#pair-token=${TOKEN}`]) {
      expect(await codeOf(readPairingImage(pngFile(), deps(qrRgba(text)).deps))).toBe("PAIRING_IMAGE_NOT_POS");
    }
  });

  it("(k): content longer than 2048 characters is refused without parsing the URL", async () => {
    const parseUrl = vi.spyOn(pairingLinkParser, "parseUrl");
    const padded = `${ORIGIN}/#pair-token=${TOKEN}`.padEnd(2049, "x");
    const { deps: d } = deps(blank, { loadDecoder: async () => () => ({ data: padded }) });
    expect(await codeOf(readPairingImage(pngFile(), d))).toBe("PAIRING_IMAGE_NOT_POS");
    expect(parseUrl).not.toHaveBeenCalled();
    parseUrl.mockRestore();
  });

  it("(r): a decoder that cannot load reports PAIRING_IMAGE_READER_UNAVAILABLE", async () => {
    const { rasterize, deps: d } = deps(null, { loadDecoder: () => Promise.reject(new TypeError("Failed to fetch dynamically imported module")) });
    expect(await codeOf(readPairingImage(pngFile(), d))).toBe("PAIRING_IMAGE_READER_UNAVAILABLE");
    expect(rasterize).not.toHaveBeenCalled();
  });

  it("a rasterizer failure (corrupt image data) is unreadable", async () => {
    const { deps: d } = deps(null, { rasterize: () => Promise.reject(new DOMException("bad", "InvalidStateError")) });
    expect(await codeOf(readPairingImage(pngFile(), d))).toBe("PAIRING_IMAGE_UNREADABLE");
  });
});
