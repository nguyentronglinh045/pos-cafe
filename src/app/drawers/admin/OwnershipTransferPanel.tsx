import { Alert, Box, Button, Stack, TextField, Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { newOwnerRequestId, parseOwnerEmail } from "@/core/ownerCreateInput";
import type {
  IOwnershipTransferPort,
  TransferOtpReceipt,
  TransferRecipient,
  TransferResult,
} from "@/ports/ownershipTransfer";

type Step = "start" | "unavailable" | "ownerEmail" | "ownerCode" | "list" | "recipient" | "recipientCode" | "done";
type Receipt = { challengeRef: string; resendAt: number };

const otpPattern = /^[0-9]{6}$/;
const noRecipient = "Quán chưa có tài khoản nào nhận được quyền chủ. Vui lòng tạo tài khoản POS cho người nhận trước.";
const transferred = "Đã chuyển quyền. Vui lòng đăng nhập lại.";

const messages = new Map([
  ["AUTH_REQUIRED", "Phiên ghép thiết bị không còn hợp lệ. Vui lòng ghép lại."],
  ["EMPLOYEE_SESSION_REQUIRED", "Phiên nhân viên không còn hợp lệ. Vui lòng đăng nhập lại."],
  ["PIN_CHANGE_REQUIRED", "Bạn cần đổi PIN trước khi sử dụng quán."],
  ["OWNER_ROLE_REQUIRED", "Chỉ tài khoản chủ quán mới thực hiện được thao tác này."],
  ["STORE_SUSPENDED", "Quán đang tạm ngưng nên chưa thực hiện được thao tác này."],
  ["OWNER_PROOF_REQUIRED", "Vui lòng xác nhận email đã đăng ký trước khi làm tiếp."],
  ["TRANSFER_TARGET_INVALID", "Email mới phải khác email đang đăng ký."],
  ["TRANSFER_EMPLOYEE_INVALID", "Tài khoản này không nhận được quyền chủ. Vui lòng chọn tài khoản khác."],
  ["RECIPIENT_STORE_LIMIT_REACHED", "Email này đã đứng tên đủ 5 quán nên chưa nhận thêm được quán này."],
  ["A_EMAIL_INVALID", "Địa chỉ email không hợp lệ. Vui lòng kiểm tra lại."],
  ["A_REQUEST_ID_STALE", "Thời gian trên thiết bị chưa khớp. Vui lòng thử lại."],
  ["A_OTP_FORMAT_INVALID", "Mã xác minh phải gồm đúng 6 chữ số từ 0 đến 9."],
  ["A_OTP_INVALID", "Mã xác minh không đúng. Vui lòng kiểm tra và nhập lại."],
  ["A_OTP_EXPIRED", "Mã xác minh đã hết hạn. Vui lòng yêu cầu mã mới."],
  ["A_OTP_UNAVAILABLE", "Không thể xác minh mã này. Vui lòng đợi đủ 10 phút từ lần gửi trước rồi yêu cầu mã mới."],
  ["A_OTP_ATTEMPTS_EXCEEDED", "Mã xác minh đã bị hủy sau 5 lần nhập sai. Vui lòng đợi đủ 10 phút từ lúc gửi mã rồi yêu cầu mã mới."],
  ["CREATE_VERIFY_UNAVAILABLE", "Chưa xác nhận được kết quả. Vui lòng thử lại."],
]);

const sessionErrors = new Set(["AUTH_REQUIRED", "EMPLOYEE_SESSION_REQUIRED", "PIN_CHANGE_REQUIRED", "OWNER_ROLE_REQUIRED"]);
const invalidChallenges = new Set(["A_OTP_EXPIRED", "A_OTP_UNAVAILABLE", "A_OTP_ATTEMPTS_EXCEEDED"]);

function readReceipt(receipt: TransferOtpReceipt): Receipt {
  return {
    challengeRef: receipt.challengeRef,
    resendAt: performance.now() + Math.max(0, receipt.resendNotBefore - receipt.serverNow),
  };
}

function useResendSeconds(resendAt: number) {
  const [now, setNow] = useState(() => performance.now());
  useEffect(() => {
    function update() {
      const next = performance.now();
      setNow(next);
      if (next < resendAt) timer = window.setTimeout(update, Math.min(1000, resendAt - next));
    }
    let timer: number | undefined;
    update();
    return () => window.clearTimeout(timer);
  }, [resendAt]);
  return Math.max(0, Math.ceil((resendAt - now) / 1000));
}

export function OwnershipTransferPanel({ port, onTransferred, onSessionExpired }: {
  port: IOwnershipTransferPort;
  onTransferred: () => void;
  onSessionExpired: () => void;
}) {
  const [step, setStep] = useState<Step>("start");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [code, setCode] = useState("");
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [proofRef, setProofRef] = useState("");
  const [recipients, setRecipients] = useState<TransferRecipient[]>([]);
  const [busy, setBusy] = useState(false);
  const [retry, setRetry] = useState<{ run: () => void } | null>(null);
  const [error, setError] = useState("");
  const [challengeInvalid, setChallengeInvalid] = useState(false);
  const mounted = useRef(false);
  const inFlight = useRef(false);
  const resendSeconds = useResendSeconds(receipt?.resendAt ?? 0);
  const locked = busy || retry !== null;

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  function clearFlow() {
    setOwnerEmail("");
    setRecipientEmail("");
    setEmployeeId("");
    setCode("");
    setReceipt(null);
    setProofRef("");
    setRecipients([]);
    setChallengeInvalid(false);
  }

  async function run<T>(
    invoke: () => Promise<TransferResult<T>>,
    finish: (data: T) => void,
    reject?: (errorCode: string) => void,
  ) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError("");
    let result: TransferResult<T>;
    try {
      result = await invoke();
    } catch {
      result = { kind: "uncertain" };
    }
    inFlight.current = false;
    if (!mounted.current) return;
    setBusy(false);

    if (result.kind === "uncertain") {
      setRetry({ run: () => { void run(invoke, finish, reject); } });
      setError("Chưa xác nhận được kết quả. Vui lòng thử lại cùng yêu cầu.");
      return;
    }

    setRetry(null);
    if (result.kind === "ok") {
      finish(result.data);
      return;
    }

    setError(messages.get(result.code) ?? "Không thực hiện được yêu cầu. Vui lòng thử lại.");
    if (sessionErrors.has(result.code)) {
      clearFlow();
      setStep("start");
      onSessionExpired();
    } else if (result.code === "OWNER_PROOF_REQUIRED") {
      clearFlow();
      setStep("start");
    } else {
      reject?.(result.code);
    }
  }

  function checkRecipients() {
    return run(() => port.checkRecipients(), ({ eligible }) => setStep(eligible ? "ownerEmail" : "unavailable"));
  }

  function receiveCode(next: TransferOtpReceipt, nextStep: "ownerCode" | "recipientCode") {
    setReceipt(readReceipt(next));
    setCode("");
    setChallengeInvalid(false);
    setStep(nextStep);
  }

  function sendOwnerCode() {
    const email = parseOwnerEmail(ownerEmail);
    if (!email) return;
    const input = { email, requestId: newOwnerRequestId(Date.now()) };
    return run(() => port.requestOwnerOtp(input), next => {
      setOwnerEmail(email);
      receiveCode(next, "ownerCode");
    });
  }

  function verifyOwner() {
    if (!receipt || !otpPattern.test(code)) return;
    const input = { email: ownerEmail, challengeRef: receipt.challengeRef, code, attemptId: newOwnerRequestId(Date.now()) };
    return run(() => port.verifyOwnerProof(input), next => {
      setProofRef(next.proofRef);
      setCode("");
      setReceipt(null);
      setStep("list");
      void listRecipients(next.proofRef);
    }, handleInvalidCode);
  }

  function listRecipients(confirmedProof: string) {
    return run(() => port.listRecipients(confirmedProof), ({ recipients: next }) => {
      setRecipients(next);
      setStep(next.length ? "recipient" : "unavailable");
      if (!next.length) clearFlow();
    });
  }

  function sendRecipientCode() {
    const email = parseOwnerEmail(recipientEmail);
    if (!email || !employeeId) return;
    if (email === ownerEmail) {
      setError(messages.get("TRANSFER_TARGET_INVALID") ?? "");
      return;
    }
    const input = { proofRef, employeeId, email, requestId: newOwnerRequestId(Date.now()) };
    return run(() => port.requestRecipientOtp(input), next => {
      setRecipientEmail(email);
      receiveCode(next, "recipientCode");
    }, handleRecipientError);
  }

  function finishTransfer() {
    if (!receipt || !otpPattern.test(code)) return;
    const input = {
      proofRef, employeeId, email: recipientEmail, challengeRef: receipt.challengeRef,
      code, attemptId: newOwnerRequestId(Date.now()),
    };
    return run(async () => {
      const result = await port.transfer(input);
      if (result.kind === "ok") onTransferred();
      return result;
    }, () => {
      clearFlow();
      setStep("done");
    }, handleRecipientError);
  }

  function handleInvalidCode(errorCode: string) {
    if (invalidChallenges.has(errorCode)) {
      setCode("");
      setChallengeInvalid(true);
    }
  }

  function editRecipient() {
    setCode("");
    setReceipt(null);
    setChallengeInvalid(false);
    setStep("recipient");
  }

  function handleRecipientError(errorCode: string) {
    handleInvalidCode(errorCode);
    if (errorCode === "TRANSFER_EMPLOYEE_INVALID") {
      setEmployeeId("");
      setRecipients([]);
      editRecipient();
      setStep("list");
    }
    if (errorCode === "RECIPIENT_STORE_LIMIT_REACHED" || errorCode === "TRANSFER_TARGET_INVALID") editRecipient();
  }

  const ownerCodeStep = step === "ownerCode";

  return (
    <Stack component="section" spacing={1.5} data-testid="ownership-transfer-panel" aria-label="Chuyển quyền chủ quán">
      <Alert severity="warning">
        <Typography component="div" variant="body2">
          Email mới phải là email của người nhận. Người nhận phải tự đọc mã xác minh trong email của mình.
          Sau khi chuyển quyền, bạn trở thành nhân viên thu ngân. Phiên đăng nhập của bạn và người nhận sẽ kết thúc.
          Người nhận phải đổi PIN khi đăng nhập lần đầu.
        </Typography>
      </Alert>
      {error && <Alert severity="error">{error}</Alert>}
      {retry && (
        <Box><Button variant="outlined" data-testid="ownership-transfer-retry" disabled={busy} onClick={retry.run}>Thử lại cùng yêu cầu</Button></Box>
      )}

      {(step === "start" || step === "unavailable") && (
        <>
          {step === "unavailable" && <Alert severity="warning">{noRecipient}</Alert>}
          <Box>
            <Button variant="contained" data-testid="ownership-transfer-start" disabled={locked} onClick={checkRecipients}>
              {step === "start" ? "Bắt đầu chuyển quyền" : "Kiểm tra lại tài khoản nhận quyền"}
            </Button>
          </Box>
        </>
      )}

      {step === "ownerEmail" && (
        <Stack component="form" spacing={1} noValidate onSubmit={event => {
          event.preventDefault();
          if (!locked) void sendOwnerCode();
        }}>
          <TextField
            id="ownership-transfer-owner-email"
            label="Email đã đăng ký"
            type="email"
            autoComplete="off"
            size="small"
            value={ownerEmail}
            onChange={event => setOwnerEmail(event.target.value)}
            disabled={locked}
            inputProps={{ "data-testid": "ownership-transfer-owner-email", maxLength: 254 }}
          />
          <Box>
            <Button type="submit" variant="contained" data-testid="ownership-transfer-send-owner" disabled={locked || !parseOwnerEmail(ownerEmail)}>
              Gửi mã đến email đã đăng ký
            </Button>
          </Box>
        </Stack>
      )}

      {step === "list" && (
        <Box>
          <Button variant="contained" data-testid="ownership-transfer-list-recipients" disabled={locked} onClick={() => void listRecipients(proofRef)}>
            Tải danh sách người nhận
          </Button>
        </Box>
      )}

      {step === "recipient" && (
        <Stack component="form" spacing={1} noValidate onSubmit={event => {
          event.preventDefault();
          if (!locked) void sendRecipientCode();
        }}>
          <TextField
            select
            id="ownership-transfer-recipient"
            label="Tài khoản POS của người nhận"
            size="small"
            value={employeeId}
            onChange={event => setEmployeeId(event.target.value)}
            disabled={locked}
            SelectProps={{ native: true }}
            inputProps={{ "data-testid": "ownership-transfer-recipient" }}
          >
            <option value="" disabled />
            {recipients.map(recipient => <option key={recipient.id} value={recipient.id}>{recipient.name}</option>)}
          </TextField>
          <TextField
            id="ownership-transfer-recipient-email"
            label="Email của người nhận"
            type="email"
            autoComplete="off"
            size="small"
            value={recipientEmail}
            onChange={event => setRecipientEmail(event.target.value)}
            disabled={locked}
            inputProps={{ "data-testid": "ownership-transfer-recipient-email", maxLength: 254 }}
          />
          <Box>
            <Button variant="contained" type="submit" data-testid="ownership-transfer-send-recipient" disabled={locked || !employeeId || !parseOwnerEmail(recipientEmail)}>
              Gửi mã đến email người nhận
            </Button>
          </Box>
        </Stack>
      )}

      {(ownerCodeStep || step === "recipientCode") && (
        <Stack component="form" spacing={1} noValidate onSubmit={event => {
          event.preventDefault();
          if (!locked && !challengeInvalid) void (ownerCodeStep ? verifyOwner() : finishTransfer());
        }}>
          <Alert severity="info">
            {ownerCodeStep
              ? "Nếu email đã đăng ký hợp lệ, mã xác minh sẽ được gửi đến hộp thư đó."
              : "Nếu yêu cầu hợp lệ, người nhận sẽ nhận được mã xác minh trong email của mình."}
          </Alert>
          <TextField
            id={ownerCodeStep ? "ownership-transfer-owner-code" : "ownership-transfer-recipient-code"}
            label={ownerCodeStep ? "Mã email đã đăng ký" : "Mã email người nhận"}
            size="small"
            autoComplete="off"
            value={code}
            onChange={event => setCode(event.target.value.replace(/[^0-9]/g, "").slice(0, 6))}
            disabled={locked || challengeInvalid}
            inputProps={{
              "data-testid": ownerCodeStep ? "ownership-transfer-owner-code" : "ownership-transfer-recipient-code",
              inputMode: "numeric",
              maxLength: 6,
            }}
          />
          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
            <Button
              variant="contained"
              type="submit"
              data-testid={ownerCodeStep ? "ownership-transfer-verify-owner" : "ownership-transfer-confirm"}
              disabled={locked || challengeInvalid || !otpPattern.test(code)}
            >
              {ownerCodeStep ? "Xác minh email đã đăng ký" : "Xác nhận chuyển quyền"}
            </Button>
            <Button
              variant="outlined"
              disabled={locked || resendSeconds > 0}
              onClick={() => void (ownerCodeStep ? sendOwnerCode() : sendRecipientCode())}
            >
              {resendSeconds ? `Gửi lại mã sau ${resendSeconds} giây` : "Gửi lại mã"}
            </Button>
            {ownerCodeStep ? (
              <Button disabled={locked} onClick={() => {
                setReceipt(null);
                setCode("");
                setError("");
                setStep("ownerEmail");
              }}>Nhập lại email đã đăng ký</Button>
            ) : (
              <Button disabled={locked} onClick={() => {
                setError("");
                editRecipient();
              }}>Đổi người nhận hoặc email</Button>
            )}
          </Stack>
        </Stack>
      )}

      {step === "done" && <Alert severity="success" role="status">{transferred}</Alert>}
    </Stack>
  );
}
