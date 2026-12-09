import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { MenuItem } from "@/domain";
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
