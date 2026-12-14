import type { PairingErrorCode } from "@/domain/devicePairing";
import { AppError } from "./appError";

/** Câu thông báo trên màn ghép thiết bị (design mục Mã lỗi mới). */
export const pairingErrorMessages: Record<PairingErrorCode, string> = {
  PAIRING_CODE_INVALID: "Mã QR đã hết hạn hoặc không còn hiệu lực. Nhờ quản lý mở mã mới trong Cài đặt.",
  PAIRING_STORE_SUSPENDED: "Quán đang tạm ngưng nên chưa ghép được máy.",
  PAIRING_RATE_LIMITED: "Thử quá nhiều lần. Vui lòng đợi vài phút rồi quét lại.",
  PAIRING_UNAVAILABLE: "Chưa ghép được máy lúc này. Hãy quét lại mã QR hoặc nhập lại ảnh mã.",
  PAIRING_ROTATION_PENDING: "Lượt đổi Store Key đang được xử lý. Tạm thời chưa tạo được mã QR.",
  PAIRING_IMAGE_TOO_LARGE: "Ảnh lớn hơn 10 MB. Hãy chọn ảnh nhỏ hơn.",
  PAIRING_IMAGE_UNREADABLE: "Không đọc được mã QR trong ảnh. Hãy chọn ảnh rõ hơn và chụp đủ cả mã.",
  PAIRING_IMAGE_READER_UNAVAILABLE: "Chưa tải được bộ đọc ảnh. Hãy kiểm tra mạng rồi tải lại trang để thử lại.",
  PAIRING_IMAGE_NOT_POS: "Ảnh này không chứa mã ghép POS Cafe.",
  PAIRING_ALREADY_PAIRED: "Máy này đã ghép với một quán. Muốn dùng mã QR, hãy bấm “Gỡ ghép thiết bị này” ở màn nhập PIN rồi quét lại.",
};

/** Câu của `PAIRING_UNAVAILABLE` trong panel Cài đặt, nơi người dùng tạo mã chứ không quét mã. */
export const PAIRING_ISSUE_UNAVAILABLE_MESSAGE = "Chưa tạo được mã QR. Vui lòng thử lại.";

export const PAIRING_ERROR_CODES = Object.keys(pairingErrorMessages) as PairingErrorCode[];

export const isPairingErrorCode = (value: unknown): value is PairingErrorCode =>
  typeof value === "string" && Object.prototype.hasOwnProperty.call(pairingErrorMessages, value);

export const pairingError = (code: PairingErrorCode, cause?: unknown): AppError =>
  new AppError(code, pairingErrorMessages[code], cause);
