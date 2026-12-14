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
