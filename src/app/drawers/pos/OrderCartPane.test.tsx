import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { SubmitOrderDraftItem } from "@/domain";
import type { CartLine } from "@/features/pos";
import { OrderCartPane } from "./OrderCartPane";

const draftItems: SubmitOrderDraftItem[] = [
  { id: "saved-line", sourceItemId: "saved-line", menuItemId: "coffee", quantity: 1, note: null, options: [] },
  { id: "new-line", menuItemId: "coffee", quantity: 1, note: null, options: [] },
];

const cartLines: CartLine[] = [
  { id: "saved-line", name: "Cà phê sữa", quantity: 1, optionText: "Size M", total: 29_000 },
  { id: "new-line", name: "Cà phê sữa", quantity: 1, optionText: "Size L", total: 36_000 },
];

const renderCart = (props: { takeaway?: boolean; hasSavedOrder?: boolean }, items = draftItems, lines = cartLines) =>
  render(
    <OrderCartPane
      {...props}
      cartLines={lines}
      draftItems={items}
      noteOpenId={null}
      total={lines.reduce((sum, line) => sum + line.total, 0)}
      showPaymentHint={false}
      primaryDisabled={false}
      primaryActionLabel="Gửi đơn"
      onAdjustQuantity={vi.fn()}
      onToggleNote={vi.fn()}
      onUpdateNote={vi.fn()}
      onPrimaryAction={vi.fn()}
    />,
  );

describe("OrderCartPane line state", () => {
  it("hides the line state on a new dine-in order that is not on the server yet", () => {
    renderCart({ hasSavedOrder: false }, [draftItems[1]], [cartLines[1]]);

    expect(screen.queryByTestId("order-cart-line-state")).toBeNull();
    expect(screen.queryByText("Phần gọi thêm")).toBeNull();
    expect(screen.getByText("Size L")).toBeInTheDocument();
  });

  it("separates saved lines from added lines once the order exists", () => {
    renderCart({ hasSavedOrder: true });

    expect(screen.getAllByTestId("order-cart-line-state").map((badge) => badge.textContent)).toEqual(["Phần đã lưu", "Phần gọi thêm"]);
  });

  it("never shows the line state for takeaway", () => {
    renderCart({ takeaway: true, hasSavedOrder: true }, [draftItems[1]], [cartLines[1]]);

    expect(screen.queryByTestId("order-cart-line-state")).toBeNull();
  });
});
