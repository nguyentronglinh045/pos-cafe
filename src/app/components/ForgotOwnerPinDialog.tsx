import { Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from "@mui/material";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { secondsUntil } from "@/core/countdown";
import { newOwnerRequestId } from "@/core/ownerCreateInput";

import type { PinResetInput, PinResetOtpResult, PinResetResult } from "@/ports/ownerRecovery";
type Props = {
  requestOtp: (requestId: string) => Promise<PinResetOtpResult>;
  resetPin: (input: PinResetInput) => Promise<PinResetResult>;
  onClose: () => void;
  onReset: () => void;
};

const sixDigits = /^[0-9]{6}$/;
const messages: Partial<Record<string, string>> = {
  AUTH_REQUIRED: "Phiên ghép thiết bị không còn hợp lệ. Vui lòng ghép lại.",
  OWNER_ROLE_REQUIRED: "Chỉ tài khoản chủ quán mới thực hiện được thao tác này.",
  OWNER_PROTECTED: "Không thể thay đổi chủ quán bằng thao tác này.",
  STORE_SUSPENDED: "Quán đang tạm ngưng nên chưa thực hiện được thao tác này.",
  PIN_REUSE_NOT_ALLOWED: "PIN mới phải khác PIN đang dùng.",
  A_REQUEST_INVALID: "Yêu cầu không hợp lệ. Vui lòng kiểm tra thông tin rồi thử lại.",
  A_REQUEST_ID_STALE: "Thời gian trên thiết bị chưa khớp. Vui lòng thử lại.",
  A_REQUEST_ID_REUSED: "Yêu cầu gửi mã không hợp lệ. Vui lòng thử lại.",
  A_SEND_UNAVAILABLE: "Chưa tiếp nhận được yêu cầu gửi mã. Vui lòng thử lại.",
  A_ATTEMPT_ID_REUSED: "Lượt xác nhận này đã được dùng. Vui lòng thử lại.",
  A_OTP_FORMAT_INVALID: "Mã xác minh phải gồm đúng 6 chữ số từ 0 đến 9.",
  A_OTP_INVALID: "Mã xác minh không đúng. Vui lòng kiểm tra và nhập lại.",
  A_OTP_EXPIRED: "Mã xác minh đã hết hạn. Vui lòng yêu cầu mã mới.",
  A_OTP_UNAVAILABLE: "Không có mã xác minh hợp lệ. Vui lòng yêu cầu mã mới.",
  A_OTP_ATTEMPTS_EXCEEDED: "Mã xác minh đã bị khóa do nhập sai quá nhiều lần. Vui lòng yêu cầu mã mới.",
};
const messageFor = (code: string, fallback: string) => Object.prototype.hasOwnProperty.call(messages, code) ? messages[code] ?? fallback : fallback;
const issueUncertain = "Chưa xác nhận được yêu cầu gửi mã. Vui lòng thử lại.";
const resetUncertain = "Chưa xác nhận được việc đặt lại PIN. Hãy bấm Thử lại để kiểm tra cùng lượt xác nhận.";

export function ForgotOwnerPinDialog({ requestOtp, resetPin, onClose, onReset }: Props) {
  const titleId = useId();
  const formId = useId();
  const [challenge, setChallenge] = useState<{ ref: string; resendAt: number } | null>(null);
  const [clock, setClock] = useState(() => performance.now());
  const [code, setCode] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState<"issue" | "reset" | null>(null);
  const [awaitingRetry, setAwaitingRetry] = useState(false);
  const [succeeded, setSucceeded] = useState(false);
  const issueId = useRef<string | null>(null);
  const attempt = useRef<PinResetInput | null>(null);
  const inFlight = useRef(false);
  const mounted = useRef(false);
  const remainingSeconds = secondsUntil(challenge?.resendAt ?? clock, clock);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      issueId.current = null;
      attempt.current = null;
    };
  }, []);

  const countdownActive = remainingSeconds > 0 && !succeeded;
  useEffect(() => {
    if (!countdownActive) return;
    const tick = () => setClock(performance.now());
    const timer = window.setInterval(tick, 250);
    window.addEventListener("focus", tick);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", tick);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [countdownActive]);

  function clearInputs() {
    setCode("");
    setNewPin("");
    setConfirmPin("");
  }

  async function issue() {
    if (inFlight.current || awaitingRetry || succeeded || (challenge && performance.now() < challenge.resendAt)) return;
    const requestId = issueId.current ?? newOwnerRequestId(Date.now());
    issueId.current = requestId;
    inFlight.current = true;
    setBusy("issue");
    setMessage("");
    setChallenge(null);
    clearInputs();
    try {
      const result = await requestOtp(requestId);
      if (!mounted.current) return;
      if (result.kind === "receipt") {
        const receivedAt = performance.now();
        issueId.current = null;
        attempt.current = null;
        clearInputs();
        setClock(receivedAt);
        setChallenge({ ref: result.challengeRef, resendAt: receivedAt + Math.max(0, result.resendNotBefore - result.serverNow) });
      } else if (result.kind === "error") {
        issueId.current = null;
        setMessage(messageFor(result.code, "Chưa tiếp nhận được yêu cầu gửi mã. Vui lòng thử lại."));
      } else {
        setMessage(issueUncertain);
      }
    } catch {
      if (mounted.current) setMessage(issueUncertain);
    } finally {
      if (mounted.current) {
        inFlight.current = false;
        setBusy(null);
      }
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || succeeded) return;
    if (!challenge) {
      await issue();
      return;
    }

    if (!attempt.current) {
      if (!sixDigits.test(code)) {
        setMessage("Mã xác minh phải gồm đúng 6 chữ số từ 0 đến 9.");
        return;
      }
      if (!sixDigits.test(newPin)) {
        setMessage("PIN mới phải gồm đúng 6 chữ số từ 0 đến 9.");
        return;
      }
      if (confirmPin !== newPin) {
        setMessage("Hai lần nhập PIN mới chưa khớp.");
        return;
      }
      attempt.current = { challengeRef: challenge.ref, attemptId: newOwnerRequestId(Date.now()), code, newPin };
    }

    inFlight.current = true;
    setBusy("reset");
    setMessage("");
    try {
      // A lost response may mean the PIN changed. Keep the exact request for a user-triggered retry.
      const result = await resetPin(attempt.current);
      if (!mounted.current) return;
      if (result.kind === "reset") {
        attempt.current = null;
        clearInputs();
        setAwaitingRetry(false);
        setSucceeded(true);
      } else if (result.kind === "error") {
        attempt.current = null;
        setAwaitingRetry(false);
        setMessage(messageFor(result.code, "Chưa đặt lại được PIN. Vui lòng thử lại."));
      } else {
        setAwaitingRetry(true);
        setMessage(resetUncertain);
      }
    } catch {
      if (!mounted.current) return;
      setAwaitingRetry(true);
      setMessage(resetUncertain);
    } finally {
      if (mounted.current) {
        inFlight.current = false;
        setBusy(null);
      }
    }
  }

  function close() {
    if (inFlight.current) return;
    if (succeeded) onReset();
    else onClose();
  }

  function updateDigits(value: string, setter: (digits: string) => void) {
    setter(value.replace(/[^0-9]/g, "").slice(0, 6));
    setMessage("");
  }

  const inputsLocked = busy !== null || awaitingRetry;
  const resendLabel = busy === "issue" ? "Đang gửi mã..." : remainingSeconds > 0
    ? `Gửi lại sau ${remainingSeconds} giây` : "Gửi lại mã";
  const primaryLabel = busy === "issue" ? "Đang gửi mã..." : busy === "reset" ? "Đang đặt lại PIN..."
    : awaitingRetry ? "Thử lại" : challenge ? "Đặt lại PIN" : "Gửi mã xác minh";

  return (
    <Dialog open onClose={close} fullWidth maxWidth="xs" aria-labelledby={titleId} scroll="paper"
      PaperProps={{ sx: { m: 1.5, width: "calc(100% - 24px)", maxHeight: "calc(100dvh - 24px)" } }}
      data-testid="forgot-owner-pin-dialog">
      <DialogTitle id={titleId}>Quên mã PIN</DialogTitle>
      <DialogContent dividers>
        <form id={formId} className="grid gap-3" noValidate onSubmit={submit}>
          {succeeded ? <p role="status" className="m-0">Đã đặt PIN mới. Vui lòng đăng nhập lại.</p> : <>
            {challenge ? <>
              <p className="m-0 text-sm">Nhập mã đã gửi tới email đăng ký của chủ quán và đặt PIN mới.</p>
              <TextField autoFocus fullWidth size="small" label="Mã xác minh" value={code} disabled={inputsLocked}
                autoComplete="one-time-code" inputProps={{ inputMode: "numeric", maxLength: 6, "data-testid": "forgot-owner-pin-otp" }}
                onChange={event => updateDigits(event.target.value, setCode)} />
              <TextField fullWidth size="small" label="PIN mới" value={newPin} disabled={inputsLocked}
                type="password" autoComplete="new-password" inputProps={{ inputMode: "numeric", maxLength: 6 }}
                onChange={event => updateDigits(event.target.value, setNewPin)} />
              <TextField fullWidth size="small" label="Nhập lại PIN mới" value={confirmPin} disabled={inputsLocked}
                type="password" autoComplete="new-password" inputProps={{ inputMode: "numeric", maxLength: 6 }}
                onChange={event => updateDigits(event.target.value, setConfirmPin)} />
              <div>
                <Button type="button" onClick={() => void issue()} disabled={inputsLocked || remainingSeconds > 0}>
                  {resendLabel}
                </Button>
              </div>
            </> : <p className="m-0 text-sm">Mã xác minh sẽ được gửi tới email đăng ký của chủ quán.</p>}
            {message && <p role="alert" className="m-0 text-sm text-pos-danger">{message}</p>}
          </>}
        </form>
      </DialogContent>
      <DialogActions className="flex-wrap">
        {succeeded
          ? <Button autoFocus variant="contained" onClick={close}>Về màn nhập PIN</Button>
          : <>
            <Button onClick={close} disabled={busy !== null}>Đóng</Button>
            <Button variant="contained" type="submit" form={formId} disabled={busy !== null}
              data-testid={challenge ? "forgot-owner-pin-submit" : "forgot-owner-pin-send"}>
              {primaryLabel}
            </Button>
          </>}
      </DialogActions>
    </Dialog>
  );
}
