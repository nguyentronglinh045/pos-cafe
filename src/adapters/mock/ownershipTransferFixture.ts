import type { IOwnershipTransferPort, TransferResult } from "@/ports/ownershipTransfer";

const recipient = { id: "10000000-0000-4000-8000-000000000055", name: "Người nhận thử" };
const receipt = () => ({
  challengeRef: crypto.randomUUID(), serverNow: Date.now(), resendNotBefore: Date.now() + 600_000,
});
const ok = <T,>(data: T): TransferResult<T> => ({ kind: "ok", data });

/** Render fixture for the local UI audit. The live port talks to the staging Edge. */
export const ownershipTransferFixture: IOwnershipTransferPort = {
  checkRecipients: async () => ok({ eligible: true }),
  requestOwnerOtp: async () => ok(receipt()),
  verifyOwnerProof: async ({ code }) => code === "540218" ? ok({ proofRef: crypto.randomUUID() })
    : { kind: "error", code: "A_OTP_INVALID" },
  listRecipients: async () => ok({ recipients: [recipient] }),
  requestRecipientOtp: async () => ok(receipt()),
  transfer: async ({ code }) => code === "871245" ? ok({ transferred: true })
    : { kind: "error", code: "A_OTP_INVALID" },
};
