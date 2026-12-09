import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { MenuItem } from "@/domain";
import { formatVnd } from "@/core/money";
import type { ItemModifierGroup } from "@/features/pos";
import { ModifierPickerPopup } from "./ModifierPickerPopup";

const menuItem: MenuItem = {
  id: "d50ff72b-d0bc-4832-8888-183c19f5a158",
  categoryId: "c68d7fbd-c06a-42a4-8140-476da8ebbf74",
  name: "Latte",
  price: 45000,
  imageAssetKey: null,
  sortOrder: 1,
  isAvailable: true,
};

const sizeGroup = (isRequired: boolean): ItemModifierGroup => ({
  group: { id: "og-size", name: "Size", selectType: "single", isRequired, sortOrder: 1 },
  values: [
    { id: "ov-m", optionGroupId: "og-size", name: "M", priceDelta: 0, sortOrder: 1 },
    { id: "ov-l", optionGroupId: "og-size", name: "L", priceDelta: 7000, sortOrder: 2 },
  ],
});

const toppingGroup = (isRequired: boolean): ItemModifierGroup => ({
  group: { id: "og-topping", name: "Topping", selectType: "multi", isRequired, sortOrder: 2 },
  values: [{ id: "dbbecac5-7b06-42c8-8a53-44e08e8d61c3", optionGroupId: "og-topping", name: "Trân châu", priceDelta: 7000, sortOrder: 1 }],
});

const iceGroup: ItemModifierGroup = {
  group: { id: "og-ice", name: "Đá", selectType: "single", isRequired: false, sortOrder: 3 },
  values: [
    { id: "ov-ice-less", optionGroupId: "og-ice", name: "Ít đá", priceDelta: 0, sortOrder: 1 },
    { id: "ov-ice-none", optionGroupId: "og-ice", name: "Không đá", priceDelta: 0, sortOrder: 2 },
  ],
};

const groups: ItemModifierGroup[] = [sizeGroup(true), toppingGroup(false)];

const confirmedOptions = (onConfirm: ReturnType<typeof vi.fn>) =>
  onConfirm.mock.calls[0][0] as Array<{ optionValueId: string; quantity: number }>;

