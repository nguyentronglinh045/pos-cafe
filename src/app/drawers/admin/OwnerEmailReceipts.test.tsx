import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { IOwnerEmailChangePort } from "@/ports/ownerEmailChange";
import { OwnerEmailReceipts, rememberEmailReceipt } from "./OwnerEmailReceipts";

afterEach(() => { cleanup(); localStorage.clear(); vi.restoreAllMocks(); });

it("keeps each tab's receipt separate and dismisses just its final result", async () => {
  const a = crypto.randomUUID();
  const b = crypto.randomUUID();
  const readReceipt = vi.fn<IOwnerEmailChangePort["readReceipt"]>(async ref => ref === a
    ? { kind: "ok", data: {state:"changed",shopCount:2,changedAt:Date.now(),refreshAfterMs:60_000} }
    : { kind: "ok", data: {state:"pending",refreshAfterMs:60_000} });
  const port = {readReceipt};
  rememberEmailReceipt("scope",a);
  const view = render(<OwnerEmailReceipts scope="scope" port={port} />);
  expect(await screen.findByText(/Đã đổi email thành công cho 2 quán/)).toBeVisible();
  await act(async () => {
    rememberEmailReceipt("scope",b);
    window.dispatchEvent(new StorageEvent("storage"));
  });
  expect(readReceipt).toHaveBeenCalledWith(b);
  const done = screen.getByRole("button",{name:"Đã xem"});
  const remove = vi.spyOn(Storage.prototype,"removeItem").mockImplementationOnce(() => {throw new Error("storage denied");});
  fireEvent.click(done);
  expect(await screen.findByText(/chưa xóa được biên nhận/)).toBeVisible();
  fireEvent.click(done);
  expect(remove).toHaveBeenCalledTimes(2);
  view.unmount();
  render(<OwnerEmailReceipts scope="scope" port={port} />);
  const card = screen.getByTestId("email-change-receipt");
  expect(within(card).getByRole("button",{name:"Kiểm tra lại"})).toBeEnabled();
  expect(screen.queryByRole("button",{name:"Đã xem"})).toBeNull();
});

it("recovers with a read after network access returns", async () => {
  const ref = crypto.randomUUID();
  rememberEmailReceipt("scope",ref);
  const readReceipt = vi.fn<IOwnerEmailChangePort["readReceipt"]>()
    .mockResolvedValueOnce({kind:"uncertain"})
    .mockResolvedValueOnce({kind:"ok",data:{state:"unchanged",refreshAfterMs:5000}});
  const port = {readReceipt};
  const view = render(<OwnerEmailReceipts scope="scope" port={port} />);
  await act(async () => {});
  expect(screen.getByRole("button",{name:"Kiểm tra lại"})).toBeEnabled();
  await act(async () => {window.dispatchEvent(new Event("online"));});
  expect(screen.getByText(/Lần này chưa đổi email/)).toBeVisible();
  view.unmount();
  expect(readReceipt.mock.calls).toEqual([[ref],[ref]]);
});
