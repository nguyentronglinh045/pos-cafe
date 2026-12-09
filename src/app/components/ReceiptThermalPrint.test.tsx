import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { PrintReceipt, PrintTicket } from "@/domain";
import { ReceiptDocument } from "./ReceiptPreview";
import { RECEIPT_PRINT_CSS, buildReceiptPrintDocumentHtml } from "./receiptPrintStyles";

afterEach(cleanup);

const VIETNAMESE_STORE = {
  name: "CÀ PHÊ ĐẶC SẢN SÀI GÒN — CHI NHÁNH THỦ ĐỨC",
  address: "Số 01 Võ Văn Ngân, Phường Linh Chiểu, TP. Thủ Đức",
  footer: "Cảm ơn quý khách & hẹn gặp lại!\nChúc quý khách một ngày tốt lành!\n\n  ",
};

const SAMPLE_LINES: PrintTicket["lines"] = [
  {
    name: "Cà phê sữa đá truyền thống rang mộc đặc biệt",
    quantity: 2,
    unitPrice: 39_000,
    options: ["Ít đá", "50% đường", "Thêm kem phô mai mặn × 2", "Ghi chú: khuấy đều, mang ra trước"],
  },
  {
    name: "Trà ổi hồng chanh dây hạt đác tươi",
    quantity: 3,
    unitPrice: 45_000,
    options: ["Không đường"],
  },
];

