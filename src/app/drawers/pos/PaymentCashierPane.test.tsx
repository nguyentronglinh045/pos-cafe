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
    expect(screen.getAllByTestId(/^b03-quick-/).map(button => button.textContent)).toEqual(["Đúng tiền", "40k", "50k", "100k", "500k"]);

    fireEvent.click(screen.getByRole("button", { name: "Đúng tiền" }));
    expect(onSetReceivedAmount).toHaveBeenCalledWith(36_000);
    fireEvent.click(screen.getByRole("button", { name: "50k" }));
    expect(onSetReceivedAmount).toHaveBeenLastCalledWith(50_000);
  });

  it("offers only the exact amount when nothing is due", () => {
    renderPane(0, 0);

    expect(screen.getAllByTestId(/^b03-quick-/).map(button => button.textContent)).toEqual(["Đúng tiền"]);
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
