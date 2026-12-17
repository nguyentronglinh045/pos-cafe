import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DiscardChangesDialog } from "./DiscardChangesDialog";

afterEach(() => {
  cleanup();
  document.getElementById("portals")?.remove();
});

function renderDialog() {
  const onStay = vi.fn();
  const onDiscard = vi.fn();
  render(
    <DiscardChangesDialog
      title="Bỏ thay đổi menu?"
      message="Các chỉnh sửa chưa lưu sẽ bị huỷ."
      onStay={onStay}
      onDiscard={onDiscard}
    />,
  );
  return { onStay, onDiscard };
}

describe("DiscardChangesDialog", () => {
  it("shows the given title and message in the portals root", () => {
    renderDialog();
    const root = document.getElementById("portals");
    expect(root).toContainElement(screen.getByRole("heading", { name: "Bỏ thay đổi menu?" }));
    expect(screen.getByText("Các chỉnh sửa chưa lưu sẽ bị huỷ.")).toBeInTheDocument();
  });

  it("calls onStay from the stay button and onDiscard from the discard button", () => {
    const { onStay, onDiscard } = renderDialog();
    fireEvent.click(screen.getByRole("button", { name: "Ở lại" }));
    expect(onStay).toHaveBeenCalledTimes(1);
    expect(onDiscard).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Bỏ thay đổi" }));
    expect(onDiscard).toHaveBeenCalledTimes(1);
    expect(onStay).toHaveBeenCalledTimes(1);
  });

  it("treats a click inside the dialog as inside and a click on the overlay as stay", () => {
    const { onStay, onDiscard } = renderDialog();
    fireEvent.click(screen.getByText("Các chỉnh sửa chưa lưu sẽ bị huỷ."));
    expect(onStay).not.toHaveBeenCalled();
    const overlay = document.getElementById("portals")?.firstElementChild;
    expect(overlay).toBeTruthy();
    fireEvent.click(overlay as Element);
    expect(onStay).toHaveBeenCalledTimes(1);
    expect(onDiscard).not.toHaveBeenCalled();
  });
});
