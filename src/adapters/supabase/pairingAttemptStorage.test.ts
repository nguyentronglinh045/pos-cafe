import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "./client";
import { SupabaseAuthRepo } from "./authRepo";
import { createSupabaseDevicePairingPort } from "./devicePairingPort";
import { createPairingAttemptStorage, defaultAuthStorageKey, storedSessionId } from "./pairingAttemptStorage";
import {
  PAIRING_TEST_STORAGE_KEY, PAIRING_TEST_URL, contractOk, createFakeSupabaseFetch, fakeJwt, fakeUser, held, json,
  storeSessionOk, storedSession, tokenResponse, type FakeHandler,
} from "@/test/fakeSupabasePairing";

const STORE_A = "30000000-0000-4000-8000-0000000000a1";
const STORE_B = "30000000-0000-4000-8000-0000000000b2";
const STORE_C = "30000000-0000-4000-8000-0000000000c3";
const SESSION_P = "40000000-0000-4000-8000-00000000000f";
const SESSION_A = "40000000-0000-4000-8000-0000000000a1";
const SESSION_C = "40000000-0000-4000-8000-0000000000c3";
const TOKEN = "Q".repeat(20) + "r-_" + "z".repeat(20);
const KEY_A = "0011-ABCDEFGH";
const KEY_C = "0033-ABCDEFGH";

const memory = () => {
  const items = new Map<string, string>();
  return { items, getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => { items.set(key, value); }, removeItem: (key: string) => { items.delete(key); } };
};

describe("pairing attempt storage wrapper", () => {
  it("uses the supabase-js default storage key", () => {
    expect(defaultAuthStorageKey(PAIRING_TEST_URL)).toBe(PAIRING_TEST_STORAGE_KEY);
    expect(defaultAuthStorageKey("https://abcdefghijklmnopqrst.supabase.co/")).toBe("sb-abcdefghijklmnopqrst-auth-token");
  });

  it("reads the session_id claim and treats anything unreadable as the empty claim", () => {
    expect(storedSessionId(storedSession(STORE_A, SESSION_A))).toBe(SESSION_A);
    expect(storedSessionId(JSON.stringify({ access_token: fakeJwt({ sub: STORE_A, exp: 1 }) }))).toBe("");
    expect(storedSessionId(JSON.stringify({ access_token: "not-a-jwt" }))).toBe("");
    expect(storedSessionId("{broken")).toBe("");
  });

  it("removes only sessions this page wrote after markAttemptStart, then hides storage from the page", () => {
    const base = memory();
    const storage = createPairingAttemptStorage("key", base);
    storage.setItem("key", storedSession(STORE_A, SESSION_A));
    storage.markAttemptStart();
    storage.setItem("key", storedSession(STORE_A, SESSION_A, { refreshToken: "refreshed" }));
    storage.abandonAttempt();
    expect(base.items.has("key")).toBe(true);
    expect(storage.getItem("key")).toBeNull();
    storage.setItem("key", "x");
    storage.removeItem("key");
    storage.setItem("other", "x");
    expect(base.items.get("key")).toContain("refreshed");
    expect(base.items.has("other")).toBe(false);
  });

  it("records an unreadable new session as the empty claim, never an empty storage", () => {
    const base = memory();
    const storage = createPairingAttemptStorage("key", base);
    storage.markAttemptStart();
    storage.setItem("key", JSON.stringify({ access_token: "opaque" }));
    storage.abandonAttempt();
    expect(base.items.has("key")).toBe(false);

    const other = memory();
    const untouched = createPairingAttemptStorage("key", other);
    untouched.markAttemptStart();
    other.setItem("key", JSON.stringify({ access_token: "opaque" }));
    untouched.abandonAttempt();
    expect(other.items.has("key")).toBe(true);
  });
});