describe("thermal print optimization (PT-210 / POS58ENG 58mm-48mm & 80mm)", () => {
  it("uses one stylesheet for the print iframe and the Ctrl+P preview path", () => {
    expect(RECEIPT_PRINT_CSS.trim().length).toBeGreaterThan(0);
    expect(buildReceiptPrintDocumentHtml("<div></div>")).toContain(`<style>${RECEIPT_PRINT_CSS}</style>`);
    // iframe body rule and Ctrl+P isolation rules live in the same source
    expect(RECEIPT_PRINT_CSS).toContain(".pos-print-frame-body");
    expect(RECEIPT_PRINT_CSS).toContain('body:has([data-testid="receipt-preview"])');
    expect(RECEIPT_PRINT_CSS).toContain('[data-print-hide="true"]');
  });

  it("applies pure #000000 black, opacity 1, Arial sans-serif, and required pt sizes/weights in @media print", () => {
    const css = RECEIPT_PRINT_CSS;

    expect(css).toContain("@page");
    expect(css).toContain("margin: 0mm");
    expect(css).toContain("@media print");
    expect(css).toContain("color: #000000 !important");
    expect(css).toContain("opacity: 1 !important");
    expect(css).toContain('font-family: Arial, Helvetica, "Liberation Sans", sans-serif !important');
    expect(css).toContain("font-size: 11pt !important");
    expect(css).toContain("font-weight: 600 !important");
    expect(css).toContain("font-size: 12pt !important");
    expect(css).toContain("font-weight: 700 !important");
    expect(css).toContain("font-size: 14pt !important");
    expect(css).toContain("max-width: 48mm !important");
    expect(css).toContain("max-width: 72mm !important");
    expect(css).toContain("margin: 0 auto !important");
    expect(css).toContain("text-shadow: none !important");
    expect(css).toContain("box-shadow: none !important");
    expect(css).toContain("filter: none !important");
    expect(css).toContain("transform: none !important");
    expect(css).toContain("scale: none !important");

    // Ensure no legacy gray colors remain in thermal receipt stylesheets
    for (const grayHex of ["#111418", "#5b6470", "#b5bcc6", "#e3e8ef", "#374151", "#9aa3b0"]) {
      expect(css.toLowerCase()).not.toContain(grayHex);
    }
  });

  it("renders payment receipt, kitchen ticket, and provisional ticket without inline gray styles or fixed 302px width", () => {
    const receiptDoc: PrintReceipt = {
      orderNo: 108,
      tableName: "B12",
      orderType: "dine_in",
      lines: SAMPLE_LINES,
      total: 213_000,
      receivedAmount: 500_000,
      changeAmount: 287_000,
      paidAt: "2026-12-08T13:20:00.000Z",
    };

    const { unmount: unmountReceipt } = render(
      <ReceiptDocument variant="receipt" doc={receiptDoc} store={VIETNAMESE_STORE} />,
    );
    const receiptEl = screen.getByTestId("receipt-document");
    expect(receiptEl).toHaveClass("pos-receipt-paper");
    expect(receiptEl.getAttribute("style")).toBeNull();
    expect(receiptEl.querySelectorAll("[style]")).toHaveLength(0);
    expect(receiptEl).toHaveTextContent("HOÁ ĐƠN THANH TOÁN");
    expect(receiptEl).toHaveTextContent("TỔNG CỘNG");
    expect(receiptEl).toHaveTextContent("Tiền mặt khách đưa");
    expect(receiptEl).toHaveTextContent("Tiền thối lại");
    // Footer trailing blank newlines are trimmed to limit blank paper feed
    expect(receiptEl.querySelector(".pos-receipt-footer")?.textContent).toBe(
      "Cảm ơn quý khách & hẹn gặp lại!\nChúc quý khách một ngày tốt lành!",
    );

    const html = buildReceiptPrintDocumentHtml(receiptEl.outerHTML, "HOÁ ĐƠN THANH TOÁN");
    expect(html).toContain('<html lang="vi">');
    expect(html).toContain("<title>HOÁ ĐƠN THANH TOÁN</title>");
    expect(html).toContain("max-width: 48mm !important");
    unmountReceipt();

    const kitchenDoc: PrintTicket = {
      orderNo: 109,
      tableName: "A03",
      orderType: "dine_in",
      lines: SAMPLE_LINES,
      total: 213_000,
    };
    const { unmount: unmountKitchen } = render(
      <ReceiptDocument variant="kitchen" doc={kitchenDoc} store={VIETNAMESE_STORE} />,
    );
    const kitchenEl = screen.getByTestId("receipt-document");
    expect(kitchenEl).toHaveTextContent("PHIẾU GỬI BẾP");
    expect(kitchenEl).toHaveTextContent("×2");
    expect(kitchenEl).toHaveTextContent("×3");
    expect(kitchenEl).toHaveTextContent("(Phiếu gửi bếp — báo chế biến)");
    expect(kitchenEl).not.toHaveTextContent("TỔNG CỘNG");
    expect(kitchenEl.querySelectorAll("[style]")).toHaveLength(0);
    unmountKitchen();

    const provisionalDoc: PrintTicket = {
      orderNo: 110,
      tableName: null,
      orderType: "takeaway",
      lines: SAMPLE_LINES,
      total: 213_000,
    };
    render(
      <ReceiptDocument variant="ticket" doc={provisionalDoc} store={VIETNAMESE_STORE} paperWidth="80mm" />,
    );
    const ticketEl = screen.getByTestId("receipt-document");
    expect(ticketEl).toHaveAttribute("data-paper-width", "80mm");
    expect(ticketEl).toHaveTextContent("PHIẾU TẠM TÍNH");
    expect(ticketEl).toHaveTextContent("(Phiếu tạm tính — chưa thanh toán)");
    expect(ticketEl.querySelectorAll("[style]")).toHaveLength(0);
  });

  it("omits empty header and empty trailing footer block to minimize excess blank paper", () => {
    const minimalReceipt: PrintReceipt = {
      orderNo: 5,
      tableName: null,
      orderType: "takeaway",
      lines: [{ name: "Espresso", quantity: 1, unitPrice: 25_000, options: [] }],
      total: 25_000,
      receivedAmount: 30_000,
      changeAmount: 5_000,
      paidAt: "2026-12-08T13:20:00.000Z",
    };
    render(<ReceiptDocument variant="receipt" doc={minimalReceipt} store={{ name: "  ", address: " ", footer: "  \n " }} />);
    const el = screen.getByTestId("receipt-document");
    expect(el.querySelector(".pos-receipt-store-name")).toBeNull();
    expect(el.querySelector(".pos-receipt-footer")).toBeNull();
    expect(el.querySelector(".pos-receipt-stamp")).toBeNull();
  });
});
