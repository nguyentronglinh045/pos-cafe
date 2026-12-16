/**
 * Origin chính ghi vào mã QR (`VITE_PUBLIC_APP_ORIGIN`). Chưa đặt hoặc sai dạng thì panel dùng origin đang mở.
 * Chỉ nhận đúng một origin http hoặc https, không đường dẫn.
 */
export const qrPairingPublicOrigin = (value: unknown = import.meta.env.VITE_PUBLIC_APP_ORIGIN): string | undefined => {
  if (typeof value !== "string" || !value) return undefined;
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") && url.origin === value ? value : undefined;
  } catch {
    return undefined;
  }
};

/** Origin written in the pairing QR: the configured public origin, else the origin in use. */
export const qrPairingLinkOrigin = (): string => qrPairingPublicOrigin() ?? window.location.origin;
