import { create } from "zustand";
import type { IAuthRepo } from "@/ports";
import { readPairingFragment, type PairingFragment } from "@/core/pairingLink";

/**
 * In-memory state of QR device pairing on this tab (add-qr-device-pairing, design section Client):
 * the link read from the address bar, the single pairing attempt shared by key, link and image, the
 * `pairing-status` line, and the reload overlay of an abandoned attempt. Nothing here is persisted
 * except the target screen written right before reloading.
 */
export const PAIRING_TARGET_KEY = "pos-cafe:pairing-target";
export type PairingTarget = "landing" | "createStore";
export type PairingAttemptKind = "key" | "link" | "image";
export type PairingAttempt = { readonly id: number; readonly kind: PairingAttemptKind; abandoned: boolean };
export type PairingStatus = { kind: "progress" | "error"; message: string };

type PairingAttemptState = {
  pendingLink: PairingFragment | null;
  pendingTarget: PairingTarget | null;
  attempt: PairingAttempt | null;
  status: PairingStatus | null;
  reloading: boolean;
  embeddedHint: boolean;
  reload: () => void;
};

const initialState = (): PairingAttemptState => ({
  pendingLink: null,
  pendingTarget: null,
  attempt: null,
  status: null,
  reloading: false,
  embeddedHint: false,
  reload: () => window.location.reload(),
});

export const usePairingAttemptStore = create<PairingAttemptState>(initialState);

/** Tests only: back to a fresh page. */
export const resetPairingAttemptStore = () => usePairingAttemptStore.setState(initialState(), true);

let nextAttemptId = 1;

export function startPairingAttempt(auth: IAuthRepo, kind: PairingAttemptKind, status: PairingStatus | null = null): PairingAttempt {
  const attempt: PairingAttempt = { id: nextAttemptId++, kind, abandoned: false };
  auth.beginPairingAttempt();
  usePairingAttemptStore.setState({ attempt, status });
  return attempt;
}

/** Ends `attempt` if it is still the current one. Returns false for an abandoned attempt. */
export function finishPairingAttempt(attempt: PairingAttempt, status: PairingStatus | null = null): boolean {
  if (attempt.abandoned) return false;
  if (usePairingAttemptStore.getState().attempt === attempt) usePairingAttemptStore.setState({ attempt: null, status });
  return true;
}

/**
 * "Quay lại" or "Tạo quán mới" while an attempt has no result yet: drop the session this page wrote,
 * remember where to land, cover the page and reload. Returns false when no attempt runs.
 */
export function abandonPairingAttempt(auth: IAuthRepo, target: PairingTarget): boolean {
  const { attempt, reload } = usePairingAttemptStore.getState();
  if (!attempt) return false;
  auth.abandonPairingAttempt();
  attempt.abandoned = true;
  try {
    sessionStorage.setItem(PAIRING_TARGET_KEY, target);
  } catch {
    // Reload anyway; the new page then follows the existing navigation.
  }
  usePairingAttemptStore.setState({ attempt: null, status: null, reloading: true });
  reload();
  return true;
}

export function takePendingLink(): PairingFragment | null {
  const link = usePairingAttemptStore.getState().pendingLink;
  if (link) usePairingAttemptStore.setState({ pendingLink: null });
  return link;
}

/**
 * Reads the address bar. Any fragment that mentions `pair-token` is removed at once, even a malformed
 * one or with the feature off; the result is kept only when the feature is on.
 */
export function capturePairingLink(location: Location, history: History, enabled: boolean): PairingFragment | null {
  const fragment = readPairingFragment(location.hash);
  if (!fragment) return null;
  history.replaceState(null, "", location.pathname + location.search);
  return enabled ? fragment : null;
}

/** `pairingLinkInbox`: reads the fragment once before the first render, then on every `hashchange`. */
export function startPairingLinkInbox(enabled: boolean, target: Window = window): () => void {
  const receive = () => {
    const link = capturePairingLink(target.location, target.history, enabled);
    if (link) usePairingAttemptStore.setState({ pendingLink: link });
  };
  receive();
  target.addEventListener("hashchange", receive);
  return () => target.removeEventListener("hashchange", receive);
}

/** The target screen of an abandoned attempt, read once on the new page and removed. */
export function consumePairingTarget(storage: Pick<Storage, "getItem" | "removeItem"> | null = safeSessionStorage()): PairingTarget | null {
  if (!storage) return null;
  try {
    const value = storage.getItem(PAIRING_TARGET_KEY);
    storage.removeItem(PAIRING_TARGET_KEY);
    const target = value === "landing" || value === "createStore" ? value : null;
    usePairingAttemptStore.setState({ pendingTarget: target });
    return target;
  } catch {
    return null;
  }
}

function safeSessionStorage(): Storage | null {
  try {
    return typeof sessionStorage === "undefined" ? null : sessionStorage;
  } catch {
    return null;
  }
}
