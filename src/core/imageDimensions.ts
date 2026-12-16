/**
 * Đọc rộng và cao của ảnh từ header, không giải mã ảnh (design mục Ranh giới, QRP-R6).
 * Định dạng nhận theo chữ ký đầu file, không theo MIME. Không đọc được thì trả `null`.
 */

export type ImageFormat = "png" | "jpeg" | "gif" | "webp" | "bmp";
export type ImageDimensions = { format: ImageFormat; width: number; height: number };

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

const ascii = (bytes: Uint8Array, offset: number, length: number): string =>
  offset + length <= bytes.length ? String.fromCharCode(...bytes.subarray(offset, offset + length)) : "";
const u16be = (b: Uint8Array, o: number) => (b[o] << 8) | b[o + 1];
const u16le = (b: Uint8Array, o: number) => b[o] | (b[o + 1] << 8);
const u24le = (b: Uint8Array, o: number) => b[o] | (b[o + 1] << 8) | (b[o + 2] << 16);
const u32be = (b: Uint8Array, o: number) => ((b[o] << 24) >>> 0) + (b[o + 1] << 16) + (b[o + 2] << 8) + b[o + 3];
const i32le = (b: Uint8Array, o: number) => b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24);
const has = (b: Uint8Array, end: number) => end <= b.length;

export function detectImageFormat(bytes: Uint8Array): ImageFormat | null {
  if (PNG_SIGNATURE.every((value, index) => bytes[index] === value)) return "png";
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpeg";
  const head = ascii(bytes, 0, 6);
  if (head === "GIF87a" || head === "GIF89a") return "gif";
  if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 4) === "WEBP") return "webp";
  if (bytes[0] === 0x42 && bytes[1] === 0x4d) return "bmp";
  return null;
}

const valid = (format: ImageFormat, width: number, height: number): ImageDimensions | null =>
  Number.isSafeInteger(width) && Number.isSafeInteger(height) && width > 0 && height > 0 ? { format, width, height } : null;

function png(b: Uint8Array): ImageDimensions | null {
  if (!has(b, 24) || ascii(b, 12, 4) !== "IHDR" || u32be(b, 8) < 8) return null;
  return valid("png", u32be(b, 16), u32be(b, 20));
}

// SOF là marker C0–CF trừ C4 (DHT), C8 (JPG) và CC (DAC).
const isSof = (marker: number) => marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;

function jpeg(b: Uint8Array): ImageDimensions | null {
  let offset = 2;
  while (offset < b.length) {
    if (b[offset] !== 0xff) return null;
    while (offset < b.length && b[offset] === 0xff) offset += 1;
    if (offset >= b.length) return null;
    const marker = b[offset];
    offset += 1;
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    if (marker === 0xd8 || marker === 0xd9 || marker === 0xda) return null;
    if (!has(b, offset + 2)) return null;
    const length = u16be(b, offset);
    if (length < 2 || !has(b, offset + length)) return null;
    if (isSof(marker)) {
      if (length < 7) return null;
      return valid("jpeg", u16be(b, offset + 5), u16be(b, offset + 3));
    }
    offset += length;
  }
  return null;
}

function gif(b: Uint8Array): ImageDimensions | null {
  if (!has(b, 13)) return null;
  const logicalWidth = u16le(b, 6);
  const logicalHeight = u16le(b, 8);
  let offset = 13 + (b[10] & 0x80 ? 3 * 2 ** ((b[10] & 0x07) + 1) : 0);
  while (offset < b.length) {
    const block = b[offset];
    if (block === 0x2c) {
      if (!has(b, offset + 10)) return null;
      const left = u16le(b, offset + 1);
      const top = u16le(b, offset + 3);
      return valid("gif", Math.max(logicalWidth, left + u16le(b, offset + 5)), Math.max(logicalHeight, top + u16le(b, offset + 7)));
    }
    if (block !== 0x21 || !has(b, offset + 2)) return null;
    offset += 2;
    while (offset < b.length && b[offset] !== 0) offset += b[offset] + 1;
    offset += 1;
  }
  return null;
}

function webp(b: Uint8Array): ImageDimensions | null {
  const chunk = ascii(b, 12, 4);
  if (chunk === "VP8 ") {
    if (!has(b, 30) || b[23] !== 0x9d || b[24] !== 0x01 || b[25] !== 0x2a) return null;
    return valid("webp", u16le(b, 26) & 0x3fff, u16le(b, 28) & 0x3fff);
  }
  if (chunk === "VP8L") {
    if (!has(b, 25) || b[20] !== 0x2f) return null;
    const bits = (b[21] | (b[22] << 8) | (b[23] << 16) | (b[24] << 24)) >>> 0;
    return valid("webp", (bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1);
  }
  if (chunk === "VP8X") {
    if (!has(b, 30)) return null;
    return valid("webp", u24le(b, 24) + 1, u24le(b, 27) + 1);
  }
  return null;
}

function bmp(b: Uint8Array): ImageDimensions | null {
  if (!has(b, 18)) return null;
  const headerSize = (b[14] | (b[15] << 8) | (b[16] << 16) | (b[17] << 24)) >>> 0;
  if (headerSize === 12) return has(b, 22) ? valid("bmp", u16le(b, 18), u16le(b, 20)) : null;
  if (headerSize < 40 || !has(b, 26)) return null;
  const width = i32le(b, 18);
  const height = i32le(b, 22);
  return width <= 0 || height === 0 ? null : valid("bmp", width, Math.abs(height));
}

export function readImageDimensions(bytes: Uint8Array): ImageDimensions | null {
  switch (detectImageFormat(bytes)) {
    case "png": return png(bytes);
    case "jpeg": return jpeg(bytes);
    case "gif": return gif(bytes);
    case "webp": return webp(bytes);
    case "bmp": return bmp(bytes);
    default: return null;
  }
}
