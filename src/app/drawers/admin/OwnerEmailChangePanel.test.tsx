import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createEmailChangePort } from "@/adapters/supabase/ownershipTransferPort";
import { employeeCredential } from "@/adapters/supabase/employeeCredential";
import { afterEach, expect, it, vi } from "vitest";
import type { IOwnerEmailChangePort } from "@/ports/ownerEmailChange";
import { OwnerEmailChangePanel } from "./OwnerEmailChangePanel";

afterEach(() => { cleanup(); localStorage.clear(); vi.useRealTimers(); });
const receipt = { challengeRef: crypto.randomUUID(), serverNow: 1, resendNotBefore: 100 };
const proofRef = crypto.randomUUID();
function fixture() {
  const port = {
    readReceipt: vi.fn<IOwnerEmailChangePort["readReceipt"]>().mockResolvedValue({kind:"ok",data:{state:"unavailable"}}),
    requestCurrent: vi.fn<IOwnerEmailChangePort["requestCurrent"]>().mockResolvedValue({kind:"ok",data:receipt}),
    verifyCurrent: vi.fn<IOwnerEmailChangePort["verifyCurrent"]>().mockResolvedValue({kind:"ok",data:{proofRef}}),
    requestNew: vi.fn<IOwnerEmailChangePort["requestNew"]>().mockResolvedValue({kind:"ok",data:receipt}),
    confirm: vi.fn<IOwnerEmailChangePort["confirm"]>().mockResolvedValue({kind:"ok",data:{changed:true}}),
  };
  render(<OwnerEmailChangePanel receiptScope="shop:owner" port={port} onSessionExpired={vi.fn()} />);
  return port;
}

it("lets the owner restart on the same screen if session refresh stalls and ignores the late response", async () => {
  vi.useFakeTimers();
  const session = { data: { session: { access_token: "fixture-session" } }, error: null };
  let release!: (value: typeof session) => void;
  const client = { auth: { getSession: () => new Promise(resolve => { release = resolve; }) } } as unknown as SupabaseClient;
  const fetchImpl = vi.fn<typeof fetch>();
  employeeCredential(client).token = "fixture-employee";
  const port = createEmailChangePort({ client, fetchImpl, url: "https://fixture.invalid", publicKey: "fixture" });
  const onExpired = vi.fn();
  render(<OwnerEmailChangePanel receiptScope="shop:owner" port={port} onSessionExpired={onExpired} />);
  fireEvent.change(screen.getByLabelText("Email hiện tại"), { target: { value: "owner@example.test" } });
  fireEvent.click(screen.getByTestId("email-change-submit"));
  expect(screen.getByTestId("email-change-submit")).toBeDisabled();
  await act(() => vi.advanceTimersByTimeAsync(18_000));
  expect(screen.getByRole("button", { name: "Thử lại cùng yêu cầu" })).toBeEnabled();
  fireEvent.click(screen.getByRole("button", { name: "Xác minh lại từ đầu" }));
  await act(async () => { release(session); });
  expect(screen.getByLabelText("Email hiện tại")).toBeEnabled();
  expect(screen.getByLabelText("Email hiện tại")).toHaveValue("");
  expect(fetchImpl).not.toHaveBeenCalled();
  expect(onExpired).not.toHaveBeenCalled();
});
async function submit(step: string, value: string) {
  fireEvent.change(await screen.findByTestId("email-change-" + step), {target:{value}});
  fireEvent.click(screen.getByTestId("email-change-submit"));
}
async function requestBoth() {
  await submit("currentEmail","owner@example.test");
  await submit("currentCode","012345");
  await submit("newEmail","new@example.test");
}
it("retries the same confirmation after a transient fence, allows restarting and keeps the POS session", async () => {
  const port = fixture();
  port.confirm.mockResolvedValueOnce({kind:"uncertain"});
  await requestBoth();
  await submit("newCode","456789");
  expect(await screen.findByRole("button",{name:"Xác minh lại từ đầu"})).toBeEnabled();
  fireEvent.click(await screen.findByRole("button",{name:"Thử lại cùng yêu cầu"}));
  expect(await screen.findByRole("status")).toHaveTextContent("Đã đổi email");
  expect(port.confirm.mock.calls[1]).toEqual(port.confirm.mock.calls[0]);
});
it("opens resend when time passes and accepts a different destination under the same proof", async () => {
  const port = fixture();
  port.confirm.mockResolvedValueOnce({kind:"error",code:"A_OTP_EXPIRED"});
  await requestBoth();
  await submit("newCode","012345");
  expect(await screen.findByText(/Mã xác minh đã hết hạn/)).toBeVisible();
  expect(screen.getByTestId("email-change-newCode")).toBeDisabled();
  expect(await screen.findByRole("button",{name:"Gửi lại mã"})).toBeEnabled();
  fireEvent.click(screen.getByRole("button",{name:"Nhập lại email mới"}));
  await submit("newEmail","corrected@example.test");
  await submit("newCode","654321");
  expect(await screen.findByRole("status")).toHaveTextContent("Đã đổi email");
  expect(port.requestNew.mock.calls.map(([input])=>input.proofRef)).toEqual([proofRef,proofRef]);
});

it("warns before confirming if the receipt cannot be saved and allows an explicit continuation", async () => {
  const port = fixture();
  const save = vi.spyOn(Storage.prototype,"setItem").mockImplementation(() => { throw new Error("storage denied"); });
  try {
    await requestBoth();
    await submit("newCode","456789");
    expect(await screen.findByText(/Thiết bị chưa lưu được biên nhận/)).toBeVisible();
    expect(port.confirm).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button",{name:"Tiếp tục xác nhận"}));
    expect(await screen.findByRole("status")).toHaveTextContent("Đã đổi email");
    expect(port.confirm).toHaveBeenCalledTimes(1);
  } finally { save.mockRestore(); }
});
