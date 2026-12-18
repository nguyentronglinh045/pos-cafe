import { Alert, Button, Stack, Typography } from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import type { IOwnerEmailChangePort, OwnerEmailReceipt } from "@/ports/ownerEmailChange";
import { compareCodeUnits } from "@/core/sortText";

type ReceiptReader = Pick<IOwnerEmailChangePort, "readReceipt">;

const prefix = (scope: string) => `pos.owner-email-receipt.v1:${scope}:`;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Scope names isolate the POS profiles on a shared browser without persisting employee or store IDs.
export function useReceiptNamespace(scope: string) {
  const [resolved, setResolved] = useState<{ scope: string; name: string }>();
  useEffect(() => {
    let active = true;
    async function derive() {
      try {
        const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("owner-email-receipts:" + scope));
        const name = Array.from(new Uint8Array(hash), value => value.toString(16).padStart(2, "0")).join("");
        if (active) setResolved({ scope, name });
      } catch { /* Confirmation offers the same fallback as unavailable local storage. */ }
    }
    void derive();
    return () => { active = false; };
  }, [scope]);
  return resolved?.scope === scope ? resolved.name : undefined;
}

// The short label is only for matching overlapping flows. It cannot authorize a lookup.
export const receiptLabel = (ref: string) => "Lượt " + ref.slice(0, 8).toUpperCase();

export function rememberEmailReceipt(scope: string, ref: string) {
  try {
    localStorage.setItem(prefix(scope) + ref, "1");
    return true;
  } catch {
    return false;
  }
}

function listReceipts(scope: string) {
  try {
    const start = prefix(scope);
    return Object.keys(localStorage).filter(key => key.startsWith(start)).map(key => key.slice(start.length))
      .filter(ref => uuid.test(ref)).sort(compareCodeUnits);
  } catch {
    return [];
  }
}

function Receipt({ receiptRef, port, dismiss }: {
  receiptRef: string; port: ReceiptReader; dismiss: () => void;
}) {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<OwnerEmailReceipt>();
  const refresh = useCallback(() => { setResult(undefined); setVersion(n => n + 1); }, []);
  useEffect(() => {
    let active = true;
    let timer: number | undefined;
    async function read() {
      try {
        const reply = await port.readReceipt(receiptRef);
        if (!active || reply.kind !== "ok") return;
        setResult(reply.data);
        if (reply.data.state !== "unavailable") timer = window.setTimeout(refresh, reply.data.refreshAfterMs);
      } catch {
        // Losing the response leaves this lookup unresolved. Only a read may be retried.
      }
    }
    void read();
    const onVisible = () => { if (document.visibilityState === "visible") refresh(); };
    window.addEventListener("online", refresh);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      active = false;
      window.clearTimeout(timer);
      window.removeEventListener("online", refresh);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [receiptRef, port, refresh, version]);
  const final = result && result.state !== "pending";
  const date = result?.state === "changed" ? new Date(result.changedAt).toLocaleString("vi-VN", {
    day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit",
  }) : "";
  return <Alert data-testid="email-change-receipt" severity={result?.state === "changed" ? "success" : "info"}>
    <Typography component="div" variant="caption">{receiptLabel(receiptRef)}</Typography>
    {result?.state === "changed" ? `Đã đổi email thành công cho ${result.shopCount} quán lúc ${date}.`
      : result?.state === "unchanged" ? "Lần này chưa đổi email cho quán nào."
      : result?.state === "unavailable" ? "Không còn biên nhận để tra cứu."
      : "Chưa xác định được kết quả."}
    <Button size="small" onClick={final ? dismiss : refresh}>{final ? "Đã xem" : "Kiểm tra lại"}</Button>
  </Alert>;
}

export function OwnerEmailReceipts({ scope, port }: { scope: string; port: ReceiptReader }) {
  const [removeFailed, setRemoveFailed] = useState(false);
  const [refs, setRefs] = useState(() => listReceipts(scope));
  useEffect(() => {
    const sync = () => setRefs(listReceipts(scope));
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [scope]);
  if (!refs.length) return <Typography variant="body2">Chưa có biên nhận trên thiết bị này.</Typography>;
  return <Stack spacing={1} aria-label="Kết quả các lần đổi email">
    {removeFailed && <Alert severity="warning">Thiết bị chưa xóa được biên nhận. Bạn có thể thử lại.</Alert>}
    {refs.map(ref => <Receipt key={ref} receiptRef={ref} port={port} dismiss={() => {
      try { localStorage.removeItem(prefix(scope) + ref); } catch { setRemoveFailed(true); return; }
      setRemoveFailed(false);
      setRefs(previous => previous.filter(item => item !== ref));
    }} />)}
  </Stack>;
}
