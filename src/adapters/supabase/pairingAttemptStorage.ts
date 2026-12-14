import type { SupabaseClient } from "@supabase/supabase-js";

/** The storage surface supabase-js uses for `auth.storage`. */
export type AuthStorage = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

/**
 * Storage wrapper behind the Supabase browser client (add-qr-device-pairing, design section Client).
 * It records the `session_id` of every session this page writes after `markAttemptStart()`. Abandoning
 * an attempt removes the stored session only when this page wrote it, then makes the storage look
 * empty to this page so later supabase-js steps of the abandoned attempt neither read nor write it.
 */
export type PairingAttemptStorage = AuthStorage & {
  readonly storageKey: string;
  markAttemptStart(): void;
  abandonAttempt(): void;
  isAbandoned(): boolean;
};

/** Same formula as supabase-js 2.108.1 (`SupabaseClient` constructor), so paired devices keep their session. */
export const defaultAuthStorageKey = (supabaseUrl: string): string =>
  `sb-${new URL(supabaseUrl).hostname.split(".")[0]}-auth-token`;

function memoryStorage(): AuthStorage {
  const items = new Map<string, string>();
  return {
    getItem: key => items.get(key) ?? null,
    setItem: (key, value) => { items.set(key, value); },
    removeItem: key => { items.delete(key); },
  };
}

/** Mirrors `supportsLocalStorage()` of auth-js: page memory when the browser refuses localStorage. */
export function browserAuthStorage(): AuthStorage {
  try {
    if (typeof window !== "undefined" && typeof document !== "undefined" && typeof globalThis.localStorage === "object") {
      const storage = globalThis.localStorage;
      const probe = `lswt-${Math.random()}${Math.random()}`;
      storage.setItem(probe, probe);
      storage.removeItem(probe);
      return storage;
    }
  } catch {
    // Storage access can throw a DOMException (privacy mode, blocked cookies).
  }
  return memoryStorage();
}

function decodeBase64Url(value: string): string {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(base64);
  return new TextDecoder().decode(Uint8Array.from(binary, char => char.charCodeAt(0)));
}

/** `session_id` claim of a stored session; an unreadable claim is the empty string. */
export function storedSessionId(raw: string): string {
  try {
    const accessToken = (JSON.parse(raw) as { access_token?: unknown } | null)?.access_token;
    if (typeof accessToken !== "string") return "";
    const payload = JSON.parse(decodeBase64Url(accessToken.split(".")[1] ?? "")) as { session_id?: unknown } | null;
    return typeof payload?.session_id === "string" ? payload.session_id : "";
  } catch {
    return "";
  }
}

export function createPairingAttemptStorage(storageKey: string, base: AuthStorage = browserAuthStorage()): PairingAttemptStorage {
  const written = new Set<string>();
  let marking = false;
  let abandoned = false;
  return {
    storageKey,
    getItem(key) {
      return abandoned ? null : base.getItem(key);
    },
    setItem(key, value) {
      if (abandoned) return;
      if (marking && key === storageKey) {
        const next = storedSessionId(value);
        const current = base.getItem(storageKey);
        if (next === "" || current === null || storedSessionId(current) !== next) written.add(next);
      }
      base.setItem(key, value);
    },
    removeItem(key) {
      if (!abandoned) base.removeItem(key);
    },
    markAttemptStart() {
      marking = true;
    },
    abandonAttempt() {
      if (!abandoned) {
        const current = base.getItem(storageKey);
        if (current !== null && written.has(storedSessionId(current))) base.removeItem(storageKey);
      }
      abandoned = true;
    },
    isAbandoned() {
      return abandoned;
    },
  };
}

const storages = new WeakMap<SupabaseClient, PairingAttemptStorage>();
export const bindPairingAttemptStorage = (client: SupabaseClient, storage: PairingAttemptStorage): void => {
  storages.set(client, storage);
};
export const pairingAttemptStorage = (client: SupabaseClient): PairingAttemptStorage | undefined => storages.get(client);
