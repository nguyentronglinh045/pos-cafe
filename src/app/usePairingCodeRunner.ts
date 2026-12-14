import { useCallback } from "react";
import toast from "react-hot-toast";
import { isEmbeddedBrowser, PAIRING_REDEEMING_MESSAGE } from "@/core/pairingErrors";
import { usePairStoreByCodeMutation } from "@/features/session";
import { useAppStore } from "./useAppStore";
import { toToastError } from "./appErrors";
import { requireCompatibilityUpdate } from "./compatibilityGate";
import { finishPairingAttempt, usePairingAttemptStore, type PairingAttempt } from "./pairingAttempt";

/**
 * What every successful pairing on this tab does: same toast and next screen as the key flow. With QR
 * pairing on, an embedded browser also gets the hint on the PIN screen.
 */
export function completePairing(qrPairing: boolean) {
  if (qrPairing && typeof navigator !== "undefined" && isEmbeddedBrowser(navigator.userAgent)) {
    usePairingAttemptStore.setState({ embeddedHint: true });
  }
  toast.success("Đã ghép thiết bị");
  useAppStore.getState().setScreen("passcode");
}

/**
 * Exchanges a pairing token inside an attempt that the caller started (link or image). Results of an
 * abandoned attempt are ignored: no toast, no screen change, no query refresh.
 */
export function usePairingCodeRunner() {
  const mutation = usePairStoreByCodeMutation();
  const { mutate } = mutation;
  return useCallback((token: string, attempt: PairingAttempt) => {
    usePairingAttemptStore.setState({ status: { kind: "progress", message: PAIRING_REDEEMING_MESSAGE } });
    mutate({ token, isAbandoned: () => attempt.abandoned }, {
      onSuccess: () => {
        if (!finishPairingAttempt(attempt)) return;
        completePairing(true);
      },
      onError: error => {
        if (attempt.abandoned) return;
        if (requireCompatibilityUpdate(error)) {
          finishPairingAttempt(attempt);
          return;
        }
        finishPairingAttempt(attempt, { kind: "error", message: toToastError(error) });
      },
    });
  }, [mutate]);
}
