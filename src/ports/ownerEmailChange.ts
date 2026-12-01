import type { TransferOtpReceipt, TransferResult } from "./ownershipTransfer";

type EmailRequest = { email: string; requestId: string };
type Confirmation = { email: string; challengeRef: string; code: string; attemptId: string };

export type OwnerEmailReceipt = { state: "changed"; shopCount: number; changedAt: number; refreshAfterMs: number }
  | { state: "pending" | "unchanged"; refreshAfterMs: number } | { state: "unavailable" };

export interface IOwnerEmailChangePort {
  readReceipt(receiptRef: string): Promise<TransferResult<OwnerEmailReceipt>>;
  requestCurrent(input: EmailRequest): Promise<TransferResult<TransferOtpReceipt>>;
  verifyCurrent(input: Confirmation): Promise<TransferResult<{ proofRef: string }>>;
  requestNew(input: EmailRequest & { proofRef: string }): Promise<TransferResult<TransferOtpReceipt>>;
  confirm(input: Confirmation & { proofRef: string }): Promise<TransferResult<{ changed: true }>>;
}
