import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AppPorts, IDevicePairingPort } from "@/ports";
import type { IssuedPairingCode } from "@/domain/devicePairing";
import { AppError } from "@/core/appError";
import { pairingIssueError, pairingIssueMessages, PAIRING_ISSUE_UNAVAILABLE_MESSAGE } from "@/core/pairingErrors";
import { PortsContext } from "@/features/shared/portsContext";
import { usePermissionSession } from "@/features/shared/permissionSession";
import { activateCandidateUi, createCandidateRuntimeFixture } from "@/test/candidateRuntimeFixture";
import { useAppStore } from "../../useAppStore";
import { GeneralSettingsDrawer } from "./GeneralSettingsDrawer";
import {
  PairingQrPanel, PAIRING_COPIED_MESSAGE, PAIRING_COPY_FAILED_MESSAGE, PAIRING_INSTRUCTIONS, PAIRING_WARNING,
} from "./PairingQrPanel";
import toast from "react-hot-toast";
import { PAIRING_LOADING_MESSAGE, PAIRING_STOPPED_MESSAGE } from "./usePairingQrLifecycle";
import * as qrImage from "./pairingQrImage";

vi.mock("react-hot-toast", () => ({ default: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }) }));
vi.mock("./pairingQrImage", async importOriginal => {
  const actual = await importOriginal<typeof import("./pairingQrImage")>();
  return { ...actual, drawPairingQr: vi.fn(actual.drawPairingQr),
    renderPairingImage: vi.fn(async () => new Blob(["png"], { type: "image/png" })) };
});

// 2026-12-14 08:00:00 UTC is 15:00 in Asia/Saigon.
const T0 = Date.UTC(2026, 11, 14, 8, 0, 0);
const MINUTE = 60_000;
const ORIGIN = "https://pos.example.test";
const tokenOf = (index: number) => `${index}`.padStart(43, "Q");
const drawn = () => vi.mocked(qrImage.drawPairingQr).mock.calls.map(call => call[1]);

beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(() =>
    ({ fillRect: () => undefined, fillStyle: "" }) as unknown as CanvasRenderingContext2D);
  vi.mocked(qrImage.drawPairingQr).mockClear();
  vi.mocked(qrImage.renderPairingImage).mockClear();
  vi.mocked(toast.success).mockClear();
  vi.mocked(toast.error).mockClear();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  useAppStore.getState().setCurrentEmployee(null);
  usePermissionSession.getState().clear();
  vi.restoreAllMocks();
  setVisibility("visible");
});

let visibility: DocumentVisibilityState = "visible";
Object.defineProperty(document, "visibilityState", { configurable: true, get: () => visibility });
function setVisibility(next: DocumentVisibilityState) {
  visibility = next;
  document.dispatchEvent(new Event("visibilitychange"));
}

