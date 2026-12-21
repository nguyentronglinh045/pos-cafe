import { useSyncExternalStore } from "react";

/** Touch screens report a coarse primary pointer; mouse and trackpad report a fine one. */
export const COARSE_POINTER_QUERY = "(pointer: coarse)";

function coarsePointerQuery() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia(COARSE_POINTER_QUERY)
    : null;
}

function subscribe(onChange: () => void) {
  const query = coarsePointerQuery();
  query?.addEventListener("change", onChange);
  return () => query?.removeEventListener("change", onChange);
}

const isCoarse = () => coarsePointerQuery()?.matches ?? false;

/** True on a phone or tablet (DEC-QRP-26). Follows the media query when the primary pointer changes. */
export function useCoarsePointer() {
  return useSyncExternalStore(subscribe, isCoarse, () => false);
}
