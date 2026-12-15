import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "./client";
import { SupabaseAuthRepo } from "./authRepo";
import { createSupabaseDevicePairingPort } from "./devicePairingPort";
import { employeeCredential } from "./employeeCredential";
import {
  PAIRING_TEST_STORAGE_KEY, PAIRING_TEST_URL, contractOk, createFakeSupabaseFetch, fakeJwt, fakeUser, held, json,
  networkError, storeSessionOk, type FakeHandler,
} from "@/test/fakeSupabasePairing";

const STORE_A = "30000000-0000-4000-8000-0000000000a1";
const TOKEN = "Q".repeat(20) + "r-_" + "z".repeat(20);
const ISSUED = "A".repeat(21) + "_-" + "b".repeat(20);
const SESSION_A = "40000000-0000-4000-8000-0000000000a1";
const UNAVAILABLE = "Chưa ghép được máy lúc này. Hãy quét lại mã QR hoặc nhập lại ảnh mã.";

const clients: SupabaseClient[] = [];
afterEach(async () => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  for (const client of clients.splice(0)) await client.auth.dispose();
  localStorage.clear();
});
beforeEach(() => localStorage.clear());

function pairingTokens(storeNo = 12, exp = Math.floor(Date.now() / 1000) + 3600) {
  return { accessToken: fakeJwt({ sub: STORE_A, session_id: SESSION_A, exp }), refreshToken: "synthetic-refresh", storeNo };
}

function setup(routes: Record<string, FakeHandler> = {}, gateway?: (init: RequestInit | undefined) => Promise<Response>) {
  const supabase = createFakeSupabaseFetch({
    "GET /auth/v1/user": () => json(fakeUser(STORE_A)),
    "POST /rest/v1/rpc/permission_get_contract": contractOk,
    "POST /rest/v1/rpc/permission_get_store_session": storeSessionOk(STORE_A, 12),
    "POST /auth/v1/logout": () => new Response(null, { status: 204 }),
    ...routes,
  });
  const client = createSupabaseBrowserClient({ url: PAIRING_TEST_URL, anonKey: "anon-test-key", fetch: supabase.fetchImpl });
  clients.push(client);
  const auth = new SupabaseAuthRepo(client);
  const gatewayFetch = vi.fn<typeof fetch>(async (_input, init) => gateway ? gateway(init) : json({ ok: true, data: pairingTokens() }));
  const port = createSupabaseDevicePairingPort({ client, auth, fetchImpl: gatewayFetch });
  const signOut = vi.spyOn(client.auth, "signOut");
  const setSession = vi.spyOn(client.auth, "setSession");
  const calls = (key: string) => supabase.log.filter(entry => `${entry.method} ${entry.path}` === key).length;
  return { client, auth, port, supabase, gatewayFetch, signOut, setSession, calls };
}

