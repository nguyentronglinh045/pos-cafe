export type TransferResult<T> =
  | { kind: "ok"; data: T }
  | { kind: "error"; code: string }
  | { kind: "uncertain" };

export type TransferOtpReceipt = {
  challengeRef: string;
  serverNow: number;
  resendNotBefore: number;
};

export type TransferRecipient = { id: string; name: string };
type EmailRequest = { email: string; requestId: string };
type Confirmation = { email: string; challengeRef: string; code: string; attemptId: string };
type RecipientScope = { proofRef: string; employeeId: string };

export interface IOwnershipTransferPort {
  checkRecipients(): Promise<TransferResult<{ eligible: boolean }>>;
  requestOwnerOtp(input: EmailRequest): Promise<TransferResult<TransferOtpReceipt>>;
  verifyOwnerProof(input: Confirmation): Promise<TransferResult<{ proofRef: string }>>;
  listRecipients(proofRef: string): Promise<TransferResult<{ recipients: TransferRecipient[] }>>;
  requestRecipientOtp(input: EmailRequest & RecipientScope): Promise<TransferResult<TransferOtpReceipt>>;
  transfer(input: Confirmation & RecipientScope): Promise<TransferResult<{ transferred: true }>>;
}