describe("TC-QRP-07 (f5): abandoning a pairing attempt with the real Supabase client", () => {
  const clients: SupabaseClient[] = [];
  const channels: BroadcastChannel[] = [];
  afterEach(async () => {
    vi.restoreAllMocks();
    for (const client of clients.splice(0)) await client.auth.dispose();
    for (const channel of channels.splice(0)) channel.close();
    localStorage.clear();
  });
  beforeEach(() => localStorage.clear());

  async function harness(routes: Record<string, FakeHandler>, options: { awaitInit?: boolean; gateway?: () => Promise<Response> } = {}) {
    const supabase = createFakeSupabaseFetch({
      "POST /rest/v1/rpc/permission_get_contract": contractOk,
      "POST /auth/v1/logout": () => new Response(null, { status: 204 }),
      ...routes,
    });
    const client = createSupabaseBrowserClient({ url: PAIRING_TEST_URL, anonKey: "anon-test-key", fetch: supabase.fetchImpl });
    clients.push(client);
    if (options.awaitInit !== false) await client.auth.initialize();
    const auth = new SupabaseAuthRepo(client);
    const port = createSupabaseDevicePairingPort({ client, auth,
      fetchImpl: async () => options.gateway ? options.gateway() : json({ ok: true, data: { accessToken: fakeJwt({
        sub: STORE_A, session_id: SESSION_A, exp: Math.floor(Date.now() / 1000) + 7200 }), refreshToken: "pair-refresh", storeNo: 11 } }) });
    const messages: unknown[] = [];
    const channel = new BroadcastChannel(PAIRING_TEST_STORAGE_KEY);
    channels.push(channel);
    channel.onmessage = event => { messages.push(event.data); };
    const subscriber = vi.fn();
    client.auth.onAuthStateChange(subscriber);
    if (options.awaitInit !== false) await vi.waitFor(() => expect(subscriber).toHaveBeenCalled());
    const auth404 = () => supabase.log.filter(entry => entry.path.startsWith("/auth/v1/"));
    let mark = { requests: 0, messages: 0, subscriber: 0, storage: "" };
    const abandon = async (expectedMessages: number) => {
      await vi.waitFor(() => expect(messages.length).toBe(expectedMessages));
      const requests = supabase.log.length;
      auth.abandonPairingAttempt();
      mark = { requests, messages: messages.length, subscriber: subscriber.mock.calls.length,
        storage: JSON.stringify({ ...localStorage }) };
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(supabase.log.length).toBe(requests);
    };
    const finish = async () => {
      await new Promise(resolve => setTimeout(resolve, 100));
      expect(messages.length).toBe(mark.messages);
      expect(subscriber.mock.calls.length).toBe(mark.subscriber);
      expect(JSON.stringify({ ...localStorage })).toBe(mark.storage);
      expect((await client.auth.getSession()).data.session).toBeNull();
    };
    return { client, auth, port, supabase, messages, abandon, finish, authRequests: auth404 };
  }

  it("(f5-a) removes the session this page wrote while the store session read is held", async () => {
    const storeSession = held();
    const h = await harness({
      "POST /auth/v1/token?grant_type=password": () => json(tokenResponse(STORE_A, SESSION_A)),
      "POST /rest/v1/rpc/permission_get_store_session": () => storeSession.promise,
    });
    h.auth.beginPairingAttempt();
    const pairing = h.auth.pairStore(KEY_A).catch(error => error);
    await vi.waitFor(() => expect(h.supabase.log.some(entry => entry.path.endsWith("permission_get_store_session"))).toBe(true));
    await h.abandon(1);
    expect(localStorage.getItem(PAIRING_TEST_STORAGE_KEY)).toBeNull();
    storeSession.release(storeSessionOk(STORE_A, 11)({ method: "POST", path: "", search: "", body: null }));
    await pairing;
    await h.finish();
    expect(localStorage.getItem(PAIRING_TEST_STORAGE_KEY)).toBeNull();
  });

  it("(f5-b) keeps another tab's session when the attempt's token arrives after the abandon", async () => {
    const token = held();
    const h = await harness({ "POST /auth/v1/token?grant_type=password": () => token.promise });
    const sessionP = storedSession(STORE_B, SESSION_P);
    localStorage.setItem(PAIRING_TEST_STORAGE_KEY, sessionP);
    h.auth.beginPairingAttempt();
    const pairing = h.auth.pairStore(KEY_C).catch(error => error);
    await vi.waitFor(() => expect(h.supabase.log.some(entry => entry.search.includes("grant_type=password"))).toBe(true));
    await h.abandon(0);
    token.release(json(tokenResponse(STORE_C, SESSION_C)));
    await pairing;
    await h.finish();
    expect(localStorage.getItem(PAIRING_TEST_STORAGE_KEY)).toBe(sessionP);
    expect(h.supabase.log.filter(entry => entry.path === "/auth/v1/logout")).toHaveLength(0);
  });

  it("(f5-c) keeps a session the page only refreshed during the attempt", async () => {
    const h = await harness({ "POST /auth/v1/token?grant_type=refresh_token": () => json(tokenResponse(STORE_B, SESSION_P, "refresh-after")) });
    localStorage.setItem(PAIRING_TEST_STORAGE_KEY, storedSession(STORE_B, SESSION_P));
    h.auth.beginPairingAttempt();
    await h.client.auth.refreshSession();
    await h.abandon(1);
    await h.finish();
    const kept = JSON.parse(localStorage.getItem(PAIRING_TEST_STORAGE_KEY) ?? "null");
    expect(kept.refresh_token).toBe("refresh-after");
    expect(storedSessionId(JSON.stringify(kept))).toBe(SESSION_P);
  });

  it("(f5-d) keeps a session another tab wrote after this page's own", async () => {
    const storeSession = held();
    const h = await harness({
      "POST /auth/v1/token?grant_type=password": () => json(tokenResponse(STORE_A, SESSION_A)),
      "POST /rest/v1/rpc/permission_get_store_session": () => storeSession.promise,
    });
    h.auth.beginPairingAttempt();
    const pairing = h.auth.pairStore(KEY_A).catch(error => error);
    await vi.waitFor(() => expect(h.supabase.log.some(entry => entry.path.endsWith("permission_get_store_session"))).toBe(true));
    const sessionC = storedSession(STORE_C, SESSION_C);
    localStorage.setItem(PAIRING_TEST_STORAGE_KEY, sessionC);
    await h.abandon(1);
    storeSession.release(json({ ok: true, data: { storeId: STORE_A, storeNo: 11, status: "active" } }));
    await pairing;
    await h.finish();
    expect(localStorage.getItem(PAIRING_TEST_STORAGE_KEY)).toBe(sessionC);
  });

  it("(f5-e) never removes anything without beginPairingAttempt", async () => {
    const h = await harness({});
    const sessionP = storedSession(STORE_B, SESSION_P);
    localStorage.setItem(PAIRING_TEST_STORAGE_KEY, sessionP);
    await h.abandon(0);
    await h.finish();
    expect(localStorage.getItem(PAIRING_TEST_STORAGE_KEY)).toBe(sessionP);
  });

  it("(f5-f) the abandoned check and setSession reach GET /auth/v1/user without a macrotask", async () => {
    const user = held();
    const h = await harness({ "GET /auth/v1/user": () => user.promise });
    const original = h.client.auth.initialize.bind(h.client.auth);
    let userRequestedBeforeTimer: boolean | undefined;
    const spy = vi.spyOn(h.client.auth, "initialize").mockImplementation(() => {
      const promise = original();
      void promise.then(() => setTimeout(() => {
        userRequestedBeforeTimer = h.supabase.log.some(entry => entry.method === "GET" && entry.path === "/auth/v1/user");
      }, 0));
      return promise;
    });
    h.auth.beginPairingAttempt();
    const redeeming = h.port.redeemCode(TOKEN).catch(error => error);
    await vi.waitFor(() => expect(userRequestedBeforeTimer).toBeDefined());
    expect(spy).toHaveBeenCalledOnce();
    expect(userRequestedBeforeTimer).toBe(true);
    await h.abandon(0);
    expect(localStorage.getItem(PAIRING_TEST_STORAGE_KEY)).toBeNull();
    user.release(json(fakeUser(STORE_A)));
    await expect(redeeming).resolves.toMatchObject({ code: "PAIRING_UNAVAILABLE" });
    await h.finish();
    expect(localStorage.getItem(PAIRING_TEST_STORAGE_KEY)).toBeNull();
    expect(h.supabase.log.filter(entry => entry.path === "/auth/v1/logout")).toHaveLength(0);
  });

  it("(f5-g) removes this page's session even after another tab refreshed it", async () => {
    const storeSession = held();
    const h = await harness({
      "POST /auth/v1/token?grant_type=password": () => json(tokenResponse(STORE_A, SESSION_A)),
      "POST /rest/v1/rpc/permission_get_store_session": () => storeSession.promise,
    });
    h.auth.beginPairingAttempt();
    const pairing = h.auth.pairStore(KEY_A).catch(error => error);
    await vi.waitFor(() => expect(h.supabase.log.some(entry => entry.path.endsWith("permission_get_store_session"))).toBe(true));
    localStorage.setItem(PAIRING_TEST_STORAGE_KEY, storedSession(STORE_A, SESSION_A, { refreshToken: "other-tab" }));
    await h.abandon(1);
    expect(localStorage.getItem(PAIRING_TEST_STORAGE_KEY)).toBeNull();
    storeSession.release(json({ ok: true, data: { storeId: STORE_A, storeNo: 11, status: "active" } }));
    await pairing;
    await h.finish();
  });

  it("(f5-h) a gateway answer after the abandon never reaches setSession", async () => {
    const gateway = held();
    const h = await harness({}, { gateway: () => gateway.promise });
    h.auth.beginPairingAttempt();
    const redeeming = h.port.redeemCode(TOKEN).catch(error => error);
    await h.abandon(0);
    gateway.release(json({ ok: true, data: { accessToken: fakeJwt({ sub: STORE_A, session_id: SESSION_A,
      exp: Math.floor(Date.now() / 1000) + 7200 }), refreshToken: "pair-refresh", storeNo: 11 } }));
    await expect(redeeming).resolves.toMatchObject({ code: "PAIRING_UNAVAILABLE" });
    await h.finish();
    expect(h.supabase.log.filter(entry => entry.path === "/auth/v1/user")).toHaveLength(0);
    expect(h.supabase.log.filter(entry => entry.path === "/auth/v1/logout")).toHaveLength(0);
    expect(localStorage.getItem(PAIRING_TEST_STORAGE_KEY)).toBeNull();
  });

  it("(f5-i) redeemCode waits for the startup refresh before the abandoned check", async () => {
    const sessionP = storedSession(STORE_B, SESSION_P, { expiresAt: Math.floor(Date.now() / 1000) - 60 });
    localStorage.setItem(PAIRING_TEST_STORAGE_KEY, sessionP);
    const refresh = held();
    let gatewayAnswered = false;
    const h = await harness({ "POST /auth/v1/token?grant_type=refresh_token": () => refresh.promise }, {
      awaitInit: false,
      gateway: async () => {
        gatewayAnswered = true;
        return json({ ok: true, data: { accessToken: fakeJwt({ sub: STORE_A, session_id: SESSION_A,
          exp: Math.floor(Date.now() / 1000) + 7200 }), refreshToken: "pair-refresh", storeNo: 11 } });
      },
    }).catch(error => { throw error; });
    h.auth.beginPairingAttempt();
    const redeeming = h.port.redeemCode(TOKEN).catch(error => error);
    await vi.waitFor(() => expect(gatewayAnswered).toBe(true));
    await new Promise(resolve => setTimeout(resolve, 100));
    const authBefore = h.authRequests().length;
    await h.abandon(0);
    refresh.release(json(tokenResponse(STORE_B, SESSION_P, "refresh-late")));
    await expect(redeeming).resolves.toMatchObject({ code: "PAIRING_UNAVAILABLE" });
    await h.finish();
    expect(h.authRequests()).toHaveLength(authBefore);
    expect(h.supabase.log.filter(entry => entry.path === "/auth/v1/user")).toHaveLength(0);
    expect(localStorage.getItem(PAIRING_TEST_STORAGE_KEY)).toBe(sessionP);
  });
});