describe("Supabase device pairing port: redeemCode", () => {
  it("posts only the token, installs the session and checks the store number", async () => {
    let credentialAtPost: string | null | undefined;
    const { client, port, gatewayFetch, calls } = setup({}, async () => {
      credentialAtPost = employeeCredential(client).token;
      return json({ ok: true, data: pairingTokens() });
    });
    employeeCredential(client).token = "e".repeat(43);

    await expect(port.redeemCode(TOKEN)).resolves.toEqual({ storeNo: 12 });

    expect(credentialAtPost).toBeNull();
    expect(gatewayFetch).toHaveBeenCalledOnce();
    const [url, init] = gatewayFetch.mock.calls[0];
    expect(url).toBe("/api/owner-otp");
    expect(init).toMatchObject({ method: "POST", credentials: "same-origin", cache: "no-store", redirect: "error" });
    expect(JSON.parse(String(init?.body))).toEqual({ action: "redeemPairingCode", token: TOKEN });
    expect(new Headers(init?.headers).has("authorization")).toBe(false);
    expect(new Headers(init?.headers).has("x-pos-employee-token")).toBe(false);
    expect(JSON.parse(localStorage.getItem(PAIRING_TEST_STORAGE_KEY) ?? "null")?.user?.id).toBe(STORE_A);
    expect(calls("POST /rest/v1/rpc/permission_get_store_session")).toBe(1);
    expect(calls("POST /auth/v1/logout")).toBe(0);
  });

  it("QRP-R5: an attempt abandoned before the exchange sends no gateway request and installs no session", async () => {
    const { auth, port, gatewayFetch, setSession } = setup();
    auth.beginPairingAttempt();
    auth.abandonPairingAttempt();

    await expect(port.redeemCode(TOKEN)).rejects.toMatchObject({ code: "PAIRING_UNAVAILABLE" });

    expect(gatewayFetch).not.toHaveBeenCalled();
    expect(setSession).not.toHaveBeenCalled();
    expect(localStorage.getItem(PAIRING_TEST_STORAGE_KEY)).toBeNull();
  });

  it("refuses a malformed token without a request", async () => {
    const { port, gatewayFetch } = setup();
    await expect(port.redeemCode("abc")).rejects.toMatchObject({ code: "PAIRING_CODE_INVALID" });
    expect(gatewayFetch).not.toHaveBeenCalled();
  });

  it("keeps the four pairing codes and maps every other gateway answer to PAIRING_UNAVAILABLE", async () => {
    const answers: Array<[() => Promise<Response>, string]> = [
      [async () => json({ ok: false, code: "PAIRING_CODE_INVALID" }, 400), "PAIRING_CODE_INVALID"],
      [async () => json({ ok: false, code: "PAIRING_STORE_SUSPENDED" }, 403), "PAIRING_STORE_SUSPENDED"],
      [async () => json({ ok: false, code: "PAIRING_RATE_LIMITED" }, 429), "PAIRING_RATE_LIMITED"],
      [async () => json({ ok: false, code: "PAIRING_UNAVAILABLE" }, 503), "PAIRING_UNAVAILABLE"],
      [async () => json({ ok: false, code: "A_SEND_UNAVAILABLE" }, 503), "PAIRING_UNAVAILABLE"],
      [async () => json({ ok: false, code: "A_REQUEST_INVALID" }, 400), "PAIRING_UNAVAILABLE"],
      [async () => json({ ok: true, data: { accessToken: "a.b.c", storeNo: 12 } }), "PAIRING_UNAVAILABLE"],
      [async () => json({ ok: true, data: { ...pairingTokens(), storeNo: "12" } }), "PAIRING_UNAVAILABLE"],
      [async () => new Response("<html>", { status: 502 }), "PAIRING_UNAVAILABLE"],
      [networkError, "PAIRING_UNAVAILABLE"],
    ];
    for (const [answer, code] of answers) {
      const { port, setSession } = setup({}, answer);
      await expect(port.redeemCode(TOKEN)).rejects.toMatchObject({ code });
      expect(setSession).not.toHaveBeenCalled();
    }
  });

  it("TC-QRP-12 (d): a session of another store number is signed out locally", async () => {
    const { port, signOut, calls } = setup({ "POST /rest/v1/rpc/permission_get_store_session": storeSessionOk(STORE_A, 13) });
    await expect(port.redeemCode(TOKEN)).rejects.toMatchObject({ code: "PAIRING_UNAVAILABLE", message: UNAVAILABLE });
    expect(signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(calls("POST /auth/v1/logout")).toBe(1);
    expect(localStorage.getItem(PAIRING_TEST_STORAGE_KEY)).toBeNull();
  });

  it("TC-QRP-12 (h): a store session read failure after setSession signs out and reports PAIRING_UNAVAILABLE", async () => {
    const { port, signOut, calls } = setup({ "POST /rest/v1/rpc/permission_get_store_session": networkError });
    await expect(port.redeemCode(TOKEN)).rejects.toMatchObject({ code: "PAIRING_UNAVAILABLE" });
    expect(signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(calls("POST /auth/v1/logout")).toBe(1);
    expect(localStorage.getItem(PAIRING_TEST_STORAGE_KEY)).toBeNull();
  });

  it("TC-QRP-12 (h2) adapter part: a failed /logout still reports PAIRING_UNAVAILABLE and leaves the issuing store's session", async () => {
    const { port, signOut } = setup({
      "POST /rest/v1/rpc/permission_get_store_session": networkError, "POST /auth/v1/logout": networkError,
    });
    await expect(port.redeemCode(TOKEN)).rejects.toMatchObject({ code: "PAIRING_UNAVAILABLE" });
    expect(signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(JSON.parse(localStorage.getItem(PAIRING_TEST_STORAGE_KEY) ?? "null")?.user?.id).toBe(STORE_A);
  });

  it("TC-QRP-12 (h3), (h4): a contract failure keeps WRITE_PROTOCOL_UNSUPPORTED after the local sign-out", async () => {
    const mismatch = setup({ "POST /rest/v1/rpc/permission_get_contract": () => json({ permissionContractVersion: 3, writeProtocolVersion: 1 }) });
    await expect(mismatch.port.redeemCode(TOKEN)).rejects.toMatchObject({ code: "WRITE_PROTOCOL_UNSUPPORTED" });
    expect(mismatch.signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(mismatch.calls("POST /rest/v1/rpc/permission_get_store_session")).toBe(0);
    localStorage.clear();

    const offline = setup({ "POST /rest/v1/rpc/permission_get_contract": networkError, "POST /auth/v1/logout": networkError });
    await expect(offline.port.redeemCode(TOKEN)).rejects.toMatchObject({ code: "WRITE_PROTOCOL_UNSUPPORTED" });
    expect(offline.signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(offline.calls("POST /auth/v1/logout")).toBe(1);
  });

  it("TC-QRP-12 (n): a failed GET /auth/v1/user of setSession leaves no session and skips the store session read", async () => {
    const { port, signOut, calls } = setup({ "GET /auth/v1/user": networkError });
    await expect(port.redeemCode(TOKEN)).rejects.toMatchObject({ code: "PAIRING_UNAVAILABLE" });
    expect(signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(calls("POST /rest/v1/rpc/permission_get_store_session")).toBe(0);
    expect(localStorage.getItem(PAIRING_TEST_STORAGE_KEY)).toBeNull();
  });

  it("TC-QRP-12 (i): the gateway request is aborted at 20 000 ms and no session is installed", async () => {
    vi.useFakeTimers();
    let signal: AbortSignal | null | undefined;
    const { port, setSession } = setup({}, init => {
      signal = init?.signal;
      return new Promise<Response>(() => undefined);
    });
    const settled = vi.fn();
    const result = port.redeemCode(TOKEN).catch(error => { settled(); return error; });
    await vi.advanceTimersByTimeAsync(19_999);
    expect(signal?.aborted).toBe(false);
    expect(settled).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    await expect(result).resolves.toMatchObject({ code: "PAIRING_UNAVAILABLE" });
    expect(signal?.aborted).toBe(true);
    expect(setSession).not.toHaveBeenCalled();
    expect(localStorage.getItem(PAIRING_TEST_STORAGE_KEY)).toBeNull();
  });
});

describe("Supabase device pairing port: issueCode", () => {
  const issue = (answer: FakeHandler) => setup({ "POST /rest/v1/rpc/permission_issue_pairing_code": answer });

  it("returns the issued code and sends the employee credential", async () => {
    const { client, port, supabase } = issue(() => json({ ok: true, data: { token: ISSUED, expiresAt: 1_794_377_100_000, serverNow: 1_794_376_800_000 } }));
    employeeCredential(client).token = "e".repeat(43);
    await expect(port.issueCode()).resolves.toEqual({ token: ISSUED, expiresAt: 1_794_377_100_000, serverNow: 1_794_376_800_000 });
    expect(supabase.log[supabase.log.length - 1]?.path).toBe("/rest/v1/rpc/permission_issue_pairing_code");
  });

  it("maps failures with the Settings messages", async () => {
    const failure = (code: string) => () => json({ ok: false, error: { code, message: "server", details: null } });
    const cases: Array<[FakeHandler, string, string]> = [
      [failure("STORE_SUSPENDED"), "PAIRING_STORE_SUSPENDED", "Quán đang tạm ngưng nên chưa ghép được máy."],
      [failure("PAIRING_ROTATION_PENDING"), "PAIRING_ROTATION_PENDING", "Lượt đổi Store Key đang được xử lý. Tạm thời chưa tạo được mã QR."],
      [failure("FORBIDDEN"), "FORBIDDEN", "Bạn không có quyền thực hiện thao tác này."],
      [failure("AUTH_REQUIRED"), "AUTH_REQUIRED", "Phiên ghép thiết bị không còn hợp lệ. Vui lòng ghép lại."],
      [failure("EMPLOYEE_SESSION_REQUIRED"), "EMPLOYEE_SESSION_REQUIRED", "Phiên nhân viên không còn hợp lệ. Vui lòng đăng nhập lại."],
      [failure("PIN_CHANGE_REQUIRED"), "PIN_CHANGE_REQUIRED", "Bạn cần đổi PIN trước khi sử dụng quán."],
      [failure("EMPLOYEE_ROLE_UNAVAILABLE"), "EMPLOYEE_ROLE_UNAVAILABLE", "Vai trò này chưa được hỗ trợ trên ứng dụng."],
      [failure("INITIAL_SEED_NOT_READY"), "INITIAL_SEED_NOT_READY", "Quán đang chuẩn bị dữ liệu mẫu."],
      [failure("SOMETHING_NEW"), "PAIRING_UNAVAILABLE", "Chưa tạo được mã QR. Vui lòng thử lại."],
      [failure("PAIRING_UNAVAILABLE"), "PAIRING_UNAVAILABLE", "Chưa tạo được mã QR. Vui lòng thử lại."],
      [() => json({ code: "PGRST301", message: "JWT required" }, 401), "AUTH_REQUIRED", "Phiên ghép thiết bị không còn hợp lệ. Vui lòng ghép lại."],
      [() => json({ code: "42501", message: "permission denied" }, 403), "AUTH_REQUIRED", "Phiên ghép thiết bị không còn hợp lệ. Vui lòng ghép lại."],
      [() => json({ code: "XX000", message: "internal" }, 500), "PAIRING_UNAVAILABLE", "Chưa tạo được mã QR. Vui lòng thử lại."],
      [networkError, "PAIRING_UNAVAILABLE", "Chưa tạo được mã QR. Vui lòng thử lại."],
      [() => json({ ok: true, data: { token: "short", expiresAt: 1, serverNow: 1 } }), "PAIRING_UNAVAILABLE", "Chưa tạo được mã QR. Vui lòng thử lại."],
    ];
    for (const [answer, code, message] of cases) {
      await expect(issue(answer).port.issueCode()).rejects.toMatchObject({ code, message });
    }
  });

  it("aborts the RPC when the panel signal aborts", async () => {
    let signal: AbortSignal | null | undefined;
    const pending = held();
    const { port } = issue(request => { signal = request.signal; return pending.promise; });
    const panel = new AbortController();
    const result = port.issueCode({ signal: panel.signal });
    await vi.waitFor(() => expect(signal).toBeDefined());
    panel.abort();
    expect(signal?.aborted).toBe(true);
    pending.release(json({ ok: true, data: { token: ISSUED, expiresAt: 2, serverNow: 1 } }));
    await expect(result).rejects.toMatchObject({ code: "PAIRING_UNAVAILABLE" });
  });

  describe("TC-QRP-18 (f): the 20 s deadline covers the whole call", () => {
    it("(f-a) the RPC fetch never returns", async () => {
      vi.useFakeTimers();
      let signal: AbortSignal | null | undefined;
      const { port } = issue(request => { signal = request.signal; return new Promise<Response>(() => undefined); });
      const settled = vi.fn();
      const result = port.issueCode().catch(error => { settled(); return error; });
      await vi.advanceTimersByTimeAsync(19_999);
      expect(settled).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(1);
      await expect(result).resolves.toMatchObject({ code: "PAIRING_UNAVAILABLE" });
      expect(signal?.aborted).toBe(true);
    });

    it("(f-b) auth.getSession never returns", async () => {
      vi.useFakeTimers();
      const { client, port, calls } = issue(() => json({ ok: true, data: { token: ISSUED, expiresAt: 2, serverNow: 1 } }));
      await client.auth.initialize();
      vi.spyOn(client.auth, "getSession").mockImplementation(() => new Promise(() => undefined));
      const settled = vi.fn();
      const result = port.issueCode().catch(error => { settled(); return error; });
      await vi.advanceTimersByTimeAsync(19_999);
      expect(settled).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(1);
      await expect(result).resolves.toMatchObject({ code: "PAIRING_UNAVAILABLE" });
      expect(calls("POST /rest/v1/rpc/permission_issue_pairing_code")).toBe(0);
    });

    it("(f-c) auth.getSession returns after 25 s: the late fetch carries an aborted signal and its result is ignored", async () => {
      vi.useFakeTimers();
      let signal: AbortSignal | null | undefined;
      const { client, port } = issue(request => {
        signal = request.signal;
        return json({ ok: true, data: { token: ISSUED, expiresAt: 2, serverNow: 1 } });
      });
      await client.auth.initialize();
      const original = client.auth.getSession.bind(client.auth);
      vi.spyOn(client.auth, "getSession").mockImplementation(() =>
        new Promise(resolve => setTimeout(() => resolve(original()), 25_000)));
      const settled = vi.fn();
      const result = port.issueCode().then(value => { settled(value); return value; }, error => { settled(error); return error; });
      await vi.advanceTimersByTimeAsync(19_999);
      expect(settled).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(1);
      await expect(result).resolves.toMatchObject({ code: "PAIRING_UNAVAILABLE" });
      await vi.advanceTimersByTimeAsync(5_000);
      if (signal !== undefined) expect(signal?.aborted).toBe(true);
      expect(settled).toHaveBeenCalledOnce();
    });
  });
});
