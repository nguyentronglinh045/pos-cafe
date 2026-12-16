// Fake Supabase Auth and PostgREST endpoints for the QR pairing adapter tests (QRP-T06).
// Every token here is synthetic and unsigned.
export const PAIRING_TEST_URL = "https://qrpairtest.supabase.co";
export const PAIRING_TEST_STORAGE_KEY = "sb-qrpairtest-auth-token";

const base64Url = (value: string) => btoa(value).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

export function fakeJwt(claims: { sub: string; session_id?: string; exp: number }): string {
  return [
    base64Url(JSON.stringify({ alg: "HS256", typ: "JWT" })),
    base64Url(JSON.stringify({ aud: "authenticated", role: "authenticated", ...claims })),
    base64Url("synthetic-signature"),
  ].join(".");
}

export const fakeUser = (id: string) => ({
  id, aud: "authenticated", role: "authenticated", email: "store@store.pos.local",
  app_metadata: {}, user_metadata: {}, created_at: "2026-12-14T08:00:00Z",
});

/** The JSON that supabase-js keeps under the storage key. */
export function storedSession(storeId: string, sessionId: string, options: { expiresAt?: number; refreshToken?: string } = {}) {
  const expiresAt = options.expiresAt ?? Math.floor(Date.now() / 1000) + 3600;
  return JSON.stringify({
    access_token: fakeJwt({ sub: storeId, session_id: sessionId, exp: expiresAt }),
    refresh_token: options.refreshToken ?? `refresh-${sessionId}`,
    token_type: "bearer", expires_in: 3600, expires_at: expiresAt, user: fakeUser(storeId),
  });
}

/** Token response of `POST /auth/v1/token`. */
export function tokenResponse(storeId: string, sessionId: string, refreshToken = `refresh-${sessionId}-next`) {
  const exp = Math.floor(Date.now() / 1000) + 3600;
  return {
    access_token: fakeJwt({ sub: storeId, session_id: sessionId, exp }), refresh_token: refreshToken,
    token_type: "bearer", expires_in: 3600, expires_at: exp, user: fakeUser(storeId),
  };
}

export type FakeRequest = { method: string; path: string; search: string; body: unknown; signal?: AbortSignal | null };
export type FakeHandler = (request: FakeRequest) => Response | Promise<Response>;

export const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { "content-type": "application/json" },
});
export const networkError = () => Promise.reject(new TypeError("Failed to fetch"));

/** A promise the test resolves later, to hold a request open. */
export function held<T = Response>() {
  let release!: (value: T | Promise<T>) => void;
  const promise = new Promise<T>(resolve => { release = resolve; });
  return { promise, release };
}

/**
 * Routes `fetch` by `METHOD path` (with `?grant_type=` for `/auth/v1/token`). Unrouted requests fail the
 * test loudly. `log` keeps the order of requests for assertions.
 */
export function createFakeSupabaseFetch(routes: Record<string, FakeHandler> = {}) {
  const log: FakeRequest[] = [];
  const fetchImpl: typeof fetch = async (input, init) => {
    const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
    const method = (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();
    const text = typeof init?.body === "string" ? init.body : null;
    let body: unknown = null;
    try { body = text ? JSON.parse(text) : null; } catch { body = text; }
    const grant = url.searchParams.get("grant_type");
    const request: FakeRequest = { method, path: url.pathname, search: url.search, body, signal: init?.signal };
    log.push(request);
    const key = `${method} ${url.pathname}${grant ? `?grant_type=${grant}` : ""}`;
    const handler = routes[key];
    if (!handler) throw new Error(`Unrouted fake Supabase request: ${key}`);
    return handler(request);
  };
  return { fetchImpl, log, routes };
}

export const contractOk: FakeHandler = () => json({ permissionContractVersion: 2, writeProtocolVersion: 1 });
export const storeSessionOk = (storeId: string, storeNo: number): FakeHandler =>
  () => json({ ok: true, data: { storeId, storeNo, status: "active" } });
