import { AlertTriangle, Banknote, CreditCard, Landmark, QrCode, ReceiptText } from "lucide-react";
import { Button } from "@mui/material";
import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { usePermission } from "@/features/shared/permissionSession";
import { formatVnd } from "@/core/money";
import { MAX_MONEY } from "@/core/writePayload";
import type { PriceChangedDetails } from "@/domain";
import type { PaymentSelection } from "@/features/pos";
import type { OpenOrderOperationalView } from "@/ports/permissions";
import { buildCartLines, buildPayableLines, clampSelection, fullSelection, isFullSelection, selectionAmount, useCheckoutTakeawayMutation, useFloorPlanQuery, useOrderDetailQuery, usePayOrderItemsMutation, useWriteAttempt } from "@/features/pos";
import { notifyUiError, toToastError } from "../../appErrors";
import { PortalDrawer } from "../../components/PortalDrawer";
import { ticketFromOrderDetail } from "../../components/ReceiptPreview";
import { isNewTakeaway, useAppStore } from "../../useAppStore";
import { useViewLifetime } from "../../useViewLifetime";
import { PaymentCashierPane } from "./PaymentCashierPane";
import { PaymentSummaryPane } from "./PaymentSummaryPane";
import { WriteAttemptNotice } from "./WriteAttemptNotice";
import { PriceChangedNotice } from "./PriceChangedNotice";
import { PaymentHeader, PaymentState, getOrderTypeLabel, PaymentFooter, type PaymentMethodOption } from "./paymentShared";
import { RemakeThemeProvider } from "@/theme/RemakeThemeProvider";
import { usePaymentDialogFocus } from "./usePaymentDialogFocus";
import "./paymentRemake.css";
import { usePaymentViewport } from "./usePaymentViewport";
export function PaymentDrawer() {
  return <RemakeThemeProvider><PaymentDrawerContent /></RemakeThemeProvider>;
}
function PaymentDrawerContent() {
  const closeDrawer = useAppStore(state => state.closeDrawer);
  usePaymentDialogFocus(closeDrawer);
  usePaymentViewport();
  const openReceiptPreview = useAppStore(state => state.openReceiptPreview);
  const paymentOrderId = useAppStore(state => state.paymentOrderId);
  const context = useAppStore(state => state.orderContext);
  const takeaway = !paymentOrderId && isNewTakeaway(context);
  const draftItems = useAppStore(state => state.draftItems);
  const setDraftItems = useAppStore(state => state.setDraftItems);
  const returnToTakeaway = useAppStore(state => state.returnToTakeaway);
  const captureView = useViewLifetime(paymentOrderId);
  const currentEmployee = useAppStore(state => state.currentEmployee);
  const floorPlanQuery = useFloorPlanQuery();
  const orderQuery = useOrderDetailQuery(paymentOrderId);
  const payMutation = usePayOrderItemsMutation();
  const checkoutMutation = useCheckoutTakeawayMutation();
  const {
    blocked,
    attempt,
    coordinator,
  } = useWriteAttempt();
  const checkoutRejection = takeaway && attempt?.payload.kind === "checkout_takeaway" ? attempt.operation?.error : null;
  const priceChanged = checkoutRejection?.code === "PRICE_CHANGED" ? checkoutRejection.details as PriceChangedDetails : null;
  const invalidDraft = checkoutRejection?.code === "MENU_ITEM_UNAVAILABLE" || checkoutRejection?.code === "OPTION_VALUE_UNAVAILABLE"
    || checkoutRejection?.code === "INVALID_ORDER_ITEMS";
  const confirmedOrder = useRef<OpenOrderOperationalView | null>(null);
  const order = attempt && attempt.status !== "settled" && confirmedOrder.current ? confirmedOrder.current : orderQuery.data;
  const [receivedAmountInput, setReceivedAmountInput] = useState("0");
  const [printReceipt, setPrintReceipt] = useState(true);

  // Instant pay: selection = món/số lượng trả lần này. Mặc định "Chọn tất cả".
  const payableLines = useMemo(() => {
    if (takeaway) {
      return buildCartLines(undefined, draftItems).map(line => ({
        orderItemId: line.id,
        name: line.name,
        optionText: line.optionText,
        note: draftItems.find(item => item.id === line.id)?.note ?? null,
        quantity: line.quantity,
        unitTotal: line.total / line.quantity,
      }));
    }
    return order ? buildPayableLines(order) : [];
  }, [takeaway, draftItems, order]);
  const [selection, setSelection] = useState<PaymentSelection>({});
  const orderStamp = order ? `${order.id}:${order.lockVersion}` : null;
  const lastStampRef = useRef<string | null>(null);
  useEffect(() => {
    if (!order || !orderStamp || orderStamp === lastStampRef.current) return;
    const sameOrder = lastStampRef.current?.startsWith(`${order.id}:`) ?? false;
    lastStampRef.current = orderStamp;
    setSelection(previous => {
      // Refetch never turns an empty prior choice into a new full-payment intent.
      const next = sameOrder ? clampSelection(payableLines, previous) : fullSelection(payableLines);
      return next;
    });
  }, [order, orderStamp, payableLines]);
  const amountDue = takeaway
    ? payableLines.reduce((total, line) => total + line.unitTotal * line.quantity, 0)
    : selectionAmount(payableLines, selection);
  const selectAllChecked = isFullSelection(payableLines, selection);
  useEffect(() => {
    setReceivedAmountInput(String(amountDue));
  }, [order?.id, amountDue]);
  const table = order?.tableId ? floorPlanQuery.data?.tables.find(candidate => candidate.id === order.tableId) : null;
  const receivedAmount = Number.parseInt(receivedAmountInput || "0", 10) || 0;
  const orderTotal = takeaway ? amountDue : order?.total ?? 0;
  const changeAmount = receivedAmount - amountDue;
  const insufficient = receivedAmount < amountDue;
  const orderClosed = !!order && order.status !== "open";
  const orderItemCount = payableLines.reduce((sum, item) => sum + item.quantity, 0);
  const nothingSelected = !!order && !orderClosed && amountDue <= 0;
  const canCreate = usePermission("order.create");
  const paymentPermissionDenied = !usePermission("payment.take") || (takeaway && !canCreate);
  const paymentPermissionTitle = paymentPermissionDenied ? "Không có quyền thanh toán" : undefined;
  const pending = takeaway ? checkoutMutation.isPending : payMutation.isPending;
  const backDisabled = takeaway && (pending || !!attempt && attempt.status !== "settled");
  const invalidTakeawayTotal = takeaway && (amountDue <= 0 || amountDue > MAX_MONEY);
  const orderUnavailable = takeaway
    ? invalidTakeawayTotal || !!priceChanged || invalidDraft || receivedAmount > MAX_MONEY
    : !order || orderClosed || orderQuery.isError || nothingSelected;
  const paymentDisabled = orderUnavailable || insufficient || paymentPermissionDenied || blocked || pending;
  const paymentButtonLabel = orderClosed ? order.status === "paid" ? "Đơn đã thanh toán" : "Đơn đã đóng" : pending ? "Đang xử lý..." : takeaway || selectAllChecked ? "Hoàn tất thanh toán" : "Thanh toán món đã chọn";
  const orderLocationLabel = takeaway ? "Mang đi" : table ? `Bàn ${table.name}` : getOrderTypeLabel(order);
  const headerMeta = [takeaway || order ? orderLocationLabel : null, order ? `Đơn #${order.orderNo}` : null, takeaway || order ? `${orderItemCount} món` : null].filter(Boolean);
  const paymentMethods = useMemo<PaymentMethodOption[]>(() => [{
    id: "cash",
    label: "Tiền mặt",
    description: "Đang chọn",
    icon: Banknote,
    active: true
  }, {
    id: "card",
    label: "Thẻ",
    description: "Chưa bật",
    icon: CreditCard,
    active: false
  }, {
    id: "transfer",
    label: "Chuyển khoản",
    description: "Chưa bật",
    icon: Landmark,
    active: false
  }, {
    id: "qr",
    label: "QR",
    description: "Chưa bật",
    icon: QrCode,
    active: false
  }], []);
  const setReceivedAmount = (value: number) => {
    setReceivedAmountInput(String(Math.max(0, Math.floor(value))));
  };
  const handleAmountChange = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, takeaway ? 10 : 9);
    setReceivedAmountInput(digits ? String(Number(digits)) : "0");
  };
  const appendKey = (key: string) => {
    setReceivedAmountInput(current => {
      const normalized = current.replace(/^0+(?=\d)/, "") || "0";
      const next = normalized === "0" ? key : `${normalized}${key}`;
      return String(Number(next.slice(0, takeaway ? 10 : 9)));
    });
  };
  const deleteLastDigit = () => {
    setReceivedAmountInput(current => current.length > 1 ? current.slice(0, -1) : "0");
  };
  const printProvisional = () => {
    if (!order) return;
    openReceiptPreview({
      presentation: "remake",
      variant: "ticket",
      requiredPermission: "payment.take",
      doc: ticketFromOrderDetail(order, table?.name ?? null)
    });
  };
  const reloadOrder = () => {
    void orderQuery.refetch();
    void floorPlanQuery.refetch();
  };
  const toggleSelectAll = (checked: boolean) => {
    if (blocked) return;
    setSelection(checked ? fullSelection(payableLines) : {});
  };
  const toggleLine = (orderItemId: string) => {
    if (blocked) return;
    setSelection(previous => {
      const next = {
        ...previous
      };
      if (next[orderItemId]) {
        delete next[orderItemId];
        return next;
      }
      const line = payableLines.find(candidate => candidate.orderItemId === orderItemId);
      if (line) next[orderItemId] = 1;
      return next;
    });
  };

  // Nút "+": tăng số lượng trả lần này, chạm trần thì quay về 1 (một nút, hợp tablet).
  const cycleLineQuantity = (orderItemId: string) => {
    if (blocked) return;
    const line = payableLines.find(candidate => candidate.orderItemId === orderItemId);
    if (!line) return;
    setSelection(previous => {
      const current = previous[orderItemId] ?? 0;
      const next = current + 1 > line.quantity ? 1 : current + 1;
      return {
        ...previous,
        [orderItemId]: next
      };
    });
  };
  const payOrder = () => {
    if (!currentEmployee || paymentDisabled) return;
    if (takeaway) {
      const isCurrent = captureView();
      checkoutMutation.mutate({ items: draftItems, receivedAmount, printReceipt }, {
        onSuccess: result => {
          if (!isCurrent()) return;
          if (printReceipt && result.initialSuccess && result.initialReceiptPrintGrant) {
            openReceiptPreview({
              presentation: "remake", variant: "receipt", doc: result.receipt,
              source: { kind: "initial", grant: result.initialReceiptPrintGrant, takeawayCheckout: true },
            });
          }
          toast.success("Đã thanh toán đơn mang đi.");
          closeDrawer();
        },
        onError: error => {
          if (isCurrent()) notifyUiError(error);
        },
      });
      return;
    }
    if (!order) return;
    confirmedOrder.current = structuredClone(order);
    if (orderClosed) {
      toast("Đơn này đã được cập nhật trên thiết bị khác.");
      return;
    }
    const isCurrent = captureView();
    payMutation.mutate({
      order,
      actor: currentEmployee,
      receivedAmount,
      selection,
      printReceipt
    }, {
      onSuccess: result => {
        if (!isCurrent()) return;
        // In bill từ payload trả về ngay trong mutation (không chờ refetch).
        if (printReceipt && result.initialSuccess && result.initialReceiptPrintGrant) {
          openReceiptPreview({
            presentation: "remake",
            variant: "receipt",
            doc: result.receipt,
            source: { kind: "initial", grant: result.initialReceiptPrintGrant }
          });
        }
        if (result.mode === "full") {
          toast.success("Đã thanh toán. Bàn đã trống.");
          closeDrawer();
          return;
        }
        // Tách đơn: các món được chọn thành đơn #N đã thanh toán; đơn gốc còn lại trên bàn.
        toast.success(`Đã tách và thanh toán đơn #${result.orderNo} (${formatVnd(result.total)}). Bàn còn ${formatVnd(result.sourceTotal)}.`);
        // A new payment requires a new deliberate selection after this success.
        setSelection({});
        void orderQuery.refetch();
      },
      onError: error => {
        if (!isCurrent()) return;
        const uiError = notifyUiError(error);
        if (uiError.action === "reloadOrder") {
          void orderQuery.refetch();
          void floorPlanQuery.refetch();
        }
      }
    });
  };
  const goBack = () => {
    if (backDisabled) return;
    if (checkoutRejection) coordinator.leave();
    returnToTakeaway();
  };
  return <PortalDrawer testId="payment-drawer" onOutsideClick={closeDrawer} overlayColor="var(--bg)" overlayClassName="b03-backdrop" panelClassName={`b03-remake panel${takeaway ? " takeaway-checkout" : ""}`}>
      <WriteAttemptNotice onApplied={takeaway ? closeDrawer : undefined} />
      <PaymentHeader meta={headerMeta.join(" · ")} onClose={closeDrawer} onBack={takeaway ? goBack : undefined} backDisabled={backDisabled} action={<button type="button" className="primary header-pay" data-testid="pay-button" disabled={paymentDisabled} title={paymentPermissionTitle} onClick={payOrder}><span data-testid="b03-pay-header-label">{paymentButtonLabel}</span></button>} />
      <div className="body" data-testid="b03-body">
        {priceChanged && <PriceChangedNotice priceChanged={priceChanged} draftItems={draftItems} fullOrder setDraftItems={setDraftItems} onReviewed={() => { checkoutMutation.reset(); coordinator.leave(); }} />}
        {invalidDraft && <div className="takeaway-draft-error" role="alert">Quay lại giỏ hàng để sửa món hoặc tùy chọn rồi thử lại.</div>}
        {invalidTakeawayTotal && <div className="takeaway-draft-error" role="alert">Tổng tiền đơn mang đi phải từ 1 đến 2.147.483.647 đồng. Quay lại để kiểm tra giỏ hàng.</div>}
        {takeaway && receivedAmount > MAX_MONEY && <div className="takeaway-draft-error" role="alert">Tiền khách đưa tối đa 2.147.483.647 đồng.</div>}
        {!takeaway && !paymentOrderId ? <PaymentState testId="payment-missing-state" icon={<ReceiptText />}><p>Không tìm thấy đơn.</p></PaymentState> : !takeaway && orderQuery.isLoading ? <PaymentState testId="payment-loading-state" icon={<ReceiptText />}><p>Đang tải đơn thanh toán...</p></PaymentState> : !takeaway && orderQuery.isError ? <PaymentState testId="payment-error-state" icon={<AlertTriangle />}><strong>Không tải được đơn thanh toán</strong><p>{toToastError(orderQuery.error)}</p><Button variant="contained" size="small" onClick={() => void orderQuery.refetch()}>Thử tải lại</Button></PaymentState> : <>
          <PaymentSummaryPane order={order} locationLabel={orderLocationLabel} fullOnly={takeaway} payableLines={payableLines} selection={selection} selectAllChecked={selectAllChecked} amountDue={amountDue} orderClosed={orderClosed} orderTotal={orderTotal} isError={orderQuery.isError} onToggleSelectAll={toggleSelectAll} onToggleLine={toggleLine} onCycleLineQuantity={cycleLineQuantity} onReloadOrder={reloadOrder} onPrintProvisional={printProvisional} />
          <PaymentCashierPane cashierName={currentEmployee?.name ?? "Thu ngân"} fullOnly={takeaway} paymentMethods={paymentMethods} receivedAmount={receivedAmount} receivedAmountInput={receivedAmountInput} insufficient={insufficient} changeAmount={changeAmount} orderTotal={amountDue} printReceipt={printReceipt} onTogglePrint={setPrintReceipt} onAmountChange={handleAmountChange} onSetReceivedAmount={setReceivedAmount} onAppendKey={appendKey} onDeleteDigit={deleteLastDigit} />
        </>}
      </div>
      <PaymentFooter label={paymentButtonLabel} amount={amountDue} disabled={paymentDisabled} title={paymentPermissionTitle} onPay={payOrder} onClose={takeaway ? goBack : closeDrawer} backDisabled={backDisabled} />
    </PortalDrawer>;
}
