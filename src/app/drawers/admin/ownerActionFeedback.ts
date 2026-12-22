import { useEffect, useState } from "react";
import { secondsUntil } from "@/core/countdown";
import type { TransferOtpReceipt } from "@/ports/ownershipTransfer";
export type Receipt = { challengeRef: string; resendAt: number };

export const messages = new Map([
  ["NEW_EMAIL_UNAVAILABLE", "Email này không dùng được. Vui lòng chọn email khác."],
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

export const sessionErrors = new Set(["AUTH_REQUIRED", "EMPLOYEE_SESSION_REQUIRED", "PIN_CHANGE_REQUIRED", "OWNER_ROLE_REQUIRED"]);
export const invalidChallenges = new Set(["A_OTP_EXPIRED", "A_OTP_UNAVAILABLE", "A_OTP_ATTEMPTS_EXCEEDED"]);

export function readReceipt(receipt: TransferOtpReceipt): Receipt {
  return {
    challengeRef: receipt.challengeRef,
    resendAt: performance.now() + Math.max(0, receipt.resendNotBefore - receipt.serverNow),
  };
}

export function useResendSeconds(resendAt: number) {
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
  return secondsUntil(resendAt, now);
}
