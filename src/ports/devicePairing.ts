import type { IssuedPairingCode } from "@/domain/devicePairing";

/** Ghép điện thoại vào quán bằng mã QR (openspec add-qr-device-pairing). Chỉ có khi bật `VITE_QR_PAIRING`. */
export interface IDevicePairingPort {
  /** Máy đã ghép, nhân viên có `settings.manage`: tạo mã sống 300 giây. Signal bị hủy thì bỏ lời gọi. */
  issueCode(options?: { signal?: AbortSignal }): Promise<IssuedPairingCode>;
  /** Máy chưa ghép: đổi mã lấy phiên quán, trả số quán đã ghép. */
  redeemCode(token: string): Promise<{ storeNo: number }>;
}
