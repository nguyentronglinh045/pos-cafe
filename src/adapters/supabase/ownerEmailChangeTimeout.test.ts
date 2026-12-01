import type { SupabaseClient } from "@supabase/supabase-js";
import { afterEach, expect, it, vi } from "vitest";
import { employeeCredential } from "./employeeCredential";
import { createEmailChangePort } from "./ownershipTransferPort";

const session = { data: { session: { access_token: "test-session" } }, error: null };
const request = { email: "owner@example.test", requestId: crypto.randomUUID() };
const confirmation = { email: "next@example.test", challengeRef: crypto.randomUUID(), attemptId: crypto.randomUUID(),
  code: "123456", proofRef: crypto.randomUUID() };

function fixture() {
  type SessionReply = {
    data: { session: { access_token: string } | null };
    error: { name: string; status?: number } | null;
  };
  const getSession = vi.fn<() => Promise<SessionReply>>().mockResolvedValue(session);
  const client = { auth: { getSession } } as unknown as SupabaseClient;
  employeeCredential(client).token = "test-employee";
  const fetchImpl = vi.fn<typeof fetch>();
  const port = createEmailChangePort({ client, url: "https://fixture.invalid", publicKey: "test", fetchImpl });
  return { port, fetchImpl, getSession };
}

afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });

it.each(["headers", "body"])("ignores late %s even before a throttled timeout callback runs", async stage => {
  const { port, fetchImpl } = fixture();
  let elapsed = 0;
  vi.spyOn(performance, "now").mockImplementation(() => elapsed);
  const json = vi.fn(async () => {
    elapsed = 20_001;
    return { changed: true };
  });
  fetchImpl.mockImplementationOnce(async () => {
    if (stage === "headers") elapsed = 20_001;
    return { status: 200, json } as unknown as Response;
  });
  expect(await port.confirm(confirmation)).toEqual({ kind: "uncertain" });
  expect(json).toHaveBeenCalledTimes(stage === "headers" ? 0 : 1);
  expect(fetchImpl.mock.calls[0][1]?.signal?.aborted).toBe(true);
});

it("keeps transient Auth refresh failures retryable and reports a confirmed missing session", async () => {
  const { port, fetchImpl, getSession } = fixture();
  getSession.mockResolvedValueOnce({ data: { session: null }, error: { name: "AuthRetryableFetchError", status: 0 } })
    .mockResolvedValueOnce({ data: { session: null }, error: null });
  expect(await port.confirm(confirmation)).toEqual({ kind: "uncertain" });
  expect(await port.confirm(confirmation)).toEqual({ kind: "error", code: "AUTH_REQUIRED" });
  expect(fetchImpl).not.toHaveBeenCalled();
});

it("releases the issue request at 18s even if Auth is pending; late Auth cannot dispatch another email", async () => {
  vi.useFakeTimers();
  const { port, fetchImpl, getSession } = fixture();
  let release!: (value: typeof session) => void;
  getSession.mockImplementationOnce(() => new Promise(resolve => { release = resolve; }));
  const completed = vi.fn();
  const pending = port.requestCurrent(request).then(completed);
  await vi.advanceTimersByTimeAsync(17_999);
  expect(completed).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(1);
  expect(completed).toHaveBeenCalledWith({ kind: "uncertain" });
  expect(fetchImpl).not.toHaveBeenCalled();

  const receipt = { challengeRef: crypto.randomUUID(), serverNow: 10, resendNotBefore: 20 };
  fetchImpl.mockResolvedValueOnce(Response.json({ ok: true, receipt }, { status: 202 }));
  expect(await port.requestCurrent(request)).toEqual({ kind: "ok", data: receipt });
  release(session);
  await vi.advanceTimersByTimeAsync(0);
  expect(fetchImpl).toHaveBeenCalledTimes(1);
  await pending;
});

it("applies one 20s deadline to Auth and the confirmation reply, then replays the original payload", async () => {
  vi.useFakeTimers();
  const { port, fetchImpl, getSession } = fixture();
  getSession.mockImplementationOnce(() => new Promise(resolve => setTimeout(() => resolve(session), 15_000)));
  let release!: (value: unknown) => void;
  fetchImpl.mockResolvedValueOnce({ status: 200, json: () => new Promise(resolve => { release = resolve; }) } as Response);
  const completed = vi.fn();
  void port.confirm(confirmation).then(completed);
  await vi.advanceTimersByTimeAsync(19_999);
  expect(fetchImpl).toHaveBeenCalledTimes(1);
  expect(completed).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(1);
  expect(completed).toHaveBeenCalledWith({ kind: "uncertain" });
  expect(fetchImpl.mock.calls[0][1]?.signal?.aborted).toBe(true);
  fetchImpl.mockResolvedValueOnce(Response.json({ changed: true }));
  expect(await port.confirm(confirmation)).toEqual({ kind: "ok", data: { changed: true } });
  expect(fetchImpl.mock.calls[1][1]?.body).toEqual(fetchImpl.mock.calls[0][1]?.body);
  release({ changed: true });
  await vi.advanceTimersByTimeAsync(0);
  expect(completed).toHaveBeenCalledTimes(1);
});

it("times out an unresponsive receipt lookup and retries only the read", async () => {
  vi.useFakeTimers();
  const { port, fetchImpl } = fixture();
  const ref = crypto.randomUUID();
  fetchImpl.mockImplementationOnce(() => new Promise(() => {}));
  const first = port.readReceipt(ref);
  await vi.advanceTimersByTimeAsync(20_000);
  expect(await first).toEqual({kind:"uncertain"});
  expect(fetchImpl.mock.calls[0][1]?.signal?.aborted).toBe(true);
  fetchImpl.mockResolvedValueOnce(Response.json({ state:"unchanged",refreshAfterMs:5000 }));
  expect(await port.readReceipt(ref)).toEqual({kind:"ok",data:{state:"unchanged",refreshAfterMs:5000}});
  for (const [,options] of fetchImpl.mock.calls) {
    expect(JSON.parse(String(options?.body))).toEqual({action:"readOwnerEmailReceipt",receiptRef:ref});
  }
});
