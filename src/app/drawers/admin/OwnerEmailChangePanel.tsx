import { Alert, Box, Button, Stack, TextField } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { newOwnerRequestId, parseOwnerEmail } from "@/core/ownerCreateInput";
import type { IOwnerEmailChangePort } from "@/ports/ownerEmailChange";
import type { TransferOtpReceipt, TransferResult } from "@/ports/ownershipTransfer";
import { invalidChallenges, messages, readReceipt, sessionErrors, useResendSeconds } from "./ownerActionFeedback";

import { OwnerEmailReceipts, receiptLabel, rememberEmailReceipt, useReceiptNamespace } from "./OwnerEmailReceipts";

type Step = "currentEmail" | "currentCode" | "newEmail" | "newCode" | "done";

export function OwnerEmailChangePanel({ port, onSessionExpired, receiptScope, verified = true }: {
  receiptScope: string; verified?: boolean; port: IOwnerEmailChangePort; onSessionExpired: () => void;
}) {
  const namespace = useReceiptNamespace(receiptScope);
  const [step, setStep] = useState<Step>("currentEmail");
  const [email, setEmail] = useState("");
  const [currentEmail, setCurrentEmail] = useState("");
  const [code, setCode] = useState("");
  const [receipt, setReceipt] = useState<ReturnType<typeof readReceipt>>();
  const [proofRef, setProof] = useState("");
  const [invalidCode, setInvalidCode] = useState(false);
  const [storageWarning, setStorageWarning] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [retry, setRetry] = useState<{ run: () => void }>();
  const mounted = useRef(false);
  const inFlight = useRef(false);
  const resendSeconds = useResendSeconds(receipt?.resendAt ?? 0);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  const current = step === "currentEmail" || step === "currentCode";
  const enteringCode = step === "currentCode" || step === "newCode";
  const normalized = parseOwnerEmail(email);
  function restart() {
    setStorageWarning(false); setEmail(""); setCurrentEmail(""); setCode(""); setReceipt(undefined);
    setInvalidCode(false); setProof(""); setRetry(undefined); setError(""); setStep("currentEmail");
  }
  async function run<T>(invoke: () => Promise<TransferResult<T>>, finish: (data: T) => void) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true); setError("");
    let result: TransferResult<T>;
    try { result = await invoke(); } catch { result = { kind: "uncertain" }; }
    inFlight.current = false;
    if (!mounted.current) return;
    setBusy(false);
    if (result.kind === "uncertain") {
      setRetry({ run: () => void run(invoke, finish) });
      setError("Chưa xác nhận được kết quả. Bạn có thể thử lại cùng yêu cầu.");
      return;
    }
    setRetry(undefined);
    if (result.kind === "ok") { finish(result.data); return; }
    if (sessionErrors.has(result.code)) { onSessionExpired(); return; }
    if (result.code === "OWNER_PROOF_REQUIRED") restart();
    if (result.code === "NEW_EMAIL_UNAVAILABLE" || result.code === "TRANSFER_TARGET_INVALID") {
      setReceipt(undefined); setCode(""); setStep("newEmail");
    }
    if (invalidChallenges.has(result.code)) { setCode(""); setInvalidCode(true); }
    setError(messages.get(result.code) ?? "Không thực hiện được yêu cầu. Vui lòng thử lại.");
  }
  function send() {
    if (!normalized) return;
    if (!current && normalized === currentEmail) {
      setError(messages.get("NEW_EMAIL_UNAVAILABLE")!); return;
    }
    const input = { email: normalized, requestId: newOwnerRequestId(Date.now()) };
    void run<TransferOtpReceipt>(() => current ? port.requestCurrent(input) : port.requestNew({ ...input, proofRef }), data => {
      setStorageWarning(false); setInvalidCode(false); setReceipt(readReceipt(data)); setEmail(normalized); setCode(""); setStep(current ? "currentCode" : "newCode");
    });
  }
  function verify(continueWithoutReceipt = false) {
    if (invalidCode || !receipt || !/^\d{6}$/.test(code)) return;
    const input = { email, challengeRef: receipt.challengeRef, code, attemptId: newOwnerRequestId(Date.now()) };
    if (current) {
      void run(() => port.verifyCurrent(input), data => {
        setCurrentEmail(email); setProof(data.proofRef); setReceipt(undefined); setCode(""); setEmail(""); setStep("newEmail");
      });
    } else {
      if (!continueWithoutReceipt && (!namespace || !rememberEmailReceipt(namespace, receipt.challengeRef))) {
        setStorageWarning(true);
        return;
      }
      setStorageWarning(false);
      void run(() => port.confirm({ ...input, proofRef }), () => { restart(); setStep("done"); });
    }
  }
  const locked = busy || !!retry;
  return <Stack component="section" aria-label="Đổi email chủ quán" spacing={1.5} data-testid="owner-email-change-panel">
    {verified && namespace && step === "currentEmail" && <OwnerEmailReceipts key={namespace} scope={namespace} port={port} />}
    {storageWarning && step === "newCode" && <Alert severity="warning">
      Thiết bị chưa lưu được biên nhận. Nếu đóng POS, bạn có thể mất khả năng tra lần đổi này.
      <Button disabled={busy} onClick={() => verify(true)}>Tiếp tục xác nhận</Button>
    </Alert>}
    {step === "done" ? <Alert data-testid="email-change-done" severity="success" role="status">Đã đổi email. Các mã xác nhận từ nay gửi tới email mới.</Alert> : <>
      <Alert severity="info">Email mới sẽ dùng để khôi phục quyền truy cập cho tất cả quán bạn đứng tên. Nếu yêu cầu hợp lệ, bạn sẽ nhận mã xác minh tại hộp thư tương ứng.</Alert>
      {step === "newCode" && receipt && <small>{receiptLabel(receipt.challengeRef)}</small>}
      {error && <Alert severity="error">{error}</Alert>}
      <Stack component="form" spacing={1} noValidate onSubmit={event => {
        event.preventDefault();
        if (!locked) { if (enteringCode) verify(); else send(); }
      }}>
        <TextField key={step} size="small" type={enteringCode ? "text" : "email"} autoComplete="off"
          label={enteringCode ? (current ? "Mã ở email hiện tại" : "Mã ở email mới") : (current ? "Email hiện tại" : "Email mới")}
          disabled={locked || (enteringCode && invalidCode)} value={enteringCode ? code : email}
          onChange={event => enteringCode ? setCode(event.target.value.replace(/[^0-9]/g, "").slice(0, 6)) : setEmail(event.target.value)}
          inputProps={{ "data-testid": "email-change-" + step, maxLength: enteringCode ? 6 : 254, inputMode: enteringCode ? "numeric" : "email" }} />
        <Box><Button data-testid="email-change-submit" type="submit" variant="contained" disabled={locked || (enteringCode ? invalidCode || code.length !== 6 : !normalized)}>
          {enteringCode ? (current ? "Xác minh email hiện tại" : "Xác nhận đổi email") : (current ? "Gửi mã đến email hiện tại" : "Gửi mã đến email mới")}
        </Button></Box>
      </Stack>
      <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1}>
        {retry && <Button disabled={busy} onClick={retry.run}>Thử lại cùng yêu cầu</Button>}
        {enteringCode && <Button disabled={locked || resendSeconds > 0} onClick={send}>
          {resendSeconds ? `Gửi lại mã sau ${resendSeconds} giây` : "Gửi lại mã"}
        </Button>}
        {enteringCode && <Button disabled={locked} onClick={() => {
          setReceipt(undefined); setInvalidCode(false); setCode(""); setError(""); setStep(current ? "currentEmail" : "newEmail");
        }}>{current ? "Nhập lại email hiện tại" : "Nhập lại email mới"}</Button>}
        {(step !== "currentEmail" || retry) && <Button disabled={busy} onClick={restart}>Xác minh lại từ đầu</Button>}
      </Stack>
    </>}
  </Stack>;
}
