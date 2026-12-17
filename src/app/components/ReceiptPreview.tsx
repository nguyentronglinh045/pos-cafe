import { RemakeThemeProvider } from "@/theme/RemakeThemeProvider";
import { Printer, X } from "lucide-react";
import { forwardRef, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { formatVnd } from "@/core/money";
import type { OrderDetail, PrintReceipt, PrintTicket } from "@/domain";
import { useStoreDisplayQuery } from "@/features/pos";
import { ReceiptPrintClick } from "@/core/receiptPrintClick";
import { requireCurrentPermission, sessionHasPermission, usePermissionSession } from "@/features/shared/permissionSession";
import { receiptToPrint } from "@/features/pos/orderFlow";
import { usePorts } from "@/features/shared/portsContext";
import { notifyUiError } from "../appErrors";
import { PortalPopup } from "./PortalPopup";
import { RECEIPT_PRINT_CSS, buildReceiptPrintDocumentHtml } from "./receiptPrintStyles";
import { useDialogFocus } from "./useDialogFocus";
import { useAppStore } from "../useAppStore";

// ---- Builders: domain order -> print doc -------------------------------------

const linesFromItems = (items: OrderDetail["items"]): PrintTicket["lines"] =>
  items.map((item) => {
    const optionDelta = item.options.reduce((sum, option) => sum + option.priceDelta * option.quantity, 0);
    return {
      name: item.itemName,
      quantity: item.quantity,
      unitPrice: item.unitPrice + optionDelta,
      options: [
        ...item.options.map((option) => option.quantity > 1 ? `${option.optionName} × ${option.quantity}` : option.optionName),
        ...(item.note ? [`Ghi chú: ${item.note}`] : []),
      ],
    };
  });

export const ticketFromOrderDetail = (order: Pick<OrderDetail, "orderNo" | "orderType" | "total" | "items">, tableName: string | null): PrintTicket => ({
  orderNo: order.orderNo,
  tableName,
  orderType: order.orderType,
  lines: linesFromItems(order.items),
  total: order.total,
});

export const receiptFromOrderDetail = (order: OrderDetail, tableName: string | null): PrintReceipt | null => {
  if (order.status !== "paid" || !order.payment) return null;
  if (order.receiptSnapshot) return receiptToPrint(order.receiptSnapshot, order.orderType);
  return {
    ...ticketFromOrderDetail(order, tableName),
    receivedAmount: order.payment.receivedAmount,
    changeAmount: order.payment.changeAmount,
    paidAt: order.payment.paidAt,
  };
};

// ---- Print: isolate the receipt in a hidden iframe ---------------------------

const printDocElement = (
  element: HTMLElement,
  isCurrent: () => boolean,
  markDispatched: () => boolean,
  title = "In hoá đơn",
) => {
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;pointer-events:none;";
  document.body.appendChild(frame);
  const frameDoc = frame.contentWindow?.document;
  if (!frameDoc) {
    frame.remove();
    return;
  }
  frameDoc.open();
  frameDoc.write(buildReceiptPrintDocumentHtml(element.outerHTML, title));
  frameDoc.close();
  const timer = window.setTimeout(() => {
    if (!isCurrent() || !markDispatched()) { frame.remove(); return; }
    frame.contentWindow?.focus();
    frame.contentWindow?.print();
    window.setTimeout(() => frame.remove(), 800);
  }, 200);
  return () => { window.clearTimeout(timer); frame.remove(); };
};

// ---- Receipt document (58mm/48mm & 80mm/72mm thermal print ready) ------------

const formatPlain = (amount: number): string => new Intl.NumberFormat("vi-VN").format(amount);

const formatDateTime = (iso: string | null): string => {
  const date = iso ? new Date(iso) : new Date();
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

type ReceiptStore = { name: string; address: string; footer: string };

type ReceiptDocumentProps = {
  variant: "ticket" | "kitchen" | "receipt";
  doc: PrintTicket | PrintReceipt;
  store: ReceiptStore;
  paperWidth?: "58mm" | "80mm";
};

const VARIANT_TITLE: Record<ReceiptDocumentProps["variant"], string> = {
  ticket: "PHIẾU TẠM TÍNH",
  kitchen: "PHIẾU GỬI BẾP",
  receipt: "HOÁ ĐƠN THANH TOÁN",
};

export const ReceiptDocument = forwardRef<HTMLDivElement, ReceiptDocumentProps>(({ variant, doc, store, paperWidth }, ref) => {
  const isReceipt = variant === "receipt";
  const isKitchen = variant === "kitchen";
  const receipt = isReceipt ? (doc as PrintReceipt) : null;
  const historicalStore = receipt?.snapshot ? { name: receipt.snapshot.storeName, address: receipt.snapshot.address, footer: receipt.snapshot.footer } : store;
  const location = doc.orderType === "takeaway" ? "Mang đi" : doc.tableName ? `Bàn ${doc.tableName}` : "Tại bàn";
  const storeName = historicalStore.name.trim();
  const storeAddress = historicalStore.address.trim();
  const footerText = isKitchen ? "" : historicalStore.footer.trim();
  const stampText = isReceipt
    ? ""
    : isKitchen
      ? "(Phiếu gửi bếp — báo chế biến)"
      : "(Phiếu tạm tính — chưa thanh toán)";
  const hasBottomSection = Boolean(footerText || stampText);

  return (
    <div
      ref={ref}
      className="pos-receipt-paper"
      data-testid="receipt-document"
      data-variant={variant}
      data-paper-width={paperWidth}
      data-order-no={doc.orderNo}
      data-total={doc.total}
      data-table-name={doc.tableName ?? ""}
      data-received-amount={receipt?.receivedAmount ?? ""}
      data-change-amount={receipt?.changeAmount ?? ""}
    >
      {storeName || storeAddress ? (
        <>
          <div className="pos-receipt-center">
            {storeName ? <div className="pos-receipt-store-name">{storeName}</div> : null}
            {storeAddress ? <div className="pos-receipt-addr">{storeAddress}</div> : null}
          </div>
          <div className="pos-receipt-divider" />
        </>
      ) : null}

      <div className="pos-receipt-title">{VARIANT_TITLE[variant]}</div>
      <div className="pos-receipt-divider" />

      <div className="pos-receipt-meta-row">
        <span className="pos-receipt-meta-key">Đơn</span>
        <span className="pos-receipt-meta-val">#{doc.orderNo}</span>
      </div>
      <div className="pos-receipt-meta-row">
        <span className="pos-receipt-meta-key">Loại</span>
        <span className="pos-receipt-meta-val">{location}</span>
      </div>
      <div className="pos-receipt-meta-row">
        <span className="pos-receipt-meta-key">{isReceipt ? "Thanh toán" : "Thời gian"}</span>
        <span className="pos-receipt-meta-val">{formatDateTime(receipt?.paidAt ?? null)}</span>
      </div>
      {receipt?.snapshot ? (
        <div className="pos-receipt-meta-row">
          <span className="pos-receipt-meta-key">Thu ngân</span>
          <span className="pos-receipt-meta-val">{receipt.snapshot.employeeName}</span>
        </div>
      ) : null}

      <div className="pos-receipt-divider" />
      <div className="pos-receipt-thead">
        <span>Món</span>
        <span>{isKitchen ? "SL" : "Thành tiền"}</span>
      </div>

      {doc.lines.map((line, index) =>
        isKitchen ? (
          <div key={`${line.name}-${index}`} className="pos-receipt-line-block">
            <div className="pos-receipt-kitchen-row">
              <div className="pos-receipt-line-name">{line.name}</div>
              <div className="pos-receipt-kitchen-qty">×{line.quantity}</div>
            </div>
            {line.options.length ? <div className="pos-receipt-line-opt">{line.options.join(" · ")}</div> : null}
          </div>
        ) : (
          <div key={`${line.name}-${index}`} className="pos-receipt-line-block">
            <div className="pos-receipt-line-name">{line.name}</div>
            {line.options.length ? <div className="pos-receipt-line-opt">{line.options.join(" · ")}</div> : null}
            <div className="pos-receipt-line-calc">
              <span>
                {line.quantity} × {formatPlain(line.unitPrice)}
              </span>
              <span className="pos-receipt-line-amt">{formatPlain(line.unitPrice * line.quantity)}</span>
            </div>
          </div>
        ),
      )}

      {isKitchen ? null : (
        <>
          <div className="pos-receipt-divider" />
          <div className="pos-receipt-total-row">
            <span className="pos-receipt-total-label">TỔNG CỘNG</span>
            <span className="pos-receipt-total-value">{formatVnd(doc.total)}</span>
          </div>
        </>
      )}

      {receipt ? (
        <>
          <div className="pos-receipt-divider" />
          <div className="pos-receipt-pay-row">
            <span className="pos-receipt-meta-key">Tiền mặt khách đưa</span>
            <span className="pos-receipt-line-amt">{formatVnd(receipt.receivedAmount)}</span>
          </div>
          <div className="pos-receipt-pay-row">
            <span className="pos-receipt-meta-key">Tiền thối lại</span>
            <span className="pos-receipt-line-amt">{formatVnd(receipt.changeAmount)}</span>
          </div>
        </>
      ) : null}

      {hasBottomSection ? (
        <>
          <div className="pos-receipt-divider" />
          {footerText ? <div className="pos-receipt-footer">{footerText}</div> : null}
          {stampText ? <div className="pos-receipt-stamp">{stampText}</div> : null}
        </>
      ) : null}
    </div>
  );
});
ReceiptDocument.displayName = "ReceiptDocument";

// ---- Popup wrapper (in-app print simulation) ---------------------------------

export function ReceiptPreviewPopup() {
  const preview = useAppStore(state => state.receiptPreview);
  if (!preview) return null;
  return preview.presentation === "remake" ? <RemakeThemeProvider><ReceiptPreviewContent /></RemakeThemeProvider> : <ReceiptPreviewContent />;
}

function ReceiptPreviewContent() {
  const ports = usePorts();
  const preview = useAppStore((state) => state.receiptPreview);
  const close = useAppStore((state) => state.closeReceiptPreview);
  const settings = useStoreDisplayQuery().data;
  const docRef = useRef<HTMLDivElement>(null);
  const controller = useRef<ReceiptPrintClick | null>(null);
  const [pending, setPending] = useState(false);
  const authority = usePermissionSession();
  // Authority recovery recreates the portal DOM; rebind the focus listener to it.
  useDialogFocus('[data-testid="receipt-preview"]', close, !!preview, "Xem trước hóa đơn", !!preview && authority.status === "verified");
  const eligible = () => {
    if (!preview || useAppStore.getState().receiptPreview !== preview || !navigator.onLine) return false;
    if (preview.variant !== "receipt") return sessionHasPermission(preview.requiredPermission ?? "payment.take");
    const canRead = sessionHasPermission("payment.take") || sessionHasPermission("orderHistory.view");
    if (preview.source?.kind === "initial") {
      return canRead && sessionHasPermission("payment.take")
        && (!preview.source.takeawayCheckout || sessionHasPermission("order.create"));
    }
    return canRead && sessionHasPermission("receipt.reprint");
  };
  const canPrint = eligible();
  useEffect(() => {
    if (!preview) return;
    const click = new ReceiptPrintClick({ eligible, changed: setPending,
      failed: notifyUiError, sent: () => toast.success("Đã gửi lệnh in."),
      authorize: async requestId => {
        if (preview.variant === "receipt") {
          if (!ports.permission) throw new Error("Chưa thể xác minh quyền in.");
          if (preview.source?.kind === "initial") await ports.permission.print.authorizeInitialReceiptPrint(preview.source.grant.grantId, requestId);
          else await ports.permission.print.prepareReceiptReprint(preview.doc.snapshot?.orderId ?? preview.orderId!);
        } else {
          const code = preview.requiredPermission ?? "payment.take";
          if (!code) throw new Error("Bạn không có quyền thực hiện thao tác này.");
          await requireCurrentPermission(ports, useAppStore.getState().currentEmployee, code);
        }
      },
      dispatch: (current, mark) =>
        docRef.current ? printDocElement(docRef.current, current, mark, VARIANT_TITLE[preview.variant]) : undefined,
    });
    controller.current = click;
    const cancel = () => click.invalidate();
    const stop = useAppStore.subscribe((state, previous) => {
      if (state.receiptPreview !== previous.receiptPreview || state.employeeSessionVersion !== previous.employeeSessionVersion
        || state.currentEmployee !== previous.currentEmployee || state.drawer !== previous.drawer
        || state.orderContext !== previous.orderContext || state.paymentOrderId !== previous.paymentOrderId
        || state.screen !== previous.screen) cancel();
    });
    const stopAuthority = usePermissionSession.subscribe((state, previous) => {
      if (state.generation !== previous.generation || !eligible()) cancel();
    });
    window.addEventListener("offline", cancel);
    return () => { cancel(); controller.current = null; stop(); stopAuthority(); window.removeEventListener("offline", cancel); };
  // eslint-disable-next-line react-hooks/exhaustive-deps -- eligible() reads only preview and live store state; rerunning would cancel a print in progress.
  }, [preview, ports]);

  if (!preview || authority.status !== "verified") return null;

  const store: ReceiptStore = {
    name: settings?.displayName ?? "Cửa hàng",
    address: settings?.address ?? "",
    footer: settings?.billFooter || "Cảm ơn quý khách!",
  };

  return (
    <PortalPopup
      testId="receipt-preview"
      placement="Centered"
      overlayColor="rgba(15,23,42,0.45)"
      onOutsideClick={close}
      zIndex={60}
      contentClassName="flex max-h-[92vh] w-[360px] flex-col overflow-hidden rounded-pos bg-pos-surface shadow-2xl"
    >
      {/* Same stylesheet as the print iframe; mounted only while the preview is open. */}
      <style data-receipt-print-css="true">{RECEIPT_PRINT_CSS}</style>
      <div data-print-hide="true" className="flex items-center justify-between gap-2 border-b border-pos-line px-4 py-3">
        <div className="text-sm font-extrabold text-pos-ink">
          {preview.variant === "receipt"
            ? "Hoá đơn thanh toán"
            : preview.variant === "kitchen"
              ? "Phiếu gửi bếp"
              : "Phiếu tạm tính"}
        </div>
        <button
          type="button"
          data-testid="receipt-close-header"
          aria-label="Đóng"
          onClick={close}
          className="grid h-8 w-8 place-items-center rounded-[8px] border border-pos-line bg-white text-pos-muted hover:border-pos-primary hover:text-pos-primary"
        >
          <X size={16} />
        </button>
      </div>

      <div className="pos-receipt-preview-scroll min-h-0 flex-1 overflow-auto bg-[#eef2f6] p-4">
        {preview.variant === "receipt" && preview.legacyMetadata && <p data-print-hide="true" className="mb-2 text-xs text-amber-800">Hóa đơn cũ: tên cửa hàng và thu ngân dùng thông tin hiện có, vì hệ thống chưa lưu các thông tin này tại lần thanh toán.</p>}
        <div className="pos-receipt-preview-frame mx-auto w-fit shadow-[0_8px_24px_-12px_rgba(15,23,42,0.4)]">
          <ReceiptDocument ref={docRef} variant={preview.variant} doc={preview.doc} store={store} />
        </div>
      </div>

      <div data-print-hide="true" className="flex items-center justify-end gap-2 border-t border-pos-line px-4 py-3">
        {!canPrint && preview.variant === "receipt" && <p className="text-xs text-pos-muted">Quyền in hóa đơn đã thay đổi. Bạn vẫn có thể xem hóa đơn.</p>}
        <button
          type="button"
          data-testid="receipt-close-footer"
          onClick={close}
          className="inline-flex h-9 items-center rounded-[9px] border border-pos-line bg-white px-4 text-sm font-bold text-pos-ink hover:border-pos-primary"
        >
          Đóng
        </button>
        {canPrint && <button
          type="button"
          data-testid="receipt-print-button"
          disabled={pending}
          onClick={() => void controller.current?.click()}
          className="inline-flex h-9 items-center gap-2 rounded-[9px] bg-pos-primary px-4 text-sm font-bold text-white hover:brightness-110"
        >
          <Printer size={15} /> {pending ? "Đang xác minh..." : "In"}
        </button>}
      </div>
    </PortalPopup>
  );
}
