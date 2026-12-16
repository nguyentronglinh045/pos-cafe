import { Button } from "@mui/material";
import { Copy, Download, QrCode, RefreshCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import type { IDevicePairingPort } from "@/ports";
import { buildPairingLink } from "@/core/pairingLink";
import {
  formatPairingCountdown, formatPairingExpiry, formatPairingExpiryWithDate, pairingImageFileName, pairingRemainingMs,
  resolvePairingTimeZone,
} from "@/core/pairingPanelTime";
import { drawPairingQr, PAIRING_INSTRUCTIONS, renderPairingImage } from "./pairingQrImage";
import { PAIRING_LOADING_MESSAGE, PAIRING_STOPPED_MESSAGE, usePairingQrLifecycle } from "./usePairingQrLifecycle";

// DEC-QRP-19: a general note, still true when no code is shown (stopped, error, loading).
export const PAIRING_WARNING = "Lưu ý: mỗi mã QR dùng được trong 5 phút; ai có mã còn hạn đều ghép được máy vào quán. Không đăng ảnh mã ở nơi công khai.";
export { PAIRING_INSTRUCTIONS };
export const PAIRING_COPIED_MESSAGE = "Đã sao chép ảnh mã QR.";
export const PAIRING_COPY_FAILED_MESSAGE = "Không sao chép được ảnh. Hãy bấm Tải ảnh.";
export const PAIRING_IMAGE_FAILED_MESSAGE = "Chưa tạo được ảnh mã QR. Vui lòng thử lại.";

function PairingQrCanvas({ link }: { link: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (canvas.current) drawPairingQr(canvas.current, link);
  }, [link]);
  return <canvas ref={canvas} data-testid="pairing-qr-image" role="img" aria-label="Mã QR ghép điện thoại"
    className="block [image-rendering:pixelated]" />;
}

/** Re-renders every second boundary of the remaining time, so the countdown reads 5:00, 4:59, … */
function useCountdown(expiresAt: number | null, offset: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (expiresAt === null) return;
    setNow(Date.now());
    let timer = 0;
    const schedule = () => {
      const remaining = pairingRemainingMs(expiresAt, offset, Date.now());
      if (remaining <= 0) return;
      timer = window.setTimeout(() => { setNow(Date.now()); schedule(); }, remaining % 1000 || 1000);
    };
    schedule();
    return () => window.clearTimeout(timer);
  }, [expiresAt, offset]);
  return expiresAt === null ? 0 : pairingRemainingMs(expiresAt, offset, now);
}

/**
 * "Ghép điện thoại bằng QR" in Settings (QRP-R1, QRP-R2). Requests a code only once the store settings are
 * loaded (`timeZone` defined). The token stays in memory while the panel is open and is never stored.
 */
export function PairingQrPanel({ port, timeZone, origin, storeName, storeNo }: {
  port: IDevicePairingPort;
  /** Store name and number for the PNG and its file name (QRP-R3). */
  storeName: string;
  storeNo: number;
  /** Store time zone from the loaded settings; `undefined` while they load. */
  timeZone: string | undefined;
  /** Origin written in the QR: `VITE_PUBLIC_APP_ORIGIN` or the origin in use. */
  origin: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const { state, requestByButton } = usePairingQrLifecycle(port, timeZone !== undefined, root);
  const showing = state.kind === "showing" ? state : null;
  const remaining = useCountdown(showing?.code.expiresAt ?? null, showing?.offset ?? 0);
  const zone = resolvePairingTimeZone(timeZone);
  const link = showing ? buildPairingLink(origin, showing.code.token) : null;
  const image = () => showing && link ? {
    input: { link, storeName, expiryLine: `Hết hạn lúc ${formatPairingExpiryWithDate(showing.code.expiresAt, zone)}` },
    fileName: pairingImageFileName(storeNo, showing.code.expiresAt, zone),
  } : null;

  // Synchronous inside the click, with a promised blob, so Safari accepts the clipboard write.
  const copyImage = () => {
    const current = image();
    if (!current) return;
    const clipboard = typeof navigator === "undefined" ? undefined : navigator.clipboard;
    if (typeof ClipboardItem !== "function" || typeof clipboard?.write !== "function") {
      toast.error(PAIRING_COPY_FAILED_MESSAGE);
      return;
    }
    try {
      clipboard.write([new ClipboardItem({ "image/png": renderPairingImage(current.input) })])
        .then(() => toast.success(PAIRING_COPIED_MESSAGE), () => toast.error(PAIRING_COPY_FAILED_MESSAGE));
    } catch {
      toast.error(PAIRING_COPY_FAILED_MESSAGE);
    }
  };

  const downloadImage = async () => {
    const current = image();
    if (!current) return;
    try {
      const url = URL.createObjectURL(await renderPairingImage(current.input));
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = current.fileName;
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      toast.error(PAIRING_IMAGE_FAILED_MESSAGE);
    }
  };

  const status = state.kind === "loading" ? PAIRING_LOADING_MESSAGE
    : state.kind === "stopped" ? PAIRING_STOPPED_MESSAGE
      : state.kind === "error" ? state.message : "";

  return (
    <div ref={root} className="grid content-start gap-4 rounded-pos border border-pos-line bg-pos-surface p-5 max-[980px]:p-3"
      data-testid="pairing-qr-panel">
      <div className="flex flex-wrap items-start gap-5">
        <div className="grid min-h-[240px] min-w-[240px] place-items-center rounded-pos border border-pos-line bg-white p-2">
          {link ? <PairingQrCanvas link={link} />
            : <QrCode size={64} className="text-pos-line" aria-hidden="true" />}
        </div>
        <div className="grid min-w-[220px] flex-1 content-start gap-2.5 [&_p]:m-0">
          {showing && <div className="grid gap-1">
            <strong className="text-lg" data-testid="pairing-expires-at">Hết hạn lúc {formatPairingExpiry(showing.code.expiresAt, zone)}</strong>
            <span className="text-sm font-semibold text-pos-muted" data-testid="pairing-countdown">Còn {formatPairingCountdown(remaining)}</span>
          </div>}
          {showing && <div className="flex flex-wrap gap-2">
            <Button variant="outlined" startIcon={<Copy size={15} />} data-testid="pairing-copy-image" onClick={copyImage}>
              Sao chép ảnh
            </Button>
            <Button variant="outlined" startIcon={<Download size={15} />} data-testid="pairing-download-image"
              onClick={() => void downloadImage()}>
              Tải ảnh
            </Button>
          </div>}
          <p className="rounded-pos border border-[#fde68a] bg-[#fffbeb] px-3 py-2 text-sm text-[#92400e]" data-testid="pairing-warning">
            {PAIRING_WARNING}
          </p>
          <p className="text-sm text-pos-muted" data-testid="pairing-instructions">{PAIRING_INSTRUCTIONS}</p>
          <p className={`min-h-5 text-sm ${state.kind === "error" ? "text-pos-danger" : "text-pos-muted"}`}
            data-testid="pairing-panel-status" role={state.kind === "error" ? "alert" : "status"} aria-live="polite">
            {status}
          </p>
          {state.kind === "stopped" && <Button className="justify-self-start" variant="contained" startIcon={<RefreshCw size={15} />}
            data-testid="pairing-show-new" onClick={requestByButton}>Hiện mã mới</Button>}
          {state.kind === "error" && <Button className="justify-self-start" variant="outlined" startIcon={<RefreshCw size={15} />}
            data-testid="pairing-retry" onClick={requestByButton}>Thử lại</Button>}
        </div>
      </div>
    </div>
  );
}