describe("Settings section (mock runtime)", () => {
  async function openDrawer(role: "owner" | "manager" | "cashier", grant = false) {
    const fixture = await createCandidateRuntimeFixture({ role, overrides: grant ? { grants: ["settings.manage"], denies: [] } : undefined });
    const ports: AppPorts = { ...fixture.ports, devicePairing: fixture.runtime.devicePairing };
    const issue = vi.spyOn(fixture.runtime.devicePairing, "issueCode");
    const unpair = vi.spyOn(ports.auth, "unpairStore");
    activateCandidateUi(fixture);
    await waitFor(() => expect(usePermissionSession.getState().status).toBe("verified"));
    render(<PortsContext.Provider value={ports}><QueryClientProvider client={new QueryClient()}>
      <GeneralSettingsDrawer />
    </QueryClientProvider></PortsContext.Provider>);
    return { fixture, issue, unpair };
  }

  it("TC-QRP-01 (mock): a manager granted settings.manage sees the code, expiry, countdown, warning and instructions", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(T0);
    const { issue } = await openDrawer("manager", true);
    fireEvent.click(await screen.findByTestId("settings-section-pairing"));
    expect(await screen.findByTestId("pairing-expires-at")).toHaveTextContent("Hết hạn lúc 15:05");
    expect(screen.getByTestId("pairing-countdown")).toHaveTextContent("Còn 5:00");
    expect(screen.getByTestId("pairing-warning")).toHaveTextContent(PAIRING_WARNING);
    expect(screen.getByTestId("pairing-instructions")).toHaveTextContent(PAIRING_INSTRUCTIONS);
    expect(issue).toHaveBeenCalledTimes(1);
    const [link] = drawn();
    const prefix = `${location.origin}/#pair-token=`;
    expect(link.slice(0, prefix.length)).toBe(prefix);
    expect(link.slice(prefix.length)).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(parseFloat(screen.getByTestId("pairing-qr-image").style.width)).toBeGreaterThanOrEqual(240);
    expect(document.body.textContent).not.toContain(link.split("=")[1]);
  });

  it("TC-QRP-02: owner and granted manager see the section; a plain manager and a cashier get no section and no request", async () => {
    for (const [role, grant, visible] of [["owner", false, true], ["manager", true, true], ["manager", false, false], ["cashier", false, false]] as const) {
      const { issue } = await openDrawer(role, grant);
      if (visible) expect(await screen.findByTestId("settings-section-pairing")).toBeInTheDocument();
      else {
        expect(await screen.findByText("Không có quyền")).toBeInTheDocument();
        expect(screen.queryByTestId("settings-section-pairing")).toBeNull();
      }
      await new Promise(resolve => setTimeout(resolve, 20));
      expect(issue).not.toHaveBeenCalled();
      cleanup();
      useAppStore.getState().setCurrentEmployee(null);
      usePermissionSession.getState().clear();
    }
  });

  it("a permission re-check (window focus, tab shown again) keeps the code on screen and sends no new request", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(T0);
    const { issue } = await openDrawer("manager", true);
    fireEvent.click(await screen.findByTestId("settings-section-pairing"));
    expect(await screen.findByTestId("pairing-expires-at")).toHaveTextContent("Hết hạn lúc 15:05");
    const [link] = drawn();
    // PermissionLifecycle.resume() and hide() set "unverified" before asking the server again.
    act(() => usePermissionSession.getState().setStatus("unverified"));
    expect(screen.getByText("Đang kiểm tra lại quyền.")).toBeInTheDocument();
    expect(screen.getByTestId("pairing-qr-panel")).not.toBeVisible();
    expect(screen.queryByText("Không có quyền")).toBeNull();
    vi.setSystemTime(T0 + MINUTE);
    act(() => usePermissionSession.getState().setStatus("verified"));
    expect(screen.queryByText("Đang kiểm tra lại quyền.")).toBeNull();
    expect(screen.getByTestId("pairing-qr-panel")).toBeVisible();
    expect(screen.getByTestId("pairing-expires-at")).toHaveTextContent("Hết hạn lúc 15:05");
    await waitFor(() => expect(screen.getByTestId("pairing-countdown")).toHaveTextContent("Còn 4:00"));
    await new Promise(resolve => setTimeout(resolve, 20));
    expect(issue).toHaveBeenCalledTimes(1);
    expect(drawn()).toEqual([link]);
  });

  it("a re-check that fails keeps the code hidden; a refresh that removes settings.manage closes the panel", async () => {
    const { issue } = await openDrawer("manager", true);
    fireEvent.click(await screen.findByTestId("settings-section-pairing"));
    await screen.findByTestId("pairing-expires-at");
    act(() => usePermissionSession.getState().setStatus("unavailable"));
    expect(screen.getByTestId("pairing-qr-panel")).not.toBeVisible();
    const bundle = usePermissionSession.getState().bundle!;
    act(() => {
      usePermissionSession.getState().apply({ ...bundle,
        snapshot: { ...bundle.snapshot, permissions: bundle.snapshot.permissions.filter(code => code !== "settings.manage") } });
      usePermissionSession.getState().setStatus("verified");
    });
    expect(screen.getByText("Không có quyền")).toBeInTheDocument();
    expect(screen.queryByTestId("pairing-qr-panel")).toBeNull();
    expect(issue).toHaveBeenCalledTimes(1);
  });

  it("TC-QRP-15 (a) (mock): the server refuses a manager whose grant was revoked; no QR is shown", async () => {
    const { fixture } = await openDrawer("manager", true);
    fixture.owner.overrides = null;
    fireEvent.click(await screen.findByTestId("settings-section-pairing"));
    expect(await screen.findByRole("alert")).toHaveTextContent("Bạn không có quyền thực hiện thao tác này.");
    expect(screen.queryByTestId("pairing-qr-image")).toBeNull();
  });

  it("TC-QRP-10 (b) and rotation pending (mock): suspended store and pending key change", async () => {
    const { fixture } = await openDrawer("owner");
    fixture.runtime.devicePairing.setStoreSuspended(fixture.state.storeId, true);
    fireEvent.click(await screen.findByTestId("settings-section-pairing"));
    expect(await screen.findByRole("alert")).toHaveTextContent("Quán đang tạm ngưng nên chưa ghép được máy.");
    fixture.runtime.devicePairing.setStoreSuspended(fixture.state.storeId, false);
    fixture.runtime.devicePairing.setRotationPending(fixture.state.storeId, true);
    fireEvent.click(screen.getByTestId("pairing-retry"));
    await waitFor(() => expect(screen.getByRole("alert"))
      .toHaveTextContent("Lượt đổi Store Key đang được xử lý. Tạm thời chưa tạo được mã QR."));
    expect(screen.queryByTestId("pairing-qr-image")).toBeNull();
  });

  it("TC-QRP-15: every issue error shows its Settings message without a QR; AUTH_REQUIRED keeps the device paired", async () => {
    const cases: Array<[AppError, string, boolean]> = [
      [pairingIssueError("FORBIDDEN"), pairingIssueMessages.FORBIDDEN, true],
      [pairingIssueError("EMPLOYEE_SESSION_REQUIRED"), "Phiên nhân viên không còn hợp lệ. Vui lòng đăng nhập lại.", true],
      [pairingIssueError("PAIRING_UNAVAILABLE"), "Chưa tạo được mã QR. Vui lòng thử lại.", true],
      [pairingIssueError("AUTH_REQUIRED"), "Phiên ghép thiết bị không còn hợp lệ. Vui lòng ghép lại.", true],
      [pairingIssueError("PIN_CHANGE_REQUIRED"), "Bạn cần đổi PIN trước khi sử dụng quán.", true],
      [pairingIssueError("EMPLOYEE_ROLE_UNAVAILABLE"), "Vai trò này chưa được hỗ trợ trên ứng dụng.", true],
      [pairingIssueError("INITIAL_SEED_NOT_READY"), "Quán đang chuẩn bị dữ liệu mẫu.", true],
      [new AppError("UNKNOWN", "lạ"), PAIRING_ISSUE_UNAVAILABLE_MESSAGE, true],
    ];
    for (const [error, message] of cases) {
      const { issue, unpair } = await openDrawer("owner");
      issue.mockRejectedValue(error);
      fireEvent.click(await screen.findByTestId("settings-section-pairing"));
      expect(await screen.findByRole("alert")).toHaveTextContent(message);
      expect(screen.getByTestId("pairing-retry")).toHaveTextContent("Thử lại");
      expect(screen.queryByTestId("pairing-qr-image")).toBeNull();
      expect(unpair).not.toHaveBeenCalled();
      cleanup();
      useAppStore.getState().setCurrentEmployee(null);
      usePermissionSession.getState().clear();
    }
  });
});

