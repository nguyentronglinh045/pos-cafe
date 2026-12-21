import { ArrowLeft, Camera, ImageUp, KeyRound, RotateCcw, Store } from "lucide-react";
import { Button, TextField } from "@mui/material";
import { useRef, useState, type ChangeEvent } from "react";
import { usePairStoreMutation, useStoreSessionQuery } from "@/features/session";
import { usePorts } from "@/features/shared/portsContext";
import { ForgotStoreKeyDialog } from "../components/ForgotStoreKeyDialog";
import { useAppStore } from "../useAppStore";
import { toToastError } from "../appErrors";
import {
  abandonPairingAttempt, finishPairingAttempt, startPairingAttempt, usePairingAttemptStore, type PairingTarget,
} from "../pairingAttempt";
import { completePairing, usePairingCodeRunner } from "../usePairingCodeRunner";
import { browserPairingImageReader, readPairingImage } from "../pairingImageReader";
import { qrPairingPublicOrigin } from "../qrPairingOrigin";
import { PAIRING_READING_IMAGE_MESSAGE } from "@/core/pairingErrors";
import { useCoarsePointer } from "../useCoarsePointer";

const sampleStoreKey = "0001-X8F3QA";
/** Formats the picker offers; the reader checks the file signature, not `file.type` (design, Nhập ảnh). */
export const PAIRING_IMAGE_ACCEPT = "image/png,image/jpeg,image/webp,image/gif,image/bmp";

