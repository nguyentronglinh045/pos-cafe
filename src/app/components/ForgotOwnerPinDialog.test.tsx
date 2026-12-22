import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { UUID_V7 } from "@/core/ownerCreateInput";
import { ForgotOwnerPinDialog } from "./ForgotOwnerPinDialog";
import type { PinResetOtpResult, PinResetResult } from "@/ports/ownerRecovery";

const receipt = {
  kind: "receipt",
  challengeRef: "a0786513-16da-45a5-8ce0-8e70a05fbac9",
  serverNow: 1_000,
  resendNotBefore: 31_000,
} as const;

const button = (name: string) => screen.getByRole("button", { name });
const fill = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label, { exact: true }), { target: { value } });

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("forgot owner PIN dialogue", () => {
  it("does not collect an email and requires both entries of the new PIN to agree", async () => {
    const onReset = vi.fn();
    const resetPin = vi.fn(async (): Promise<PinResetResult> => ({ kind: "reset" }));
    render(<ForgotOwnerPinDialog requestOtp={async () => receipt} resetPin={resetPin} onReset={onReset} onClose={vi.fn()} />);

    expect(screen.queryByLabelText(/email/i)).not.toBeInTheDocument();
    fireEvent.click(button("Gửi mã xác minh"));
    await screen.findByLabelText("Mã xác minh");
    expect(button("Gửi lại sau 30 giây")).toBeDisabled();
    expect(screen.queryByLabelText(/email/i)).not.toBeInTheDocument();

    fill("Mã xác minh", "621703");
    fill("PIN mới", "089212");
    fill("Nhập lại PIN mới", "089213");
    fireEvent.click(button("Đặt lại PIN"));
    expect(screen.getByRole("alert")).toHaveTextContent("Hai lần nhập PIN mới chưa khớp.");
    expect(resetPin).not.toHaveBeenCalled();

    fill("Nhập lại PIN mới", "089212");
    fireEvent.click(button("Đặt lại PIN"));
    expect(await screen.findByRole("status")).toHaveTextContent("Đã đặt PIN mới. Vui lòng đăng nhập lại.");
    expect(screen.queryByLabelText("PIN mới", { exact: true })).not.toBeInTheDocument();
    expect(onReset).not.toHaveBeenCalled();
    fireEvent.click(button("Về màn nhập PIN"));
    expect(onReset).toHaveBeenCalledOnce();
  });

  it("shows exactly the server wait despite clock rounding and stays closed until the deadline", async () => {
    // performance.now() is fractional: for this reading, (now + 30000) - now is slightly more than 30000.
    const receivedAt = 8376.489684079319;
    const deadline = receivedAt + 30_000;
    expect(deadline - receivedAt).toBeGreaterThan(30_000);
    let now = receivedAt;
    vi.spyOn(performance, "now").mockImplementation(() => now);
    const tickAt = (time: number) => { now = time; act(() => { window.dispatchEvent(new Event("focus")); }); };
    render(<ForgotOwnerPinDialog requestOtp={async () => receipt} resetPin={vi.fn()} onReset={vi.fn()} onClose={vi.fn()} />);

    fireEvent.click(button("Gửi mã xác minh"));
    await screen.findByLabelText("Mã xác minh");
    expect(button("Gửi lại sau 30 giây")).toBeDisabled();

    tickAt(deadline - 0.2);
    expect(button("Gửi lại sau 1 giây")).toBeDisabled();
    tickAt(deadline);
    expect(button("Gửi lại mã")).toBeEnabled();
  });

  it("retries unconfirmed send and reset requests with their original IDs", async () => {
    const requestOtp = vi.fn<(requestId: string) => Promise<PinResetOtpResult>>()
      .mockResolvedValueOnce({ kind: "uncertain" }).mockResolvedValueOnce(receipt);
    const resetPin = vi.fn<(request: { challengeRef: string; attemptId: string; code: string; newPin: string }) => Promise<PinResetResult>>()
      .mockResolvedValueOnce({ kind: "uncertain" }).mockResolvedValueOnce({ kind: "reset" });
    render(<ForgotOwnerPinDialog requestOtp={requestOtp} resetPin={resetPin} onReset={vi.fn()} onClose={vi.fn()} />);

    fireEvent.click(button("Gửi mã xác minh"));
    await screen.findByRole("alert");
    fireEvent.click(button("Gửi mã xác minh"));
    await screen.findByLabelText("Mã xác minh");
    expect(requestOtp.mock.calls).toHaveLength(2);
    expect(requestOtp.mock.calls[0][0]).toMatch(UUID_V7);
    expect(requestOtp.mock.calls[1]).toEqual(requestOtp.mock.calls[0]);

    fill("Mã xác minh", "621703");
    fill("PIN mới", "089212");
    fill("Nhập lại PIN mới", "089212");
    fireEvent.click(button("Đặt lại PIN"));
    await screen.findByRole("button", { name: "Thử lại" });
    expect(screen.getByLabelText("PIN mới", { exact: true })).toBeDisabled();
    fireEvent.click(button("Thử lại"));
    await waitFor(() => expect(resetPin).toHaveBeenCalledTimes(2));
    expect(resetPin.mock.calls[0][0]).toMatchObject({
      challengeRef: receipt.challengeRef, code: "621703", newPin: "089212",
    });
    expect(resetPin.mock.calls[0][0].attemptId).toMatch(UUID_V7);
    expect(resetPin.mock.calls[1]).toEqual(resetPin.mock.calls[0]);
    expect(await screen.findByRole("status")).toHaveTextContent("Đã đặt PIN mới.");
  });
});