describe("PairingQrPanel lifecycle (fake clock)", () => {
  type Step = { at?: number; error?: AppError; offset?: number };
  function fakePort(steps: Step[] = []) {
    const signals: AbortSignal[] = [];
    let index = 0;
    const port: IDevicePairingPort = {
      redeemCode: vi.fn(),
      issueCode: vi.fn(async (options?: { signal?: AbortSignal }) => {
        const step = steps[index] ?? {};
        const token = tokenOf(index++);
        signals.push(options!.signal!);
        if (step.at !== undefined && step.at > Date.now()) await new Promise(resolve => setTimeout(resolve, step.at! - Date.now()));
        if (step.error) throw step.error;
        const serverNow = Date.now() + (step.offset ?? 0);
        return { token, serverNow, expiresAt: serverNow + 300_000 } satisfies IssuedPairingCode;
      }),
    };
    return { port, signals, calls: () => vi.mocked(port.issueCode).mock.calls.length };
  }

  function mount(port: IDevicePairingPort, { timeZone }: { timeZone: string | undefined } = { timeZone: "Asia/Saigon" }) {
    const view = render(<div data-testid="settings-drawer"><button data-testid="elsewhere" type="button" />
      <PairingQrPanel port={port} timeZone={timeZone} origin={ORIGIN} storeName="Quán Thử" storeNo={12} /></div>);
    return {
      rerender: (zone: string | undefined) => view.rerender(<div data-testid="settings-drawer"><button data-testid="elsewhere" type="button" />
        <PairingQrPanel port={port} timeZone={zone} origin={ORIGIN} storeName="Quán Thử" storeNo={12} /></div>),
      unmount: view.unmount,
    };
  }
  const at = async (ms: number) => { await act(async () => { await vi.advanceTimersByTimeAsync(T0 + ms - Date.now()); }); };
  const touch = () => fireEvent.pointerDown(screen.getByTestId("elsewhere"));
  const shownToken = () => {
    const links = drawn();
    return screen.queryByTestId("pairing-qr-image") ? links[links.length - 1]?.split("=")[1] : undefined;
  };

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date"] });
    vi.setSystemTime(T0);
  });

  it("waits for the store settings before the first request", async () => {
    const { port, calls } = fakePort();
    const view = mount(port, { timeZone: undefined });
    await at(1000);
    expect(calls()).toBe(0);
    view.rerender("Asia/Saigon");
    await at(2000);
    expect(calls()).toBe(1);
    expect(screen.getByTestId("pairing-expires-at")).toHaveTextContent("Hết hạn lúc 15:05");
  });

  it("TC-QRP-16 (UI): a browser clock 600 s slow still shows 15:05 and 5:00; Mars/Base falls back to Asia/Saigon", async () => {
    const { port } = fakePort([{ offset: 600_000 }]);
    vi.setSystemTime(T0 - 600_000);
    mount(port, { timeZone: "Mars/Base" });
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    expect(screen.getByTestId("pairing-expires-at")).toHaveTextContent("Hết hạn lúc 15:05");
    expect(screen.getByTestId("pairing-countdown")).toHaveTextContent("Còn 5:00");
    await act(async () => { await vi.advanceTimersByTimeAsync(1000); });
    expect(screen.getByTestId("pairing-countdown")).toHaveTextContent("Còn 4:59");
  });

  it("TC-QRP-03 (a) (UI): the code stays until T0+300 s, then exactly one new request", async () => {
    const { port, calls } = fakePort();
    mount(port);
    await at(0);
    expect(screen.getByTestId("pairing-panel-status")).toHaveTextContent("");
    const first = shownToken();
    await at(4 * MINUTE); touch();
    await at(299_999);
    expect(calls()).toBe(1);
    expect(shownToken()).toBe(first);
    await at(300_000);
    expect(calls()).toBe(2);
    expect(shownToken()).not.toBe(first);
    expect(screen.getByTestId("pairing-expires-at")).toHaveTextContent("Hết hạn lúc 15:10");
    expect(screen.getByTestId("pairing-countdown")).toHaveTextContent("Còn 5:00");
  });

  it("TC-QRP-18 (a), (a''): refreshes five times, stops at T0+30:00, a later interaction does not restart, the button does", async () => {
    const { port, calls } = fakePort();
    mount(port);
    await at(0);
    for (let k = 1; k <= 5; k++) {
      await at(300_000 * k - 1);
      expect(calls()).toBe(k);
      await at(300_000 * k);
      expect(calls()).toBe(k + 1);
    }
    await at(30 * MINUTE);
    expect(calls()).toBe(6);
    expect(screen.queryByTestId("pairing-qr-image")).toBeNull();
    expect(screen.getByTestId("pairing-panel-status")).toHaveTextContent(PAIRING_STOPPED_MESSAGE);
    // DEC-QRP-19: the note stays while no code is shown.
    expect(screen.getByTestId("pairing-warning")).toHaveTextContent(PAIRING_WARNING);
    await at(31 * MINUTE); touch();
    await at(40 * MINUTE);
    expect(calls()).toBe(6);
    fireEvent.click(screen.getByTestId("pairing-show-new"));
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    expect(calls()).toBe(7);
    expect(screen.getByTestId("pairing-qr-image")).toBeInTheDocument();
  });

  it("TC-QRP-18 (a'): an interaction at T0+0.001 s keeps the refresh at T0+1800 s", async () => {
    const { port, calls } = fakePort();
    mount(port);
    await at(1); touch();
    // React applies each new code when act ends, so the clock moves one expiry at a time.
    for (let k = 1; k <= 6; k++) await at(300_000 * k);
    expect(calls()).toBe(7);
    expect(screen.getByTestId("pairing-qr-image")).toBeInTheDocument();
  });

  it("TC-QRP-18 (b), (b'), (b''): a hidden tab waits; showing it again refreshes or stops", async () => {
    for (const [showAt, expectedCalls, stopped, stillShown] of [
      [7 * MINUTE, 2, false, false], [40 * MINUTE, 1, true, false], [285_000, 1, false, true]] as const) {
      vi.setSystemTime(T0);
      const { port, calls } = fakePort();
      const view = mount(port);
      await at(3 * MINUTE); touch();
      await at(4 * MINUTE); act(() => setVisibility("hidden"));
      await at(Math.min(showAt, 300_000) - 1);
      expect(calls()).toBe(1);
      if (showAt > 300_000) {
        await at(300_000);
        expect(calls()).toBe(1);
        expect(screen.queryByTestId("pairing-qr-image")).toBeNull();
      }
      await at(showAt); act(() => setVisibility("visible"));
      await act(async () => { await vi.advanceTimersByTimeAsync(0); });
      expect(calls()).toBe(expectedCalls);
      expect(!!screen.queryByTestId("pairing-show-new")).toBe(stopped);
      if (stillShown) {
        expect(screen.getByTestId("pairing-qr-image")).toBeInTheDocument();
        await at(300_000);
        expect(calls()).toBe(2);
      }
      view.unmount();
    }
  });

  it("TC-QRP-18 (c): closing the panel sends nothing", async () => {
    const { port, calls, signals } = fakePort();
    const view = mount(port);
    await at(MINUTE);
    view.unmount();
    await at(10 * MINUTE);
    expect(calls()).toBe(1);
    expect(signals[0].aborted).toBe(false);
  });

  it("TC-QRP-18 (d1), (d2): a failed refresh shows Thử lại and never retries on its own", async () => {
    for (const hide of [false, true]) {
      vi.setSystemTime(T0);
      const { port, calls } = fakePort([{}, { error: pairingIssueError("PAIRING_UNAVAILABLE") }]);
      const view = mount(port);
      await at(3 * MINUTE); touch();
      await at(300_000);
      expect(calls()).toBe(2);
      expect(screen.queryByTestId("pairing-qr-image")).toBeNull();
      expect(screen.getByRole("alert")).toHaveTextContent("Chưa tạo được mã QR. Vui lòng thử lại.");
      // DEC-QRP-19: the note stays while the panel shows an error.
      expect(screen.getByTestId("pairing-warning")).toHaveTextContent(PAIRING_WARNING);
      if (hide) { await at(310_000); act(() => setVisibility("hidden")); }
      await at(320_000); touch();
      if (hide) { await at(330_000); act(() => setVisibility("visible")); }
      await at(340_000);
      expect(calls()).toBe(2);
      fireEvent.click(screen.getByTestId("pairing-retry"));
      await act(async () => { await vi.advanceTimersByTimeAsync(0); });
      expect(calls()).toBe(3);
      view.unmount();
    }
  });

  it("TC-QRP-18 (e): a held refresh is not doubled when the tab shows again", async () => {
    const { port, calls } = fakePort([{}, { at: T0 + 303_000 }]);
    mount(port);
    await at(3 * MINUTE); touch();
    await at(300_000);
    expect(screen.queryByTestId("pairing-qr-image")).toBeNull();
    expect(screen.getByTestId("pairing-panel-status")).toHaveTextContent(PAIRING_LOADING_MESSAGE);
    await at(301_000); act(() => setVisibility("hidden"));
    await at(302_000); act(() => setVisibility("visible"));
    expect(calls()).toBe(2);
    await at(303_000);
    expect(shownToken()).toBe(tokenOf(1));
    expect(calls()).toBe(2);
  });

  it("TC-QRP-18 (f'): a refresh that fails after 20 s shows Thử lại, with one request in between", async () => {
    const { port, calls } = fakePort([{}, { at: T0 + 320_000, error: pairingIssueError("PAIRING_UNAVAILABLE") }]);
    mount(port);
    await at(3 * MINUTE); touch();
    await at(319_999);
    expect(calls()).toBe(2);
    expect(screen.getByTestId("pairing-panel-status")).toHaveTextContent(PAIRING_LOADING_MESSAGE);
    await at(320_000);
    expect(screen.getByRole("alert")).toHaveTextContent("Chưa tạo được mã QR. Vui lòng thử lại.");
    await at(340_000);
    expect(calls()).toBe(2);
    fireEvent.click(screen.getByTestId("pairing-retry"));
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    expect(calls()).toBe(3);
  });

  it("TC-QRP-18 (g), (g'): closing aborts the held request and drops its code; reopening sends one new request", async () => {
    for (const reopenAt of [10_000, 6_000]) {
      vi.setSystemTime(T0);
      const { port, calls, signals } = fakePort([{ at: T0 + 8_000 }, { at: T0 + 9_000 }]);
      const first = mount(port);
      await at(0);
      expect(screen.getByTestId("pairing-panel-status")).toHaveTextContent(PAIRING_LOADING_MESSAGE);
      // DEC-QRP-19: the note shows while the first code is being created.
      expect(screen.getByTestId("pairing-warning")).toHaveTextContent(PAIRING_WARNING);
      await at(5_000);
      first.unmount();
      expect(signals[0].aborted).toBe(true);
      await at(reopenAt);
      mount(port);
      await at(reopenAt + 1);
      expect(calls()).toBe(2);
      expect(signals[1].aborted).toBe(false);
      await at(12_000);
      expect(shownToken()).toBe(tokenOf(1));
      expect(drawn()).not.toContain(`${ORIGIN}/#pair-token=${tokenOf(0)}`);
      cleanup();
      vi.mocked(qrImage.drawPairingQr).mockClear();
    }
  });

  it("TC-QRP-18 (h): interactions and a short hide keep the same code until T0+300 s", async () => {
    const { port, calls } = fakePort();
    mount(port);
    await at(0);
    const first = shownToken();
    for (let t = 10_000; t <= 290_000; t += 10_000) {
      await at(t); touch();
      if (t === 100_000) act(() => setVisibility("hidden"));
      if (t === 110_000) act(() => setVisibility("visible"));
    }
    await at(299_999);
    expect(calls()).toBe(1);
    expect(shownToken()).toBe(first);
    await at(300_000);
    expect(calls()).toBe(2);
  });
});

