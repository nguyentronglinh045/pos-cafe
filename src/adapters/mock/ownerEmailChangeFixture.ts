import type { IOwnerEmailChangePort } from "@/ports/ownerEmailChange";
import { ownershipTransferFixture } from "./ownershipTransferFixture";

const completed = new Map<string, number>();

/** Render-only fixture. PostgreSQL contracts cover identity, quota and mail. */
export const ownerEmailChangeFixture: IOwnerEmailChangePort = {
  readReceipt: async ref => {
    const changedAt = completed.get(ref);
    return { kind: "ok", data: changedAt ? { state: "changed", changedAt, shopCount: 2, refreshAfterMs: 86_400_000 }
      : { state: "unavailable" } };
  },
  requestCurrent: ownershipTransferFixture.requestOwnerOtp,
  verifyCurrent: ownershipTransferFixture.verifyOwnerProof,
  requestNew: ownershipTransferFixture.requestOwnerOtp,
  confirm: async ({ code, challengeRef }) => {
    if (code !== "871245") return { kind: "error", code: "A_OTP_INVALID" };
    completed.set(challengeRef, Date.now());
    return { kind: "ok", data: { changed: true } };
  },
};
