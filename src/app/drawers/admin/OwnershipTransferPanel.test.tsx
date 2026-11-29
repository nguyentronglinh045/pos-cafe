import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { UUID_V7 } from "@/core/ownerCreateInput";
import type { IOwnershipTransferPort } from "@/ports/ownershipTransfer";
import { OwnershipTransferPanel } from "./OwnershipTransferPanel";

const ownerEmail = "owner@example.test";
const recipientEmail = "recipient@example.test";
const employeeId = "b0c8ef66-748e-42c8-b2ae-0a85c699de96";
const proofRef = "bd5b0aa9-b099-4a65-b596-203de97afa68";
const receipt = { challengeRef: "a5a44dc8-2c3c-4d4a-8f68-6d71e823a584", serverNow: 1_000, resendNotBefore: 601_000 };

const field = (suffix: string) => screen.getByTestId(`ownership-transfer-${suffix}`);
const click = (suffix: string) => fireEvent.click(field(suffix));
const fill = (suffix: string, value: string) => fireEvent.change(field(suffix), { target: { value } });

function makePort() {
  return {
    checkRecipients: vi.fn<IOwnershipTransferPort["checkRecipients"]>()
      .mockResolvedValue({ kind: "ok", data: { eligible: true } }),
    requestOwnerOtp: vi.fn<IOwnershipTransferPort["requestOwnerOtp"]>()
      .mockResolvedValue({ kind: "ok", data: receipt }),
    verifyOwnerProof: vi.fn<IOwnershipTransferPort["verifyOwnerProof"]>()
      .mockResolvedValue({ kind: "ok", data: { proofRef } }),
    listRecipients: vi.fn<IOwnershipTransferPort["listRecipients"]>()
      .mockResolvedValue({ kind: "ok", data: { recipients: [{ name: "Nhân viên B", id: employeeId }] } }),
    requestRecipientOtp: vi.fn<IOwnershipTransferPort["requestRecipientOtp"]>()
      .mockResolvedValue({ kind: "ok", data: receipt }),
    transfer: vi.fn<IOwnershipTransferPort["transfer"]>()
      .mockResolvedValue({ kind: "ok", data: { transferred: true } }),
  } satisfies IOwnershipTransferPort;
}

async function start() {
  click("start");
  await screen.findByTestId("ownership-transfer-owner-email");
  expect(field("owner-email")).toHaveValue("");
  fill("owner-email", ownerEmail);
  click("send-owner");
  await screen.findByTestId("ownership-transfer-owner-code");
}

async function verify() {
  fill("owner-code", "012345");
  click("verify-owner");
  await screen.findByTestId("ownership-transfer-recipient");
}

async function requestRecipientCode() {
  fill("recipient", employeeId);
  fill("recipient-email", recipientEmail);
  click("send-recipient");
  await screen.findByTestId("ownership-transfer-recipient-code");
}

afterEach(cleanup);

