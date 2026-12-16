import qrcode from "qrcode-generator";

/** Quiet zone of the pairing QR, in modules (design section Client: margin 4, level M). */
export const PAIRING_QR_MARGIN = 4;
/** Smallest on-screen size of the QR in the Settings panel, in CSS px. */
export const PAIRING_QR_MIN_CSS_PX = 240;

/** Dark modules of the QR for `text`, error correction level M, smallest version that fits. */
export function pairingQrModules(text: string): boolean[][] {
  const qr = qrcode(0, "M");
  qr.addData(text, "Byte");
  qr.make();
  const count = qr.getModuleCount();
  return Array.from({ length: count }, (_, row) => Array.from({ length: count }, (_, col) => qr.isDark(row, col)));
}

/** Draws modules plus quiet zone on a white square of `size` px whose top left corner is (`x`, `y`). */
export function paintPairingQr(context: CanvasRenderingContext2D, modules: boolean[][], x: number, y: number, size: number) {
  const cells = modules.length + PAIRING_QR_MARGIN * 2;
  const cell = size / cells;
  context.fillStyle = "#ffffff";
  context.fillRect(x, y, size, size);
  context.fillStyle = "#000000";
  modules.forEach((row, r) => row.forEach((dark, c) => {
    if (dark) context.fillRect(x + (c + PAIRING_QR_MARGIN) * cell, y + (r + PAIRING_QR_MARGIN) * cell, cell, cell);
  }));
}

/**
 * Draws the QR of `text` on `canvas` with whole device pixels per module, at least
 * `PAIRING_QR_MIN_CSS_PX` CSS px wide. Returns the CSS size used.
 */
export function drawPairingQr(canvas: HTMLCanvasElement, text: string, devicePixelRatio = window.devicePixelRatio || 1): number {
  const modules = pairingQrModules(text);
  const cells = modules.length + PAIRING_QR_MARGIN * 2;
  const scale = Math.max(1, Math.ceil(PAIRING_QR_MIN_CSS_PX * devicePixelRatio / cells));
  const pixels = cells * scale;
  const cssSize = pixels / devicePixelRatio;
  canvas.width = pixels;
  canvas.height = pixels;
  canvas.style.width = `${cssSize}px`;
  canvas.style.height = `${cssSize}px`;
  const context = canvas.getContext("2d");
  if (context) paintPairingQr(context, modules, 0, 0, pixels);
  return cssSize;
}

/** Instruction line shared by the panel and the PNG (QRP-R1, QRP-R3). */
export const PAIRING_INSTRUCTIONS = "Quét bằng camera điện thoại, hoặc mở POS Cafe → Đã có quán → Nhập ảnh mã QR.";

export const PAIRING_IMAGE_WIDTH = 720;
export const PAIRING_IMAGE_HEIGHT = 960;
/** Smallest side of the QR in the PNG, quiet zone included. */
export const PAIRING_IMAGE_QR_MIN_PX = 480;
const IMAGE_PADDING = 48;
const IMAGE_QR_TARGET_PX = 528;
const DEFAULT_FONT = 'Inter, "Segoe UI", Arial, sans-serif';

/**
 * Lines of `text` that fit `maxWidth`, breaking between words and inside a word longer than a line.
 * Text beyond `maxLines` is cut and the last line ends with "…".
 */
export function wrapCanvasText(measure: (text: string) => number, text: string, maxWidth: number, maxLines: number): string[] {
  const lines: string[] = [];
  let current = "";
  for (const word of text.normalize("NFC").trim().split(/\s+/).filter(Boolean)) {
    const candidate = current ? `${current} ${word}` : word;
    if (measure(candidate) <= maxWidth) {
      current = candidate;
      continue;
    }
    if (current) lines.push(current);
    let rest = Array.from(word);
    while (rest.length > 1 && measure(rest.join("")) > maxWidth) {
      let cut = rest.length - 1;
      while (cut > 1 && measure(rest.slice(0, cut).join("")) > maxWidth) cut--;
      lines.push(rest.slice(0, cut).join(""));
      rest = rest.slice(cut);
    }
    current = rest.join("");
  }
  if (current) lines.push(current);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  let last = Array.from(kept[maxLines - 1]);
  while (last.length > 0 && measure(`${last.join("").trimEnd()}…`) > maxWidth) last = last.slice(0, -1);
  kept[maxLines - 1] = `${last.join("").trimEnd()}…`;
  return kept;
}

export type PairingImageText = { storeName: string; expiryLine: string };

/** Title line of the PNG (UC-QRP-02 step 2, Linh chose this wording on 15/12/2026, CA-01). */
export const pairingImageTitle = (storeName: string): string => `Ghép máy vào quán ${storeName}`;

/** Paints the PNG content: title "Ghép máy vào quán <tên quán>" (2 lines at most), QR, expiry line and instruction line. */
export function paintPairingImage(context: CanvasRenderingContext2D, modules: boolean[][], text: PairingImageText,
  fontFamily = DEFAULT_FONT) {
  const width = PAIRING_IMAGE_WIDTH - IMAGE_PADDING * 2;
  const center = PAIRING_IMAGE_WIDTH / 2;
  const measure = (value: string) => context.measureText(value).width;
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, PAIRING_IMAGE_WIDTH, PAIRING_IMAGE_HEIGHT);
  context.fillStyle = "#000000";
  context.textAlign = "center";
  context.textBaseline = "top";

  // Measure first, then center the block vertically.
  context.font = `700 36px ${fontFamily}`;
  const titleLines = wrapCanvasText(measure, pairingImageTitle(text.storeName), width, 2);
  context.font = `400 24px ${fontFamily}`;
  const instructionLines = wrapCanvasText(measure, PAIRING_INSTRUCTIONS, width, 3);
  const cells = modules.length + PAIRING_QR_MARGIN * 2;
  const cell = Math.max(Math.ceil(PAIRING_IMAGE_QR_MIN_PX / cells), Math.floor(IMAGE_QR_TARGET_PX / cells));
  const size = cells * cell;
  const height = titleLines.length * 46 + 18 + size + 24 + 44 + instructionLines.length * 34;
  let y = Math.max(IMAGE_PADDING, Math.round((PAIRING_IMAGE_HEIGHT - height) / 2));

  context.font = `700 36px ${fontFamily}`;
  for (const line of titleLines) {
    context.fillText(line, center, y);
    y += 46;
  }
  y += 18;

  const qr = { x: Math.round((PAIRING_IMAGE_WIDTH - size) / 2), y, size };
  paintPairingQr(context, modules, qr.x, qr.y, size);
  y += size + 24;

  context.fillStyle = "#000000";
  context.font = `700 28px ${fontFamily}`;
  context.fillText(text.expiryLine, center, y);
  y += 44;
  context.font = `400 24px ${fontFamily}`;
  for (const line of instructionLines) {
    context.fillText(line, center, y);
    y += 34;
  }
  return { qr, titleLines, instructionLines, bottom: y };
}

/** PNG of the code shown, 720 × 960 px, drawn after the app fonts are ready (QRP-R3). */
export async function renderPairingImage(input: PairingImageText & { link: string }, doc: Document = document): Promise<Blob> {
  await doc.fonts?.ready;
  const canvas = doc.createElement("canvas");
  canvas.width = PAIRING_IMAGE_WIDTH;
  canvas.height = PAIRING_IMAGE_HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D is unavailable");
  const fontFamily = doc.defaultView?.getComputedStyle(doc.body).fontFamily || DEFAULT_FONT;
  paintPairingImage(context, pairingQrModules(input.link), input, fontFamily);
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("PNG export failed")), "image/png"));
}
