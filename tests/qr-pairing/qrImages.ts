import { createRequire } from "node:module";
import { crc32, deflateSync } from "node:zlib";
import type { BrowserContext } from "@playwright/test";
import qrcode from "qrcode-generator";

// Test images for QR pairing E2E (TC-QRP-05, 07, 13, 28): QR images encoded here, header-only files
// for the checks that must refuse an image before decoding it, and a QR reader run in Chromium.
const require = createRequire(import.meta.url);
const MARGIN = 4;

const be16 = (n: number) => [(n >> 8) & 0xff, n & 0xff];
const be32 = (n: number) => [(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff];
const le16 = (n: number) => [n & 0xff, (n >> 8) & 0xff];
const le32 = (n: number) => [n & 0xff, (n >> 8) & 0xff, (n >> 16) & 0xff, (n >>> 24) & 0xff];
const ascii = (text: string) => [...text].map(char => char.charCodeAt(0));
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

/** One byte per pixel, 0 for a dark module, 255 elsewhere, `scale` px per module, white quiet zone. */
export function qrGray(text: string, scale = 4) {
  const qr = qrcode(0, "M");
  qr.addData(text, "Byte");
  qr.make();
  const count = qr.getModuleCount();
  const size = (count + MARGIN * 2) * scale;
  const pixels = new Uint8Array(size * size).fill(255);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const row = Math.floor(y / scale) - MARGIN, col = Math.floor(x / scale) - MARGIN;
    if (row >= 0 && col >= 0 && row < count && col < count && qr.isDark(row, col)) pixels[y * size + x] = 0;
  }
  return { pixels, size };
}

function pngChunk(type: string, data: number[] | Uint8Array) {
  const body = Buffer.from([...ascii(type), ...data]);
  return Buffer.concat([Buffer.from(be32(data.length)), body, Buffer.from(be32(crc32(body)))]);
}

/** 8-bit grayscale PNG. */
export function encodePng(pixels: Uint8Array, width: number, height: number) {
  const raw = Buffer.alloc((width + 1) * height);
  for (let y = 0; y < height; y++) raw.set(pixels.subarray(y * width, (y + 1) * width), y * (width + 1) + 1);
  return Buffer.concat([Buffer.from(PNG_SIGNATURE), pngChunk("IHDR", [...be32(width), ...be32(height), 8, 0, 0, 0, 0]),
    pngChunk("IDAT", deflateSync(raw)), pngChunk("IEND", [])]);
}

export const qrPng = (text: string, scale = 4) => {
  const { pixels, size } = qrGray(text, scale);
  return encodePng(pixels, size, size);
};

/** A PNG padded after IEND to exactly `size` bytes; decoders ignore the trailing bytes. */
export const padTo = (png: Buffer, size: number) => Buffer.concat([png, Buffer.alloc(size - png.length)]);

/**
 * GIF89a with two frames: the QR first, then a white frame. LZW with a clear code before every 2 pixels
 * keeps the code size at 2 bits plus one, so no table growth is needed.
 */
export function qrGifTwoFrames(text: string) {
  const { pixels, size } = qrGray(text, 4);
  const frame = (data: Uint8Array) => {
    const codes: number[] = [];
    for (let i = 0; i < data.length; i++) {
      if (i % 2 === 0) codes.push(4);
      codes.push(data[i] === 0 ? 0 : 1);
    }
    codes.push(5);
    const bytes: number[] = [];
    let acc = 0, bits = 0;
    for (const code of codes) {
      acc |= code << bits;
      bits += 3;
      while (bits >= 8) { bytes.push(acc & 0xff); acc >>= 8; bits -= 8; }
    }
    if (bits > 0) bytes.push(acc & 0xff);
    const blocks: number[] = [];
    for (let i = 0; i < bytes.length; i += 255) {
      const block = bytes.slice(i, i + 255);
      blocks.push(block.length, ...block);
    }
    return [0x21, 0xf9, 4, 0, 10, 0, 0, 0, 0x2c, ...le16(0), ...le16(0), ...le16(size), ...le16(size), 0, 2, ...blocks, 0];
  };
  return Buffer.from([...ascii("GIF89a"), ...le16(size), ...le16(size), 0x80, 0, 0, 0, 0, 0, 255, 255, 255,
    0x21, 0xff, 11, ...ascii("NETSCAPE2.0"), 3, 1, 0, 0, 0,
    ...frame(pixels), ...frame(new Uint8Array(size * size).fill(255)), 0x3b]);
}

/** Header-only files: refused from the header, never decoded. */
export const headers = {
  png: (width: number, height: number) => Buffer.concat([Buffer.from(PNG_SIGNATURE),
    pngChunk("IHDR", [...be32(width), ...be32(height), 8, 0, 0, 0, 0]), pngChunk("IEND", [])]),
  truncatedPng: () => Buffer.from([...PNG_SIGNATURE, ...be32(13), ...ascii("IHDR"), ...be32(400)]),
  jpegWithExifThumbnail: () => {
    const segment = (marker: number, payload: number[]) => [0xff, marker, ...be16(payload.length + 2), ...payload];
    const sof = (width: number, height: number) => segment(0xc0, [8, ...be16(height), ...be16(width), 1, 1, 0x11, 0]);
    const thumbnail = [0xff, 0xd8, ...sof(160, 120), 0xff, 0xd9];
    return Buffer.from([0xff, 0xd8, ...segment(0xe1, [...ascii("Exif"), 0, 0, ...thumbnail]), ...sof(8000, 6000), 0xff, 0xd9]);
  },
  bmp40: (width: number, height: number) => Buffer.from([...ascii("BM"), ...le32(70), ...le32(0), ...le32(54), ...le32(40),
    ...le32(width), ...le32(height), ...le16(1), ...le16(24), ...new Array(24).fill(0)]),
  gifFrame: (logical: number, frame: number) => Buffer.from([...ascii("GIF89a"), ...le16(logical), ...le16(logical), 0x80, 0, 0,
    0, 0, 0, 255, 255, 255, 0x2c, ...le16(0), ...le16(0), ...le16(frame), ...le16(frame), 0, 2, 2, 0x44, 0x01, 0, 0x3b]),
};

/** Reads the QR of an image with the jsqr build from node_modules, in a page of its own. */
export async function readQrInBrowser(context: BrowserContext, image: Buffer): Promise<string | null> {
  const page = await context.newPage();
  try {
    await page.setContent("<!doctype html><title>qr</title>");
    await page.addScriptTag({ path: require.resolve("jsqr/dist/jsQR.js") });
    return await page.evaluate(async base64 => {
      const bytes = Uint8Array.from(atob(base64), char => char.charCodeAt(0));
      const bitmap = await createImageBitmap(new Blob([bytes]));
      const canvas = document.createElement("canvas");
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const context = canvas.getContext("2d")!;
      context.drawImage(bitmap, 0, 0);
      const data = context.getImageData(0, 0, bitmap.width, bitmap.height);
      const decode = (window as unknown as { jsQR: (d: Uint8ClampedArray, w: number, h: number) => { data: string } | null }).jsQR;
      return decode(data.data, data.width, data.height)?.data ?? null;
    }, image.toString("base64"));
  } finally {
    await page.close();
  }
}
