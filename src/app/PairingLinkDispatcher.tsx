import { useEffect } from "react";
import toast from "react-hot-toast";
import type { IAuthRepo } from "@/ports";
import { useStoreSessionQuery } from "@/features/session";
import { pairingErrorMessages, PAIRING_CREATE_STORE_TAB_MESSAGE } from "@/core/pairingErrors";
import { useAppStore } from "./useAppStore";
import { startPairingAttempt, takePendingLink, usePairingAttemptStore } from "./pairingAttempt";
import { usePairingCodeRunner } from "./usePairingCodeRunner";

/**
 * QR pairing on this tab: the target screen of an abandoned attempt and the dispatch of a pairing link
 * (design section Client). `App` renders it after `ActiveApp`, so the create-store restore effect has run
 * before either effect here reads the live screen.
 */
export function PairingLinkDispatcher({ auth }: { auth: IAuthRepo }) {
  const screen = useAppStore(state => state.screen);
  const rePairingStore = useAppStore(state => state.rePairingStore);
  const setScreen = useAppStore(state => state.setScreen);
  const storeSessionQuery = useStoreSessionQuery();
  const pendingTarget = usePairingAttemptStore(state => state.pendingTarget);
  const pendingLink = usePairingAttemptStore(state => state.pendingLink);
  const runPairingCode = usePairingCodeRunner();

  // Applies to the first store session result only, and yields once the user has left the landing screen.
  useEffect(() => {
    if (!pendingTarget) return;
    if (useAppStore.getState().screen !== "landing") {
      usePairingAttemptStore.setState({ pendingTarget: null });
      return;
    }
    if (storeSessionQuery.isPending) return;
    usePairingAttemptStore.setState({ pendingTarget: null });
    if (storeSessionQuery.data?.status === "unpaired" && pendingTarget === "createStore") setScreen("createStore");
  }, [pendingTarget, screen, setScreen, storeSessionQuery.data, storeSessionQuery.isPending]);

  // First matching row of the dispatch table, top to bottom.
  useEffect(() => {
    if (!pendingLink) return;
    if (usePairingAttemptStore.getState().reloading) {
      // This page is being replaced after an abandoned attempt.
      takePendingLink();
      return;
    }
    if (useAppStore.getState().rePairingStore) {
      takePendingLink();
      toast.error(pairingErrorMessages.PAIRING_ALREADY_PAIRED);
      return;
    }
    if (storeSessionQuery.isPending) return;
    if (storeSessionQuery.isError) {
      takePendingLink();
      return;
    }
    const bootstrap = storeSessionQuery.data;
    if (bootstrap.status === "paired") {
      takePendingLink();
      if (bootstrap.session.status !== "suspended") toast.error(pairingErrorMessages.PAIRING_ALREADY_PAIRED);
      return;
    }
    if (useAppStore.getState().screen === "createStore") {
      takePendingLink();
      toast.error(PAIRING_CREATE_STORE_TAB_MESSAGE);
      return;
    }
    const link = takePendingLink();
    if (!link) return;
    if (link.kind === "malformed") {
      setScreen("storePairing");
      usePairingAttemptStore.setState({ status: { kind: "error", message: pairingErrorMessages.PAIRING_CODE_INVALID } });
      return;
    }
    if (usePairingAttemptStore.getState().attempt) return;
    setScreen("storePairing");
    runPairingCode(link.token, startPairingAttempt(auth, "link"));
  }, [auth, pendingLink, rePairingStore, runPairingCode, screen, setScreen, storeSessionQuery.data,
    storeSessionQuery.isError, storeSessionQuery.isPending]);

  return null;
}
