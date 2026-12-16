import { describe, expect, it } from "vitest";
import { detectImageFormat, readImageDimensions } from "./imageDimensions";

const bytes = (...parts: (number[] | string | Uint8Array)[]) => Uint8Array.from(parts.flatMap(part =>
  typeof part === "string" ? [...part].map(char => char.charCodeAt(0)) : [...part]));
const be16 = (n: number) => [(n >> 8) & 0xff, n & 0xff];
const be32 = (n: number) => [(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff];
const le16 = (n: number) => [n & 0xff, (n >> 8) & 0xff];
const le24 = (n: number) => [n & 0xff, (n >> 8) & 0xff, (n >> 16) & 0xff];
const le32 = (n: number) => [n & 0xff, (n >> 8) & 0xff, (n >> 16) & 0xff, (n >>> 24) & 0xff];

const png = (width: number, height: number) => bytes([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], be32(13), "IHDR", be32(width), be32(height), [8, 6, 0, 0, 0], be32(0));
const segment = (marker: number, payload: number[]) => [0xff, marker, ...be16(payload.length + 2), ...payload];
const sof = (marker: number, width: number, height: number) => segment(marker, [8, ...be16(height), ...be16(width), 3, 1, 0x11, 0, 2, 0x11, 1, 3, 0x11, 1]);
const jpeg = (...segments: number[][]) => bytes([0xff, 0xd8], ...segments, [0xff, 0xd9]);
const gif = (logicalW: number, logicalH: number, frame: { left: number; top: number; width: number; height: number }) => bytes(
  "GIF89a", le16(logicalW), le16(logicalH), [0x80, 0, 0], [0, 0, 0, 255, 255, 255],
  [0x21, 0xf9, 4, 0, 0, 0, 0, 0],
  [0x2c], le16(frame.left), le16(frame.top), le16(frame.width), le16(frame.height), [0], [2, 2, 0x44, 0x01, 0], [0x3b]);
const riff = (chunk: string, data: number[]) => bytes("RIFF", le32(4 + 8 + data.length), "WEBP", chunk, le32(data.length), data);
const bmp40 = (width: number, height: number) => bytes("BM", le32(70), le32(0), le32(54), le32(40), le32(width), le32(height), le16(1), le16(24), new Uint8Array(24));
const bmp12 = (width: number, height: number) => bytes("BM", le32(26), le32(0), le32(26), le32(12), le16(width), le16(height), le16(1), le16(24));

describe("QRP-T02 readImageDimensions (TC-QRP-13 (l)–(p))", () => {
  it("(l) reads every accepted format from its header", () => {
    expect(readImageDimensions(png(640, 480))).toEqual({ format: "png", width: 640, height: 480 });
    expect(readImageDimensions(jpeg(segment(0xe0, [...bytes("JFIF"), 0, 1, 1, 0, 0, 1, 0, 1, 0, 0]), segment(0xdb, new Array(65).fill(1)), sof(0xc0, 800, 600))))
      .toEqual({ format: "jpeg", width: 800, height: 600 });
    expect(readImageDimensions(jpeg(segment(0xc4, new Array(29).fill(0)), sof(0xc2, 1024, 768))))
      .toEqual({ format: "jpeg", width: 1024, height: 768 });
    expect(readImageDimensions(gif(320, 240, { left: 0, top: 0, width: 320, height: 240 }))).toEqual({ format: "gif", width: 320, height: 240 });
    expect(readImageDimensions(riff("VP8 ", [0x50, 0x02, 0x00, 0x9d, 0x01, 0x2a, ...le16(400), ...le16(300), 0, 0])))
      .toEqual({ format: "webp", width: 400, height: 300 });
    const bits = ((500 - 1) | ((250 - 1) << 14)) >>> 0;
    expect(readImageDimensions(riff("VP8L", [0x2f, ...le32(bits), 0, 0, 0])))
      .toEqual({ format: "webp", width: 500, height: 250 });
    expect(readImageDimensions(riff("VP8X", [0x10, 0, 0, 0, ...le24(1919), ...le24(1079)])))
      .toEqual({ format: "webp", width: 1920, height: 1080 });
    expect(readImageDimensions(bmp40(200, 100))).toEqual({ format: "bmp", width: 200, height: 100 });
    expect(readImageDimensions(bmp12(64, 32))).toEqual({ format: "bmp", width: 64, height: 32 });
  });

  it("(m) skips an EXIF thumbnail in APP1 and reads the main SOF", () => {
    const thumbnail = jpeg(sof(0xc0, 160, 120));
    const app1 = segment(0xe1, [...bytes("Exif"), 0, 0, ...thumbnail]);
    expect(readImageDimensions(jpeg(app1, sof(0xc0, 8000, 6000)))).toEqual({ format: "jpeg", width: 8000, height: 6000 });
  });

  it("does not treat DHT, JPG or DAC as SOF and stops at SOS before any SOF", () => {
    expect(readImageDimensions(jpeg(segment(0xc8, [0, 0, 0, 0, 0, 0, 0]), segment(0xcc, [0, 0]), sof(0xc1, 10, 20)))).toEqual({ format: "jpeg", width: 10, height: 20 });
    expect(readImageDimensions(jpeg(segment(0xda, [1, 2, 3])))).toBeNull();
    expect(readImageDimensions(bytes([0xff, 0xd8, 0xff, 0xe0, 0, 40, 1, 2]))).toBeNull();
  });

  it("(n) BMP stored top-down uses the absolute height", () => {
    expect(readImageDimensions(bmp40(8000, -6000))).toEqual({ format: "bmp", width: 8000, height: 6000 });
  });

  it("(o) GIF uses the larger of the logical screen and the first frame bounds", () => {
    expect(readImageDimensions(gif(1, 1, { left: 0, top: 0, width: 20000, height: 20000 }))).toEqual({ format: "gif", width: 20000, height: 20000 });
    expect(readImageDimensions(gif(100, 100, { left: 90, top: 5, width: 20, height: 10 }))).toEqual({ format: "gif", width: 110, height: 100 });
  });

  it("(p) zero or negative width, zero height and truncated headers return null", () => {
    expect(readImageDimensions(bmp40(0, 100))).toBeNull();
    expect(readImageDimensions(bmp40(-5, 100))).toBeNull();
    expect(readImageDimensions(bmp40(100, 0))).toBeNull();
    expect(readImageDimensions(png(0, 10))).toBeNull();
    expect(readImageDimensions(png(20000, 20000))).toEqual({ format: "png", width: 20000, height: 20000 });
    expect(readImageDimensions(png(100, 100).subarray(0, 20))).toBeNull();
    expect(readImageDimensions(bytes("BM", le32(70), le32(0), le32(54), le32(20), le32(1), le32(1)))).toBeNull();
  });

  it("detects the format by signature only and returns null for anything else", () => {
    expect(detectImageFormat(bytes("%PDF-1.7\n"))).toBeNull();
    expect(readImageDimensions(bytes("%PDF-1.7\n", new Uint8Array(64)))).toBeNull();
    expect(readImageDimensions(new Uint8Array())).toBeNull();
    expect(detectImageFormat(bytes("GIF87a"))).toBe("gif");
    expect(detectImageFormat(bytes("RIFF", le32(4), "WAVE"))).toBeNull();
  });
});
