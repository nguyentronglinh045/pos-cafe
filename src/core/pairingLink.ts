/**
 * Hàm thuần của link mã ghép (openspec add-qr-device-pairing, design mục Ranh giới và Client).
 * Không import Supabase, React hay thư viện QR.
 */

export const PAIRING_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;
export const PAIRING_FRAGMENT_KEY = "pair-token";
/** Nội dung QR dài hơn mức này bị từ chối trước khi phân tích URL. */
export const PAIRING_LINK_MAX_LENGTH = 2048;
/** Mã sống đúng 300 giây kể từ giờ server cấp. */
export const PAIRING_CODE_LIFETIME_MS = 300_000;
export const PAIRING_FALLBACK_TIME_ZONE = "Asia/Saigon";

export const isPairingToken = (value: unknown): value is string =>
  typeof value === "string" && PAIRING_TOKEN_PATTERN.test(value);

export type PairingFragment = { kind: "token"; token: string } | { kind: "malformed" };

export type ParsedPairingLink = { ok: true; token: string } | { ok: false; code: "PAIRING_IMAGE_NOT_POS" };

/**
 * Bước phân tích URL tách thành đối tượng riêng để test kiểm được chuỗi quá dài
 * bị từ chối trước khi tới bước này (TC-QRP-13 (k)).
 */
export const pairingLinkParser = {
  parseUrl(text: string): URL | null {
    try {
      return new URL(text);
    } catch {
      return null;
    }
  },
};

const normalizeOrigin = (origin: string): string | null => {
  const url = pairingLinkParser.parseUrl(origin);
  return url && (url.protocol === "https:" || url.protocol === "http:") ? url.origin : null;
};

export function buildPairingLink(origin: string, token: string): string {
  const normalized = normalizeOrigin(origin);
  if (!normalized) throw new Error("Invalid pairing origin");
  if (!isPairingToken(token)) throw new Error("Invalid pairing token");
  return `${normalized}/#${PAIRING_FRAGMENT_KEY}=${token}`;
}

/**
 * Đọc fragment (`location.hash`). Trả `null` khi fragment không nhắc tới `pair-token`.
 * Fragment chỉ hợp lệ khi đúng một tham số `pair-token` mang token 43 ký tự base64url;
 * token sai mẫu hoặc có tham số khác thì trả dấu "sai định dạng". Không giải mã `%` hay `+`.
 */
export function readPairingFragment(hash: string): PairingFragment | null {
  const body = hash.startsWith("#") ? hash.slice(1) : hash;
  if (!body) return null;
  const parts = body.split("&");
  const mentions = parts.filter(part => (part.includes("=") ? part.slice(0, part.indexOf("=")) : part) === PAIRING_FRAGMENT_KEY);
  if (mentions.length === 0) return null;
  if (parts.length !== 1) return { kind: "malformed" };
  const value = parts[0].slice(PAIRING_FRAGMENT_KEY.length + 1);
  return parts[0].startsWith(`${PAIRING_FRAGMENT_KEY}=`) && isPairingToken(value) ? { kind: "token", token: value } : { kind: "malformed" };
}

/**
 * Nhận nội dung đọc từ ảnh QR. Chỉ chấp nhận link gồm origin nằm trong `allowedOrigins`,
 * đường dẫn `/`, không query, không thông tin đăng nhập, và fragment đúng một `pair-token`.
 */
export function parsePairingLink(text: string, allowedOrigins: readonly string[]): ParsedPairingLink {
  const rejected: ParsedPairingLink = { ok: false, code: "PAIRING_IMAGE_NOT_POS" };
  if (typeof text !== "string" || text.length > PAIRING_LINK_MAX_LENGTH) return rejected;
  const url = pairingLinkParser.parseUrl(text);
  if (!url || (url.protocol !== "https:" && url.protocol !== "http:")) return rejected;
  const origins = new Set(allowedOrigins.map(origin => (origin ? normalizeOrigin(origin) : null)).filter((origin): origin is string => Boolean(origin)));
  if (!origins.has(url.origin) || url.pathname !== "/" || url.search !== "" || url.username !== "" || url.password !== "") return rejected;
  const fragment = readPairingFragment(url.hash);
  return fragment?.kind === "token" ? { ok: true, token: fragment.token } : rejected;
}

/** Độ lệch giữa giờ server và giờ máy, đo lúc nhận phản hồi: `serverNow − giờ máy lúc nhận`. */
export const pairingClockOffset = (serverNow: number, receivedAt: number): number => serverNow - receivedAt;

// Remaining time, countdown and store-time formatting live in ./pairingPanelTime (one copy only).
