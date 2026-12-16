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

/** Mã mà panel Cài đặt nhận khi tạo mã: mã `PAIRING_*` của bước tạo mã và các mã đã có (design mục Mã lỗi mới). */
export type PairingIssueErrorCode =
  | "PAIRING_STORE_SUSPENDED"
  | "PAIRING_ROTATION_PENDING"
  | "PAIRING_UNAVAILABLE"
  | "FORBIDDEN"
  | "AUTH_REQUIRED"
  | "EMPLOYEE_SESSION_REQUIRED"
  | "PIN_CHANGE_REQUIRED"
  | "EMPLOYEE_ROLE_UNAVAILABLE"
  | "INITIAL_SEED_NOT_READY";

/** Câu thông báo theo ngữ cảnh Cài đặt. */
export const pairingIssueMessages: Record<PairingIssueErrorCode, string> = {
  PAIRING_STORE_SUSPENDED: pairingErrorMessages.PAIRING_STORE_SUSPENDED,
  PAIRING_ROTATION_PENDING: pairingErrorMessages.PAIRING_ROTATION_PENDING,
  PAIRING_UNAVAILABLE: PAIRING_ISSUE_UNAVAILABLE_MESSAGE,
  FORBIDDEN: "Bạn không có quyền thực hiện thao tác này.",
  AUTH_REQUIRED: "Phiên ghép thiết bị không còn hợp lệ. Vui lòng ghép lại.",
  EMPLOYEE_SESSION_REQUIRED: "Phiên nhân viên không còn hợp lệ. Vui lòng đăng nhập lại.",
  PIN_CHANGE_REQUIRED: "Bạn cần đổi PIN trước khi sử dụng quán.",
  EMPLOYEE_ROLE_UNAVAILABLE: "Vai trò này chưa được hỗ trợ trên ứng dụng.",
  INITIAL_SEED_NOT_READY: "Quán đang chuẩn bị dữ liệu mẫu.",
};

export const isPairingIssueErrorCode = (value: unknown): value is PairingIssueErrorCode =>
  typeof value === "string" && Object.prototype.hasOwnProperty.call(pairingIssueMessages, value);

export const pairingIssueError = (code: PairingIssueErrorCode, cause?: unknown): AppError =>
  new AppError(code, pairingIssueMessages[code], cause);

/** Trạng thái `pairing-status` khi đang đổi mã (UC-QRP-03 bước 3). */
export const PAIRING_REDEEMING_MESSAGE = "Đang ghép máy bằng mã QR…";
/** `pairing-status` while an imported image is read (UC-QRP-04 step 2). */
export const PAIRING_READING_IMAGE_MESSAGE = "Đang đọc mã…";
/** Dòng 6 của bảng điều phối: tab đang ở màn tạo quán. */
export const PAIRING_CREATE_STORE_TAB_MESSAGE =
  "Tab này đang ở màn tạo quán nên chưa dùng được mã QR. Hãy rời màn tạo quán rồi quét lại mã, hoặc mở mã trong tab mới.";
/** Gợi ý sau khi ghép trong trình duyệt nhúng (QRP-R10). */
export const PAIRING_EMBEDDED_BROWSER_HINT =
  "Bạn đang mở trong ứng dụng khác. Nếu lần sau mở POS Cafe bằng Chrome hoặc Safari, máy sẽ phải ghép lại.";
const embeddedBrowserPattern = /Zalo|FBAN|FBAV|FB_IAB|Messenger|Instagram/i;
export const isEmbeddedBrowser = (userAgent: string): boolean => embeddedBrowserPattern.test(userAgent);
