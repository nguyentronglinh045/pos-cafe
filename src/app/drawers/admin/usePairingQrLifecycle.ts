import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { IssuedPairingCode } from "@/domain/devicePairing";
import type { IDevicePairingPort } from "@/ports";
import { isAppError } from "@/core/appError";
import { isPairingIssueErrorCode, pairingIssueMessages, PAIRING_ISSUE_UNAVAILABLE_MESSAGE } from "@/core/pairingErrors";
import { pairingClockOffset } from "@/core/pairingLink";
import { PAIRING_IDLE_LIMIT_MS, pairingRemainingMs } from "@/core/pairingPanelTime";
import { requireCompatibilityUpdate } from "../../compatibilityGate";

/**
 * The five panel states of design section Client: a code on screen, a call pending without a code,
 * waiting for the tab to show again, refresh stopped, and error.
 */
export type PairingQrState =
  | { kind: "showing"; code: IssuedPairingCode; offset: number }
  | { kind: "loading" }
  | { kind: "waitingVisible" }
  | { kind: "stopped" }
  | { kind: "error"; message: string };

export const PAIRING_LOADING_MESSAGE = "Đang tạo mã QR…";
export const PAIRING_STOPPED_MESSAGE = "Mã đã hết hạn và tạm dừng làm mới.";

/** Message for a failed code request, in the Settings context (design section Mã lỗi mới). */
export function pairingIssueMessage(error: unknown): string {
  const code = isAppError(error) ? error.code : undefined;
  return isPairingIssueErrorCode(code) ? pairingIssueMessages[code] : PAIRING_ISSUE_UNAVAILABLE_MESSAGE;
}

const tabVisible = () => typeof document === "undefined" || document.visibilityState === "visible";

/**
 * Code lifecycle of the Settings panel (QRP-R2). The code on screen stays until it expires on the server
 * clock. At most one request runs; closing the panel aborts it and drops its result.
 * `scope` is an element inside the Settings drawer: pointerdown and keydown in that drawer count as interaction.
 */
export function usePairingQrLifecycle(port: IDevicePairingPort, ready: boolean, scope: RefObject<HTMLElement | null>) {
  const [state, setState] = useState<PairingQrState>({ kind: "loading" });
  const stateRef = useRef(state);
  stateRef.current = state;
  const inflight = useRef<AbortController | null>(null);
  const lastInteraction = useRef(Date.now());

  const request = useCallback(() => {
    if (inflight.current) return;
    const controller = new AbortController();
    inflight.current = controller;
    setState({ kind: "loading" });
    port.issueCode({ signal: controller.signal }).then(code => {
      if (controller.signal.aborted) return;
      inflight.current = null;
      setState({ kind: "showing", code, offset: pairingClockOffset(code.serverNow, Date.now()) });
    }, (error: unknown) => {
      if (controller.signal.aborted) return;
      inflight.current = null;
      requireCompatibilityUpdate(error);
      setState({ kind: "error", message: pairingIssueMessage(error) });
    });
  }, [port]);

  /** A code expired, or the tab showed again after it expired while hidden. */
  const refreshOrStop = useCallback(() => {
    if (Date.now() - lastInteraction.current < PAIRING_IDLE_LIMIT_MS) request();
    else setState({ kind: "stopped" });
  }, [request]);

  // First request once the store settings are loaded. Deferred by one microtask and cancelled on cleanup,
  // so the mount, unmount, mount of StrictMode in development sends one request, not two.
  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    queueMicrotask(() => { if (!cancelled) request(); });
    return () => {
      cancelled = true;
      inflight.current?.abort();
      inflight.current = null;
    };
  }, [ready, request]);

  // Expiry of the code on screen.
  useEffect(() => {
    if (state.kind !== "showing") return;
    const delay = Math.max(0, pairingRemainingMs(state.code.expiresAt, state.offset, Date.now()));
    const timer = window.setTimeout(() => {
      if (tabVisible()) refreshOrStop();
      else setState({ kind: "waitingVisible" });
    }, delay);
    return () => window.clearTimeout(timer);
  }, [refreshOrStop, state]);

  // A tab shown again only matters while waiting for it.
  useEffect(() => {
    const onVisibility = () => {
      if (tabVisible() && stateRef.current.kind === "waitingVisible") refreshOrStop();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [refreshOrStop]);

  // Interaction anywhere in the Settings drawer.
  useEffect(() => {
    const target = scope.current?.closest<HTMLElement>("[data-testid=\"settings-drawer\"]") ?? scope.current;
    if (!target) return;
    const touch = () => { lastInteraction.current = Date.now(); };
    target.addEventListener("pointerdown", touch, true);
    target.addEventListener("keydown", touch, true);
    return () => {
      target.removeEventListener("pointerdown", touch, true);
      target.removeEventListener("keydown", touch, true);
    };
  }, [scope]);

  /** "Hiện mã mới" and "Thử lại": the only ways out of the stopped and error states. */
  const requestByButton = useCallback(() => {
    lastInteraction.current = Date.now();
    request();
  }, [request]);

  return { state, requestByButton };
}