describe("TC-QRP-06, TC-QRP-05 (file): copy and download the image", () => {
  async function shown() {
    const port: IDevicePairingPort = {
      redeemCode: vi.fn(),
      issueCode: vi.fn(async () => ({ token: tokenOf(0), serverNow: Date.UTC(2026, 11, 6, 8, 0), expiresAt: Date.UTC(2026, 11, 6, 8, 5) })),
    };
    render(<div data-testid="settings-drawer"><PairingQrPanel port={port} timeZone="Asia/Saigon" origin={ORIGIN}
      storeName="Quán Thử" storeNo={12} /></div>);
    await screen.findByTestId("pairing-qr-image");
  }

  it("(a), (c): copies one image/png item of the code shown, never text", async () => {
    const write = vi.fn(async () => undefined);
    const writeText = vi.fn(async () => undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { write, writeText } });
    class FakeClipboardItem { constructor(readonly items: Record<string, Promise<Blob>>) {} }
    vi.stubGlobal("ClipboardItem", FakeClipboardItem);
    await shown();
    fireEvent.click(screen.getByTestId("pairing-copy-image"));
    expect(write).toHaveBeenCalledTimes(1);
    const [items] = write.mock.calls[0] as unknown as [FakeClipboardItem[]];
    expect(items).toHaveLength(1);
    expect(Object.keys(items[0].items)).toEqual(["image/png"]);
    expect(vi.mocked(qrImage.renderPairingImage).mock.calls[0][0]).toEqual({
      link: `${ORIGIN}/#pair-token=${tokenOf(0)}`, storeName: "Quán Thử", expiryLine: "Hết hạn lúc 15:05 06/12/2026" });
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith(PAIRING_COPIED_MESSAGE));
    expect(writeText).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("(b): without ClipboardItem the panel says so and the download still works", async () => {
    vi.stubGlobal("ClipboardItem", undefined);
    const write = vi.fn();
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { write, writeText: vi.fn() } });
    const created = vi.fn(() => "blob:pairing");
    const revoked = vi.fn();
    Object.assign(URL, { createObjectURL: created, revokeObjectURL: revoked });
    const clicks: Array<{ href: string; download: string }> = [];
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      clicks.push({ href: this.href, download: this.download });
    });
    await shown();
    fireEvent.click(screen.getByTestId("pairing-copy-image"));
    expect(toast.error).toHaveBeenCalledWith(PAIRING_COPY_FAILED_MESSAGE);
    expect(write).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId("pairing-download-image"));
    await waitFor(() => expect(clicks).toEqual([{ href: "blob:pairing", download: "ghep-may-quan-0012-1505.png" }]));
    await waitFor(() => expect(revoked).toHaveBeenCalledWith("blob:pairing"), { timeout: 2000 });
    vi.unstubAllGlobals();
  });

  it("has no control that copies or names a link", async () => {
    await shown();
    for (const button of screen.getAllByRole("button")) expect(button.textContent ?? "").not.toMatch(/link|liên kết/i);
  });
});
