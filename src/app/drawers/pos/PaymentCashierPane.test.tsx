import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PaymentCashierPane } from "./PaymentCashierPane";

const renderPane = (receivedAmount: number, due = 36_000) => {
  const onSetReceivedAmount = vi.fn();
  render(
    <PaymentCashierPane
      cashierName="Thu ngân"
      paymentMethods={[]}
      receivedAmount={receivedAmount}
      receivedAmountInput={String(receivedAmount)}
      insufficient={receivedAmount < due}
      changeAmount={receivedAmount - due}
      orderTotal={due}
      printReceipt
      onTogglePrint={vi.fn()}
      onAmountChange={vi.fn()}
      onSetReceivedAmount={onSetReceivedAmount}
      onAppendKey={vi.fn()}
      onDeleteDigit={vi.fn()}
    />,
  );
  return { onSetReceivedAmount, input: screen.getByLabelText("Tiền khách đưa") };
};

describe("PaymentCashierPane received cash", () => {
  it("keeps every quick amount and marks the field when cash is short", () => {
    const { input, onSetReceivedAmount } = renderPane(360);

    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription(/Còn thiếu.*35\.640/);
    expect(screen.getAllByText(/Còn thiếu/)).toHaveLength(1);
    for (const name of ["Đúng tiền", "+20k", "+50k", "200k", "500k"]) expect(screen.getByRole("button", { name })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Đúng tiền" }));
    expect(onSetReceivedAmount).toHaveBeenCalledWith(36_000);
  });

  it("clears the whole amount with one tap", () => {
    const { onSetReceivedAmount } = renderPane(360);

    fireEvent.click(screen.getByRole("button", { name: "Xóa hết" }));
    expect(onSetReceivedAmount).toHaveBeenCalledWith(0);
  });

  it("does not mark the field when cash covers the amount due", () => {
    const { input } = renderPane(36_000);

    expect(input).not.toHaveAttribute("aria-invalid");
    expect(screen.queryByText(/Còn thiếu/)).toBeNull();
    expect(screen.getByText("Tiền trả lại khách")).toBeInTheDocument();
  });
});