describe("ModifierPickerPopup", () => {
  it("preselects the first value of every single-select group and leaves multi groups empty", () => {
    const onConfirm = vi.fn();
    render(<ModifierPickerPopup menuItem={menuItem} groups={[sizeGroup(false), toppingGroup(false)]} onConfirm={onConfirm} onClose={vi.fn()} />);

    expect(screen.getByTestId("modifier-confirm")).toBeEnabled();
    expect(screen.queryByTestId("modifier-qty-dbbecac5-7b06-42c8-8a53-44e08e8d61c3")).toBeNull();
    fireEvent.click(screen.getByTestId("modifier-confirm"));

    expect(confirmedOptions(onConfirm)).toEqual([expect.objectContaining({ optionValueId: "ov-m", quantity: 1 })]);
  });

  it("preselects every single-select group and keeps group order after changing a pick", () => {
    const onConfirm = vi.fn();
    render(<ModifierPickerPopup menuItem={menuItem} groups={[sizeGroup(true), iceGroup]} onConfirm={onConfirm} onClose={vi.fn()} />);

    // Đổi size sau khi đã chọn sẵn: thứ tự gửi đi vẫn theo nhóm (Size trước Đá).
    fireEvent.click(screen.getByTestId("modifier-value-ov-l"));
    fireEvent.click(screen.getByTestId("modifier-confirm"));

    expect(confirmedOptions(onConfirm).map((option) => option.optionValueId)).toEqual(["ov-l", "ov-ice-less"]);
  });

  it("skips single-select groups without values", () => {
    const onConfirm = vi.fn();
    const emptyGroup: ItemModifierGroup = { group: { id: "og-empty", name: "Trống", selectType: "single", isRequired: false, sortOrder: 9 }, values: [] };
    render(<ModifierPickerPopup menuItem={menuItem} groups={[emptyGroup, sizeGroup(false)]} onConfirm={onConfirm} onClose={vi.fn()} />);

    fireEvent.click(screen.getByTestId("modifier-confirm"));

    expect(confirmedOptions(onConfirm)).toEqual([expect.objectContaining({ optionValueId: "ov-m" })]);
  });

  it("preselects a surcharged first value in a required group and shows it in the subtotal", () => {
    const paidFirst: ItemModifierGroup = {
      group: { id: "og-cup", name: "Ly", selectType: "single", isRequired: true, sortOrder: 1 },
      values: [{ id: "ov-cup-glass", optionGroupId: "og-cup", name: "Ly thuỷ tinh", priceDelta: 5000, sortOrder: 1 }],
    };
    render(<ModifierPickerPopup menuItem={menuItem} groups={[paidFirst]} onConfirm={vi.fn()} onClose={vi.fn()} />);

    // Testing Library chuẩn hoá khoảng trắng không ngắt của Intl thành dấu cách.
    expect(screen.getByText(formatVnd(50_000).replace(/\s/g, " "))).toBeInTheDocument();
  });

  it("does not preselect a surcharged first value in an optional single-select group", () => {
    const onConfirm = vi.fn();
    const optionalPaidFirst: ItemModifierGroup = {
      group: { id: "og-milk", name: "Sữa", selectType: "single", isRequired: false, sortOrder: 2 },
      values: [
        { id: "ov-milk-oat", optionGroupId: "og-milk", name: "Sữa yến mạch", priceDelta: 8000, sortOrder: 1 },
        { id: "ov-milk-none", optionGroupId: "og-milk", name: "Không sữa", priceDelta: 0, sortOrder: 2 },
      ],
    };
    render(<ModifierPickerPopup menuItem={menuItem} groups={[sizeGroup(false), optionalPaidFirst]} onConfirm={onConfirm} onClose={vi.fn()} />);

    // Tạm tính giữ giá gốc: không tự cộng 8.000đ.
    expect(screen.getByText(formatVnd(45_000).replace(/\s/g, " "), { selector: ".text-pos-primary" })).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("modifier-confirm"));

    expect(confirmedOptions(onConfirm).map((option) => option.optionValueId)).toEqual(["ov-m"]);
  });

  it("keeps the default pick when tapping it again in a required single-select group", () => {
    const onConfirm = vi.fn();
    render(<ModifierPickerPopup menuItem={menuItem} groups={groups} onConfirm={onConfirm} onClose={vi.fn()} />);

    fireEvent.click(screen.getByTestId("modifier-value-ov-m"));
    expect(screen.getByTestId("modifier-confirm")).toBeEnabled();
    fireEvent.click(screen.getByTestId("modifier-confirm"));

    expect(confirmedOptions(onConfirm)).toEqual([expect.objectContaining({ optionValueId: "ov-m" })]);
  });

  it("lets an optional single-select group be cleared", () => {
    const onConfirm = vi.fn();
    render(<ModifierPickerPopup menuItem={menuItem} groups={[sizeGroup(false)]} onConfirm={onConfirm} onClose={vi.fn()} />);

    fireEvent.click(screen.getByTestId("modifier-value-ov-m"));
    fireEvent.click(screen.getByTestId("modifier-confirm"));

    expect(confirmedOptions(onConfirm)).toEqual([]);
  });

  it("keeps confirm disabled until a required multi-select group is satisfied", () => {
    render(<ModifierPickerPopup menuItem={menuItem} groups={[sizeGroup(true), toppingGroup(true)]} onConfirm={vi.fn()} onClose={vi.fn()} />);

    expect(screen.getByTestId("modifier-confirm")).toBeDisabled();
    fireEvent.click(screen.getByTestId("modifier-value-dbbecac5-7b06-42c8-8a53-44e08e8d61c3"));
    expect(screen.getByTestId("modifier-confirm")).toBeEnabled();
  });

  it("confirms selected options with per-option quantity for multi groups", () => {
    const onConfirm = vi.fn();
    render(<ModifierPickerPopup menuItem={menuItem} groups={groups} onConfirm={onConfirm} onClose={vi.fn()} />);

    fireEvent.click(screen.getByTestId("modifier-value-dbbecac5-7b06-42c8-8a53-44e08e8d61c3"));
    // Mặc định số lượng 1, tăng lên 2.
    expect(screen.getByTestId("modifier-qty-dbbecac5-7b06-42c8-8a53-44e08e8d61c3")).toHaveTextContent("1");
    fireEvent.click(screen.getByTestId("modifier-qty-inc-dbbecac5-7b06-42c8-8a53-44e08e8d61c3"));
    expect(screen.getByTestId("modifier-qty-dbbecac5-7b06-42c8-8a53-44e08e8d61c3")).toHaveTextContent("2");

    fireEvent.click(screen.getByTestId("modifier-confirm"));

    expect(onConfirm).toHaveBeenCalledTimes(1);
    const options = confirmedOptions(onConfirm);
    expect(options).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ optionValueId: "ov-m", quantity: 1 }),
        expect.objectContaining({ optionValueId: "dbbecac5-7b06-42c8-8a53-44e08e8d61c3", quantity: 2 }),
      ]),
    );
    expect(options).toHaveLength(2);
  });

  it("replaces the pick within a single-select group", () => {
    const onConfirm = vi.fn();
    render(<ModifierPickerPopup menuItem={menuItem} groups={groups} onConfirm={onConfirm} onClose={vi.fn()} />);

    fireEvent.click(screen.getByTestId("modifier-value-ov-l"));
    fireEvent.click(screen.getByTestId("modifier-confirm"));

    expect(confirmedOptions(onConfirm)).toEqual([expect.objectContaining({ optionValueId: "ov-l" })]);
  });
});
