/**
 * Thermal receipt & ticket stylesheet: the single source for both print paths
 * (58mm / 48mm printable @ 203 DPI, with automatic compatibility for 80mm / 72mm printers).
 *
 * - `buildReceiptPrintDocumentHtml` embeds it in the isolated print <iframe> (`printDocElement`).
 * - `ReceiptPreviewContent` renders it in a <style> element while the receipt preview is open,
 *   for the on-screen preview and for Ctrl+P on that preview.
 *
 * Because that <style> exists only while the preview is mounted, `@page { margin: 0 }` and the
 * html/body print rules never apply when other screens of the app are printed.
 *
 * Kept as a TypeScript string rather than a .css file: Vitest replaces every CSS import
 * (`?raw` included) with an empty string, which would leave the iframe unstyled under test.
 */
export const RECEIPT_PRINT_CSS = `
@page {
  size: auto;
  margin: 0mm;
}

.pos-receipt-paper {
  box-sizing: border-box;
  width: 284px;
  max-width: 100%;
  background: #ffffff;
  background-color: #ffffff;
  color: #000000;
  opacity: 1;
  font-family: Arial, Helvetica, "Liberation Sans", sans-serif;
  font-size: 11pt;
  font-weight: 600;
  line-height: 1.35;
  letter-spacing: 0;
  padding: 12px 12px 14px;
  overflow-x: hidden;
  overflow-wrap: break-word;
  word-break: break-word;
  text-shadow: none;
  filter: none;
  transform: none;
}

.pos-receipt-paper *,
.pos-receipt-paper *::before,
.pos-receipt-paper *::after {
  box-sizing: border-box;
  color: #000000;
  opacity: 1;
  text-shadow: none;
  box-shadow: none;
  filter: none;
  backdrop-filter: none;
  transform: none;
}

.pos-receipt-center {
  text-align: center;
}

.pos-receipt-store-name {
  font-size: 12pt;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: 0;
  overflow-wrap: break-word;
  word-break: break-word;
}

.pos-receipt-addr {
  font-size: 11pt;
  font-weight: 600;
  line-height: 1.3;
  margin-top: 2px;
  overflow-wrap: break-word;
  word-break: break-word;
}

.pos-receipt-divider {
  border: 0;
  border-top: 1px dashed #000000;
  margin: 6px 0;
  height: 0;
}

.pos-receipt-title {
  text-align: center;
  font-size: 12pt;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: 0;
}

.pos-receipt-meta-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  column-gap: 6px;
  row-gap: 1px;
  margin-top: 2px;
  font-size: 11pt;
  font-weight: 600;
}

.pos-receipt-meta-key {
  font-size: 11pt;
  font-weight: 600;
}

.pos-receipt-meta-val {
  margin-left: auto;
  text-align: right;
  min-width: 0;
  font-size: 11pt;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.pos-receipt-thead {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 6px;
  font-size: 11pt;
  font-weight: 700;
  padding-bottom: 3px;
  border-bottom: 1px solid #000000;
}

.pos-receipt-line-block {
  margin-top: 6px;
  break-inside: avoid;
  page-break-inside: avoid;
}

.pos-receipt-line-name {
  min-width: 0;
  font-size: 11pt;
  font-weight: 600;
  line-height: 1.3;
  overflow-wrap: break-word;
  word-break: break-word;
}

.pos-receipt-line-opt {
  font-size: 11pt;
  font-weight: 600;
  line-height: 1.3;
  margin-top: 1px;
  overflow-wrap: break-word;
  word-break: break-word;
}

.pos-receipt-line-calc {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  column-gap: 6px;
  row-gap: 1px;
  margin-top: 1px;
  font-size: 11pt;
  font-weight: 600;
}

.pos-receipt-line-amt {
  margin-left: auto;
  text-align: right;
  white-space: nowrap;
  font-size: 11pt;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.pos-receipt-kitchen-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 6px;
}

.pos-receipt-kitchen-row .pos-receipt-line-name {
  flex: 1 1 auto;
  min-width: 0;
}

.pos-receipt-kitchen-qty {
  flex-shrink: 0;
  white-space: nowrap;
  text-align: right;
  font-size: 12pt;
  font-weight: 700;
  line-height: 1.25;
  font-variant-numeric: tabular-nums;
}

.pos-receipt-total-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  column-gap: 6px;
  row-gap: 2px;
  margin-top: 4px;
  break-inside: avoid;
  page-break-inside: avoid;
}

.pos-receipt-total-label {
  font-size: 12pt;
  font-weight: 700;
  line-height: 1.25;
}

.pos-receipt-total-value {
  margin-left: auto;
  text-align: right;
  white-space: nowrap;
  font-size: 14pt;
  font-weight: 700;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
}

.pos-receipt-pay-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  column-gap: 6px;
  row-gap: 1px;
  margin-top: 3px;
  font-size: 11pt;
  font-weight: 600;
  break-inside: avoid;
  page-break-inside: avoid;
}

.pos-receipt-footer {
  text-align: center;
  margin-top: 4px;
  font-size: 11pt;
  font-weight: 600;
  line-height: 1.3;
  white-space: pre-line;
  overflow-wrap: break-word;
  word-break: break-word;
}

.pos-receipt-stamp {
  text-align: center;
  margin-top: 4px;
  font-size: 11pt;
  font-weight: 600;
  font-style: normal;
  line-height: 1.3;
  overflow-wrap: break-word;
  word-break: break-word;
}

.pos-receipt-paper > :last-child {
  margin-bottom: 0;
  padding-bottom: 0;
}

/* Body of the isolated print <iframe> document (see buildReceiptPrintDocumentHtml) */
.pos-print-frame-body {
  margin: 0;
  padding: 0;
  width: 100%;
  height: auto;
  min-height: 0;
  background: #ffffff;
  color: #000000;
}

@media print {
  html,
  body,
  .pos-print-frame-body {
    margin: 0 !important;
    padding: 0 !important;
    width: 100% !important;
    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;
    background: #ffffff !important;
    background-color: #ffffff !important;
    color: #000000 !important;
    opacity: 1 !important;
    overflow-x: hidden !important;
    overflow-y: visible !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  /* If user triggers Ctrl+P while ReceiptPreviewPopup is open, isolate ONLY the thermal receipt */
  body:has([data-testid="receipt-preview"]) > *:not(#portals) {
    display: none !important;
  }

  body:has([data-testid="receipt-preview"]) #portals > *:not([data-testid="receipt-preview"]) {
    display: none !important;
  }

  [data-testid="receipt-preview"],
  [data-testid="receipt-preview"] > div,
  .pos-receipt-preview-scroll,
  .pos-receipt-preview-frame {
    position: static !important;
    inset: auto !important;
    display: block !important;
    width: 100% !important;
    max-width: none !important;
    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;
    margin: 0 !important;
    padding: 0 !important;
    border: 0 !important;
    border-radius: 0 !important;
    background: #ffffff !important;
    background-color: #ffffff !important;
    box-shadow: none !important;
    overflow: visible !important;
    transform: none !important;
    opacity: 1 !important;
  }

  [data-print-hide="true"] {
    display: none !important;
  }

  .pos-receipt-paper,
  .pos-receipt-paper *,
  .pos-receipt-paper *::before,
  .pos-receipt-paper *::after {
    color: #000000 !important;
    opacity: 1 !important;
    text-shadow: none !important;
    box-shadow: none !important;
    filter: none !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    transform: none !important;
    scale: none !important;
    zoom: 1 !important;
    transition: none !important;
    animation: none !important;
    font-family: Arial, Helvetica, "Liberation Sans", sans-serif !important;
    text-rendering: auto !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  /* 58mm roll / 48mm usable area (PT-210 + Driver POS58ENG @ 203 DPI).
     Centered horizontally: when the driver page is wider than the print head
     (58mm page / 48mm head, 80mm page / 72mm head) the unprintable area is
     usually split between both sides, and a left-aligned receipt could lose its
     left edge. When the page equals the usable width, auto margins resolve to 0. */
  .pos-receipt-paper {
    width: 100% !important;
    max-width: 48mm !important;
    margin: 0 auto !important;
    padding: 1mm 1mm 1.5mm !important;
    background: #ffffff !important;
    background-color: #ffffff !important;
    border: 0 !important;
    border-radius: 0 !important;
    font-size: 11pt !important;
    font-weight: 600 !important;
    line-height: 1.32 !important;
    letter-spacing: 0 !important;
    overflow-x: hidden !important;
    page-break-after: avoid !important;
    break-after: avoid !important;
  }

  .pos-receipt-paper[data-paper-width="80mm"] {
    max-width: 72mm !important;
    padding: 1.5mm 1.5mm 2mm !important;
  }

  .pos-receipt-paper[data-paper-width="58mm"] {
    max-width: 48mm !important;
    padding: 1mm 1mm 1.5mm !important;
  }

  .pos-receipt-store-name,
  .pos-receipt-title,
  .pos-receipt-total-label,
  .pos-receipt-kitchen-qty {
    font-size: 12pt !important;
    font-weight: 700 !important;
    letter-spacing: 0 !important;
  }

  .pos-receipt-total-value {
    font-size: 14pt !important;
    font-weight: 700 !important;
    line-height: 1.2 !important;
  }

  .pos-receipt-addr,
  .pos-receipt-meta-row,
  .pos-receipt-meta-key,
  .pos-receipt-meta-val,
  .pos-receipt-line-name,
  .pos-receipt-line-opt,
  .pos-receipt-line-calc,
  .pos-receipt-line-amt,
  .pos-receipt-pay-row,
  .pos-receipt-footer,
  .pos-receipt-stamp {
    font-size: 11pt !important;
    font-weight: 600 !important;
    font-style: normal !important;
  }

  .pos-receipt-thead {
    font-size: 11pt !important;
    font-weight: 700 !important;
    border-bottom: 1px solid #000000 !important;
    padding-bottom: 2px !important;
  }

  .pos-receipt-divider {
    border: 0 !important;
    border-top: 1px dashed #000000 !important;
    margin: 4px 0 !important;
  }

  .pos-receipt-line-block {
    margin-top: 4px !important;
  }

  .pos-receipt-paper > :last-child {
    margin-bottom: 0 !important;
    padding-bottom: 0 !important;
  }
}

/* Automatic 80mm thermal printer compatibility (72mm usable printable area) */
@media print and (min-width: 68mm) and (max-width: 86mm) {
  .pos-receipt-paper:not([data-paper-width="58mm"]) {
    max-width: 72mm !important;
    padding: 1.5mm 1.5mm 2mm !important;
  }
}
`;

const escapeHtmlText = (value: string): string =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const buildReceiptPrintDocumentHtml = (elementOuterHtml: string, title = "In hoá đơn"): string =>
  `<!doctype html><html lang="vi"><head><meta charset="utf-8" /><title>${escapeHtmlText(title)}</title>` +
  `<style>${RECEIPT_PRINT_CSS}</style></head><body class="pos-print-frame-body">${elementOuterHtml}</body></html>`;
