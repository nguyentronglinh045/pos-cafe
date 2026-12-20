import jsQrExport from "jsqr";
import { readImageDimensions } from "@/core/imageDimensions";
import { pairingError } from "@/core/pairingErrors";
import { parsePairingLink, PAIRING_LINK_MAX_LENGTH } from "@/core/pairingLink";

/** Limits of design section Nhập ảnh. */
export const PAIRING_IMAGE_MAX_BYTES = 10_485_760;
export const PAIRING_IMAGE_MAX_PIXELS = 40_000_000;
export const PAIRING_IMAGE_DECODE_EDGE = 1600;

export type RgbaImage = { data: Uint8ClampedArray; width: number; height: number };
export type QrDecode = (data: Uint8ClampedArray, width: number, height: number) => { data: string } | null;

export type PairingImageReaderDeps = {
  /**
   * Returns the QR decoder. `jsqr` is in the main bundle: a separate chunk would be renamed by the next deploy,
   * and a tab opened before that deploy could no longer load it.
   */
  loadDecoder: () => Promise<QrDecode>;
  /** First frame of the image, scaled so its longest edge is at most `maxEdge` px. */
  rasterize: (file: Blob, maxEdge: number) => Promise<RgbaImage>;
  /** `VITE_PUBLIC_APP_ORIGIN` and the origin in use. */
  allowedOrigins: readonly string[];
};

/** `Blob.arrayBuffer`, or `FileReader` where a browser (or jsdom) lacks it. */
function readBytes(file: Blob): Promise<ArrayBuffer> {
  if (typeof file.arrayBuffer === "function") return file.arrayBuffer();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(file);
  });
}

/**
 * Reads a pairing token from an image in the order of UC-QRP-04: size, the reader library, then format by
 * file signature and pixel count from the header before anything decodes the image, then the QR content.
 * Throws `PAIRING_IMAGE_*` errors.
 */
export async function readPairingImage(file: Blob, deps: PairingImageReaderDeps): Promise<string> {
  if (file.size > PAIRING_IMAGE_MAX_BYTES) throw pairingError("PAIRING_IMAGE_TOO_LARGE");
  let decode: QrDecode;
  try {
    decode = await deps.loadDecoder();
  } catch (error) {
    throw pairingError("PAIRING_IMAGE_READER_UNAVAILABLE", error);
  }
  let dimensions: ReturnType<typeof readImageDimensions>;
  try {
    dimensions = readImageDimensions(new Uint8Array(await readBytes(file)));
  } catch (error) {
    throw pairingError("PAIRING_IMAGE_UNREADABLE", error);
  }
  if (!dimensions || dimensions.width * dimensions.height > PAIRING_IMAGE_MAX_PIXELS) {
    throw pairingError("PAIRING_IMAGE_UNREADABLE");
  }
  let image: RgbaImage;
  try {
    image = await deps.rasterize(file, PAIRING_IMAGE_DECODE_EDGE);
  } catch (error) {
    throw pairingError("PAIRING_IMAGE_UNREADABLE", error);
  }
  const found = decode(image.data, image.width, image.height);
  if (!found) throw pairingError("PAIRING_IMAGE_UNREADABLE");
  if (found.data.length > PAIRING_LINK_MAX_LENGTH) throw pairingError("PAIRING_IMAGE_NOT_POS");
  const parsed = parsePairingLink(found.data, deps.allowedOrigins);
  if (!parsed.ok) throw pairingError("PAIRING_IMAGE_NOT_POS");
  return parsed.token;
}

/** The `jsqr` decoder, whichever way the bundler exposes its CommonJS default export. */
export async function loadJsQr(): Promise<QrDecode> {
  const value = jsQrExport as unknown as QrDecode | { default: QrDecode };
  const decode = typeof value === "function" ? value : value?.default;
  if (typeof decode !== "function") throw new Error("jsqr has no decoder export");
  return decode;
}

/** Browser rasterizer: `createImageBitmap` (first frame of a GIF), then a canvas no larger than `maxEdge`. */
export async function rasterizeInCanvas(file: Blob, maxEdge: number): Promise<RgbaImage> {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("Canvas 2D is unavailable");
    context.drawImage(bitmap, 0, 0, width, height);
    return { data: context.getImageData(0, 0, width, height).data, width, height };
  } finally {
    bitmap.close();
  }
}

/** Browser reader; `allowedOrigins` is `[VITE_PUBLIC_APP_ORIGIN, location.origin]` without empty values. */
export const browserPairingImageReader = (allowedOrigins: readonly (string | undefined)[]): PairingImageReaderDeps => ({
  loadDecoder: loadJsQr,
  rasterize: rasterizeInCanvas,
  allowedOrigins: allowedOrigins.filter((origin): origin is string => Boolean(origin)),
});