export function StorePairingScreen() {
  const ports = usePorts();
  const { forgotStoreKey } = ports;
  const storeSessionQuery = useStoreSessionQuery();
  const attempt = usePairingAttemptStore(state => state.attempt);
  const status = usePairingAttemptStore(state => state.status);
  const reloading = usePairingAttemptStore(state => state.reloading);
  const importInput = useRef<HTMLInputElement>(null);
  const captureInput = useRef<HTMLInputElement>(null);
  const touchScreen = useCoarsePointer();
  const setScreen = useAppStore((state) => state.setScreen);
  const rePairingStore = useAppStore((state) => state.rePairingStore);
  const notice = useAppStore((state) => state.sessionNotice);
  const setNotice = useAppStore((state) => state.setSessionNotice);
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  const [forgotOpen, setForgotOpen] = useState(false);
  const pairMutation = usePairStoreMutation();
  const runPairingCode = usePairingCodeRunner();

  const validateKey = (value: string) => {
    const parts = value.split("-");
    if (parts.length < 2) return false;
    const [before, ...rest] = parts;
    const after = rest.join("-");
    return /\d/.test(before) && after.length >= 4;
  };

  const handleSubmit = () => {
    if (loading) return;
    if (!validateKey(key)) {
      setError("Sai định dạng. Ví dụ: 0001-X8F3QA");
      return;
    }
    setError("");
    setNotice(null);
    // The key flow uses the same shared attempt and abandon-by-reload as link and image (design, Bỏ lượt ghép).
    const current = startPairingAttempt(ports.auth, "key");
    const ended = () => finishPairingAttempt(current);
    pairMutation.mutate({ storeKey: key.trim(), isAbandoned: () => current.abandoned }, {
      onSuccess: () => {
        if (!ended()) return;
        completePairing();
      },
      onError: (submitError) => {
        if (!ended()) return;
        setError(toToastError(submitError));
      },
    });
  };

  // One pairing attempt per tab, shared by key, link and image (design section Client).
  const loading = rePairingStore || pairMutation.isPending || attempt !== null || reloading;
  const importReady = !loading && storeSessionQuery.data?.status === "unpaired";

  // UC-QRP-04: one attempt from the file choice to the redeem result; any read failure ends it.
  const importImage = (file: File | undefined) => {
    if (!file || !importReady || usePairingAttemptStore.getState().attempt) return;
    setNotice(null);
    const current = startPairingAttempt(ports.auth, "image", { kind: "progress", message: PAIRING_READING_IMAGE_MESSAGE });
    readPairingImage(file, browserPairingImageReader([qrPairingPublicOrigin(), window.location.origin])).then(
      token => {
        if (current.abandoned) return;
        runPairingCode(token, current);
      },
      readError => {
        finishPairingAttempt(current, { kind: "error", message: toToastError(readError) });
      },
    );
  };

  const chooseImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    importImage(file);
  };

  const leave = (target: PairingTarget) => {
    if (abandonPairingAttempt(ports.auth, target)) return;
    setNotice(null);
    usePairingAttemptStore.setState({ status: null });
    setScreen(target);
  };


  return (
    <main className="box-border grid min-h-[100dvh] w-full place-items-center overflow-y-auto overflow-x-hidden bg-pos-bg p-4" data-testid="store-pairing-screen">
      <div className="w-[min(960px,100%)] overflow-hidden rounded-pos border border-pos-line bg-pos-surface">
        <header className="flex items-center justify-between border-b border-pos-line bg-pos-surface px-5 py-3.5">
          <button className="inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent px-0 py-1 text-sm font-semibold text-pos-primary hover:underline" disabled={rePairingStore} onClick={() => leave("landing")}>
            <ArrowLeft size={16} />
            Quay lại
          </button>
          <div className="flex items-center gap-2.5">
            <div className="grid h-[42px] w-[42px] place-items-center rounded-pos bg-pos-primary font-black text-white">P</div>
            <span className="text-base font-bold text-pos-ink">POS Cafe</span>
          </div>
        </header>

        <div className="grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] max-[700px]:grid-cols-1">
          <div className="grid gap-4 p-[clamp(20px,4vw,40px)]">
            <div className="min-w-0 flex-[1_1_240px] grid gap-1 [&_h1]:m-0 [&_h1]:leading-[1.15] [&_h1]:tracking-normal [&_h2]:m-0 [&_h2]:leading-[1.15] [&_h2]:tracking-normal [&_h3]:m-0 [&_h3]:leading-[1.15] [&_h3]:tracking-normal [&_p]:mb-0 [&_p]:mt-1 [&_p]:text-xs [&_p]:text-pos-muted max-sm:[&_h1]:text-[17px] max-sm:[&_h2]:text-[15px] max-sm:[&_h3]:text-[15px] mb-5 [&_p]:whitespace-normal [&_p]:break-words">
              <h2>Ghép thiết bị với quán</h2>
              <p data-testid="store-pairing-instructions">
                Nhập Store Key do quản lý cung cấp, hoặc quét mã QR trong Cài đặt của máy đã ghép.
              </p>
            </div>

            <div className="grid gap-1">
              {notice && <p className="m-0 text-sm text-pos-warning" role="alert">{notice}</p>}
              <TextField
                label="Store Key"
                placeholder={sampleStoreKey}
                value={key}
                onChange={(e) => { setKey(e.target.value); setError(""); }}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                error={!!error}
                disabled={rePairingStore}
                helperText={error || "Mỗi thiết bị chỉ cần ghép một lần với quán."}
                fullWidth
                size="small"
                autoComplete="off"
                inputProps={{ "data-testid": "store-key-input", autoCapitalize: "characters", spellCheck: false }}
              />
            </div>

            <Button
              variant="contained"
              fullWidth
              data-testid="go-passcode"
              disabled={loading}
              onClick={handleSubmit}
            >
              {loading ? "Đang ghép..." : "Ghép thiết bị"}
            </Button>

            {/* DEC-QRP-26: on a touch screen the camera opens straight away; the photo goes through the same reader. */}
            {touchScreen && <>
              <Button variant="outlined" fullWidth startIcon={<Camera size={16} />} data-testid="pairing-capture-button"
                disabled={!importReady} onClick={() => captureInput.current?.click()}>
                Chụp mã QR
              </Button>
              <input ref={captureInput} type="file" hidden accept={PAIRING_IMAGE_ACCEPT} capture="environment"
                data-testid="pairing-capture-input" disabled={!importReady} onChange={chooseImage} />
            </>}
            <Button variant="outlined" fullWidth startIcon={<ImageUp size={16} />} data-testid="pairing-import-button"
              disabled={!importReady} onClick={() => importInput.current?.click()}>
              Nhập ảnh mã QR
            </Button>
            <input ref={importInput} type="file" hidden accept={PAIRING_IMAGE_ACCEPT} data-testid="pairing-import-input"
              disabled={!importReady} onChange={chooseImage} />
            <p className={`m-0 min-h-5 text-sm ${status?.kind === "error" ? "text-pos-danger" : "text-pos-muted"}`}
              data-testid="pairing-status" role={status?.kind === "error" ? "alert" : "status"} aria-live="polite">
              {status?.message ?? ""}
            </p>

            {forgotStoreKey && <Button className="justify-self-start" disabled={loading} onClick={() => setForgotOpen(true)}
              data-testid="pairing-forgot-key">Quên Store Key?</Button>}

            <button className="min-h-6 cursor-pointer border-0 bg-transparent py-0.5 text-left text-[13px] font-semibold text-pos-primary hover:underline" disabled={rePairingStore} onClick={() => leave("createStore")}>
              Chưa có quán? Tạo quán mới
            </button>
          </div>

          <aside className="grid content-start gap-5 border-l border-pos-line bg-pos-surface2 p-[clamp(20px,4vw,40px)] max-[700px]:border-l-0 max-[700px]:border-t">
            <div className="flex items-start gap-2.5 [&_p]:m-0 [&_p]:text-[13px] [&_p]:leading-[1.5] [&_p]:text-pos-muted">
              <Store size={16} className="shrink-0 text-pos-primary mt-0.5" />
              <p>Một Store Key dùng được cho nhiều thiết bị trong cùng quán.</p>
            </div>
            <div className="flex items-start gap-2.5 [&_p]:m-0 [&_p]:text-[13px] [&_p]:leading-[1.5] [&_p]:text-pos-muted">
              <KeyRound size={16} className="shrink-0 text-pos-primary mt-0.5" />
              <p>Mỗi ngày nhân viên chọn tên và nhập mã PIN để vào ca.</p>
            </div>
            <div className="flex items-start gap-2.5 [&_p]:m-0 [&_p]:text-[13px] [&_p]:leading-[1.5] [&_p]:text-pos-muted">
              <RotateCcw size={16} className="shrink-0 text-pos-primary mt-0.5" />
              <p>Có thể đổi quán bất cứ lúc nào từ màn hình đăng nhập.</p>
            </div>
          </aside>
        </div>
      </div>
      {forgotOpen && forgotStoreKey && <ForgotStoreKeyDialog port={forgotStoreKey} onClose={() => setForgotOpen(false)} />}
    </main>
  );
}