describe("ownership transfer panel", () => {
  it("stops before email or recipient disclosure when the paired store has no eligible accounts", async () => {
    const port = makePort();
    port.checkRecipients.mockResolvedValueOnce({ kind: "ok", data: { eligible: false } });
    render(<OwnershipTransferPanel port={port} onTransferred={vi.fn()} onSessionExpired={vi.fn()} />);
    click("start");

    expect(await screen.findByText("Quán chưa có tài khoản nào nhận được quyền chủ. Vui lòng tạo tài khoản POS cho người nhận trước.")).toBeVisible();
    expect(screen.queryByTestId("ownership-transfer-owner-email")).not.toBeInTheDocument();
    expect(screen.queryByText("Nhân viên B")).not.toBeInTheDocument();
    expect(port.requestOwnerOtp).not.toHaveBeenCalled();
    expect(port.listRecipients).not.toHaveBeenCalled();
  });

  it("discloses only after proof and retries exact attempts on transport uncertainty", async () => {
    const port = makePort();
    port.requestOwnerOtp.mockRejectedValueOnce(new Error("offline"));
    port.transfer
      .mockResolvedValueOnce({ kind: "uncertain" })
      .mockResolvedValueOnce({ kind: "error", code: "A_OTP_INVALID" });
    const onTransferred = vi.fn();
    const onSessionExpired = vi.fn();
    render(<OwnershipTransferPanel port={port} onTransferred={onTransferred} onSessionExpired={onSessionExpired} />);

    click("start");
    await screen.findByTestId("ownership-transfer-owner-email");
    fill("owner-email", "Owner@EXAMPLE.TEST");
    click("send-owner");
    await screen.findByTestId("ownership-transfer-retry");
    expect(field("owner-email")).toBeDisabled();
    click("retry");
    await screen.findByTestId("ownership-transfer-owner-code");
    expect(port.requestOwnerOtp.mock.calls[0][0]).toMatchObject({ email: ownerEmail, requestId: expect.stringMatching(UUID_V7) });
    expect(port.requestOwnerOtp.mock.calls[1]).toEqual(port.requestOwnerOtp.mock.calls[0]);
    expect(port.listRecipients).not.toHaveBeenCalled();
    expect(screen.queryByText("Nhân viên B")).not.toBeInTheDocument();

    await verify();
    expect(port.listRecipients).toHaveBeenCalledExactlyOnceWith(proofRef);
    expect(screen.getByRole("option", { name: "Nhân viên B" })).toHaveValue(employeeId);
    fill("recipient", employeeId);
    fill("recipient-email", "Owner@EXAMPLE.TEST");
    click("send-recipient");
    expect(await screen.findByText("Email mới phải khác email đang đăng ký.")).toBeVisible();
    expect(port.requestRecipientOtp).not.toHaveBeenCalled();
    await requestRecipientCode();
    expect(port.requestRecipientOtp.mock.calls[0][0]).toMatchObject({ proofRef, employeeId, email: recipientEmail });

    fill("recipient-code", "012934");
    click("confirm");
    await screen.findByTestId("ownership-transfer-retry");
    expect(field("recipient-code")).toBeDisabled();
    click("retry");
    expect(await screen.findByText("Mã xác minh không đúng. Vui lòng kiểm tra và nhập lại.")).toBeVisible();
    expect(port.transfer.mock.calls[1]).toEqual(port.transfer.mock.calls[0]);
    fill("recipient-code", "065432");
    click("confirm");
    expect(await screen.findByRole("status")).toHaveTextContent("Đã chuyển quyền. Vui lòng đăng nhập lại.");
    const first = port.transfer.mock.calls[0][0];
    const last = port.transfer.mock.calls[2][0];
    expect(first.attemptId).toMatch(UUID_V7);
    expect(last.attemptId).toMatch(UUID_V7);
    expect(last.attemptId).not.toBe(first.attemptId);
    expect(last).toMatchObject({ proofRef, employeeId, email: recipientEmail, challengeRef: receipt.challengeRef, code: "065432" });
    expect(onTransferred).toHaveBeenCalledOnce();
    expect(onSessionExpired).not.toHaveBeenCalled();
  });

  it("ends an uncertain transfer without another attempt if the original employee session is revoked", async () => {
    const port = makePort();
    port.transfer
      .mockResolvedValueOnce({ kind: "uncertain" })
      .mockResolvedValueOnce({ kind: "error", code: "EMPLOYEE_SESSION_REQUIRED" });
    const onTransferred = vi.fn();
    const onSessionExpired = vi.fn();
    render(<OwnershipTransferPanel port={port} onTransferred={onTransferred} onSessionExpired={onSessionExpired} />);

    await start();
    await verify();
    await requestRecipientCode();
    fill("recipient-code", "012934");
    click("confirm");
    await screen.findByTestId("ownership-transfer-retry");
    click("retry");
    await waitFor(() => expect(onSessionExpired).toHaveBeenCalledOnce());

    expect(port.transfer.mock.calls[1]).toEqual(port.transfer.mock.calls[0]);
    expect(port.transfer).toHaveBeenCalledTimes(2);
    expect(onTransferred).not.toHaveBeenCalled();
    expect(screen.queryByTestId("ownership-transfer-recipient-code")).not.toBeInTheDocument();
    expect(screen.queryByTestId("ownership-transfer-retry")).not.toBeInTheDocument();
  });

  it("delivers a confirmed receipt after the revoked session unmounts the panel", async () => {
    const port = makePort();
    let complete!: (result: Awaited<ReturnType<IOwnershipTransferPort["transfer"]>>) => void;
    port.transfer.mockImplementationOnce(() => new Promise(resolve => { complete = resolve; }));
    const onTransferred = vi.fn();
    const onSessionExpired = vi.fn();
    const view = render(<OwnershipTransferPanel port={port} onTransferred={onTransferred} onSessionExpired={onSessionExpired} />);
    await start();
    await verify();
    await requestRecipientCode();
    fill("recipient-code", "012934");
    click("confirm");
    expect(port.transfer).toHaveBeenCalledOnce();
    view.unmount();
    complete({ kind: "ok", data: { transferred: true } });
    await waitFor(() => expect(onTransferred).toHaveBeenCalledOnce());
    expect(onSessionExpired).not.toHaveBeenCalled();
  });
});
