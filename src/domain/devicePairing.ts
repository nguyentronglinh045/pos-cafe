/** Mã lỗi của luồng ghép điện thoại bằng mã QR (openspec add-qr-device-pairing, design mục Mã lỗi mới). */
export type PairingErrorCode =
  | "PAIRING_CODE_INVALID"
  | "PAIRING_STORE_SUSPENDED"
  | "PAIRING_RATE_LIMITED"
  | "PAIRING_UNAVAILABLE"
  | "PAIRING_ROTATION_PENDING"
  | "PAIRING_IMAGE_TOO_LARGE"
  | "PAIRING_IMAGE_UNREADABLE"
  | "PAIRING_IMAGE_READER_UNAVAILABLE"
  | "PAIRING_IMAGE_NOT_POS"
  | "PAIRING_ALREADY_PAIRED";

/** Mã ghép do server cấp. `expiresAt` và `serverNow` là mili giây epoch theo giờ server. */
export type IssuedPairingCode = {
  token: string;
  expiresAt: number;
  serverNow: number;
};
