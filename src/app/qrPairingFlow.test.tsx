import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import toast from "react-hot-toast";
import type { AppPorts, IAuthRepo } from "@/ports";
import { createAppPorts } from "./runtimePorts";
import { createMockPairingTestControl, type MockPairingTestPlan } from "@/adapters/mock/devicePairingPort";
import { PortsContext } from "@/features/shared/portsContext";
import { usePermissionSession } from "@/features/shared/permissionSession";
import { pairStoreForSession } from "@/features/session/sessionFlow";
import { sessionQueryKeys } from "@/features/session/useSessionFlow";
import { AppError } from "@/core/appError";
import { pairingErrorMessages, PAIRING_CREATE_STORE_TAB_MESSAGE, PAIRING_EMBEDDED_BROWSER_HINT, PAIRING_REDEEMING_MESSAGE } from "@/core/pairingErrors";
import { App } from "./App";
import { useAppStore } from "./useAppStore";
import { consumePairingTarget, PAIRING_TARGET_KEY, resetPairingAttemptStore, startPairingLinkInbox, usePairingAttemptStore } from "./pairingAttempt";
import { pairingQrModules, PAIRING_QR_MARGIN } from "./drawers/admin/pairingQrImage";

vi.mock("react-hot-toast", () => ({ default: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }) }));
// The real reader with jsqr; jsdom has no canvas, so the rasterizer returns the RGBA a test stored per file name.
const imageReader = vi.hoisted(() => ({
  loadDecoder: null as null | (() => Promise<never>),
  images: new Map<string, { data: Uint8ClampedArray; width: number; height: number }>(),
}));
vi.mock("./pairingImageReader", async importOriginal => {
  const actual = await importOriginal<typeof import("./pairingImageReader")>();
  return {
    ...actual,
    browserPairingImageReader: (origins: readonly (string | undefined)[]) => ({
      ...actual.browserPairingImageReader(origins),
      loadDecoder: () => (imageReader.loadDecoder ?? actual.loadJsQr)(),
      rasterize: async (file: Blob) => {
        const image = imageReader.images.get((file as File).name);
        if (!image) throw new Error("no image");
        return image;
      },
    }),
  };
});

const TOKEN_A = "A".repeat(20) + "a-_" + "1".repeat(20);
const TOKEN_A2 = "B".repeat(20) + "b-_" + "2".repeat(20);
const KEY_B = "0022-X8F3QA";
const ALREADY = pairingErrorMessages.PAIRING_ALREADY_PAIRED;

type Ports = AppPorts & Required<Pick<AppPorts, "devicePairing">>;
const clients: QueryClient[] = [];
const stops: Array<() => void> = [];

beforeEach(() => {
  imageReader.loadDecoder = null;
  imageReader.images.clear();
  resetPairingAttemptStore();
  useAppStore.setState({ screen: "landing", rePairingStore: false, sessionNotice: null, updateRequired: false });
  usePermissionSession.setState({ compatibilityBlocked: false, session: null, requiredPinSession: null });
  window.history.replaceState(null, "", "/");
  sessionStorage.clear();
});
afterEach(() => {
  cleanup();
  stops.splice(0).forEach(stop => stop());
  clients.splice(0).forEach(client => client.clear());
  useAppStore.getState().setCurrentEmployee(null);
  usePermissionSession.getState().clear();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

function deferred<T = void>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(done => { resolve = done; });
  return { promise, resolve };
}

function makePorts(plan: MockPairingTestPlan = { tokens: [{ token: TOKEN_A, result: { kind: "paired", storeNo: 11 } },
  { token: TOKEN_A2, result: { kind: "paired", storeNo: 11 } }] }, qrPairing = true) {
  const control = createMockPairingTestControl(plan);
  const ports = createAppPorts({ mode: "mock", qrPairing, qrPairingTestControl: control }) as Ports;
  return { ports, control };
}

function renderApp(ports: AppPorts, reload = vi.fn(), unpairedCached = false) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  clients.push(client);
  if (unpairedCached) client.setQueryData(sessionQueryKeys.storeSession, { status: "unpaired", session: null });
  render(<PortsContext.Provider value={ports}><QueryClientProvider client={client}><App reload={reload} /></QueryClientProvider></PortsContext.Provider>);
  return { client, reload };
}

/** Opens `/#…` as a new page: the inbox reads the address bar before the first render. */
function openLink(fragment: string, enabled = true) {
  window.history.replaceState(null, "", `/#${fragment}`);
  stops.push(startPairingLinkInbox(enabled));
}

/** Changes the fragment of the open page, as opening a link in the same tab does. */
async function changeHash(fragment: string) {
  await act(async () => {
    window.location.hash = fragment;
    await new Promise(resolve => setTimeout(resolve, 0));
  });
}

const redeems = (control: ReturnType<typeof makePorts>["control"]) => control.log.filter(entry => entry.name === "redeemCode");

const be32 = (value: number) => [value >>> 24 & 255, value >>> 16 & 255, value >>> 8 & 255, value & 255];
/** A PNG file whose header reads 400 × 400 and whose pixels, for the reader, are a QR of `text`. */
function qrImageFile(name: string, text: string) {
  const modules = pairingQrModules(text);
  const size = (modules.length + PAIRING_QR_MARGIN * 2) * 4;
  const data = new Uint8ClampedArray(size * size * 4).fill(255);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    if (modules[Math.floor(y / 4) - PAIRING_QR_MARGIN]?.[Math.floor(x / 4) - PAIRING_QR_MARGIN]) {
      data.fill(0, (y * size + x) * 4, (y * size + x) * 4 + 3);
    }
  }
  imageReader.images.set(name, { data, width: size, height: size });
  const header = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, ...be32(13), 0x49, 0x48, 0x44, 0x52, ...be32(400), ...be32(400), 8, 6, 0, 0, 0, ...be32(0)];
  return new File([new Uint8Array(header)], name, { type: "image/png" });
}
const linkOf = (token: string, origin = window.location.origin) => `${origin}/#pair-token=${token}`;
async function chooseImage(file: File) {
  await waitFor(() => expect(screen.getByTestId("pairing-import-button")).toBeEnabled());
  fireEvent.change(screen.getByTestId("pairing-import-input"), { target: { files: [file] } });
}
async function openPairingScreen(ports: AppPorts, reload = vi.fn()) {
  const rendered = renderApp(ports, reload);
  fireEvent.click(await screen.findByTestId("go-store-pairing"));
  return rendered;
}

describe("QR pairing link on the pairing screen", () => {
  it("TC-QRP-04 (mock): an unpaired device redeems the link and reaches the PIN screen of store A", async () => {
    const { ports, control } = makePorts();
    const gate = deferred();
    const redeem = ports.devicePairing.redeemCode.bind(ports.devicePairing);
    vi.spyOn(ports.devicePairing, "redeemCode").mockImplementation(async token => { await gate.promise; return redeem(token); });
    openLink(`pair-token=${TOKEN_A}`);
    expect(window.location.href).not.toContain("#");
    renderApp(ports);

    expect(await screen.findByTestId("pairing-status")).toHaveTextContent(PAIRING_REDEEMING_MESSAGE);
    expect(screen.getByTestId("store-pairing-screen")).toBeInTheDocument();
    expect(control.log.map(entry => entry.name)).toContain("beginPairingAttempt");
    await act(async () => { gate.resolve(); });
    await screen.findByTestId("passcode-screen");
    expect(toast.success).toHaveBeenCalledWith("Đã ghép thiết bị");
    expect(await ports.auth.getStoreSession()).toMatchObject({ storeNo: 11 });
    expect(redeems(control)).toEqual([{ name: "redeemCode", tokenIndex: 0 }]);
    expect(JSON.stringify({ ...sessionStorage, ...localStorage })).not.toContain(TOKEN_A);
  });

  it("TC-QRP-11 (client): malformed links show PAIRING_CODE_INVALID without a request", async () => {
    for (const fragment of ["pair-token=abc", `pair-token=${TOKEN_A}&x=1`]) {
      resetPairingAttemptStore();
      useAppStore.setState({ screen: "landing" });
      const { ports, control } = makePorts();
      openLink(fragment);
      renderApp(ports);
      expect(await screen.findByTestId("pairing-status")).toHaveTextContent(pairingErrorMessages.PAIRING_CODE_INVALID);
      expect(window.location.href).not.toContain("#");
      expect(redeems(control)).toHaveLength(0);
      cleanup();
    }
  });

  it("TC-QRP-08, TC-QRP-10 (a) (giao diện): server codes show their message and keep key entry and image import usable", async () => {
    for (const [code, message] of [["PAIRING_CODE_INVALID", pairingErrorMessages.PAIRING_CODE_INVALID],
      ["PAIRING_STORE_SUSPENDED", "Quán đang tạm ngưng nên chưa ghép được máy."],
      ["PAIRING_RATE_LIMITED", pairingErrorMessages.PAIRING_RATE_LIMITED],
      ["PAIRING_UNAVAILABLE", pairingErrorMessages.PAIRING_UNAVAILABLE]] as const) {
      resetPairingAttemptStore();
      useAppStore.setState({ screen: "landing" });
      const { ports } = makePorts({ tokens: [{ token: TOKEN_A, result: { kind: "error", code } }] });
      openLink(`pair-token=${TOKEN_A}`);
      renderApp(ports);
      await waitFor(() => expect(screen.getByTestId("pairing-status")).toHaveTextContent(message));
      expect(screen.getByTestId("store-key-input")).toBeEnabled();
      expect(screen.getByTestId("pairing-import-button")).toBeEnabled();
      expect(screen.getByTestId("go-passcode")).toBeEnabled();
      cleanup();
    }
  });

  it("PAIRING_UNAVAILABLE refreshes the store session when the attempt was not abandoned; a code error does not", async () => {
    const reads: Record<string, number> = {};
    for (const code of ["PAIRING_UNAVAILABLE", "PAIRING_CODE_INVALID"] as const) {
      resetPairingAttemptStore();
      useAppStore.setState({ screen: "landing" });
      const { ports } = makePorts({ tokens: [{ token: TOKEN_A, result: { kind: "error", code } }] });
      const read = vi.spyOn(ports.auth, "getStoreSession");
      openLink(`pair-token=${TOKEN_A}`);
      renderApp(ports);
      await waitFor(() => expect(screen.getByTestId("pairing-status")).toHaveTextContent(pairingErrorMessages[code]));
      await new Promise(resolve => setTimeout(resolve, 20));
      reads[code] = read.mock.calls.length;
      cleanup();
    }
    // Both runs read the session once to decide the link may be exchanged; only PAIRING_UNAVAILABLE reads it again.
    expect(reads.PAIRING_UNAVAILABLE).toBe(reads.PAIRING_CODE_INVALID + 1);
  });

  it("opens the update screen when the exchange meets WRITE_PROTOCOL_UNSUPPORTED", async () => {
    const { ports } = makePorts();
    vi.spyOn(ports.devicePairing, "redeemCode").mockRejectedValue(new AppError("WRITE_PROTOCOL_UNSUPPORTED", "x"));
    openLink(`pair-token=${TOKEN_A}`);
    renderApp(ports);
    expect(await screen.findByTestId("compatibility-update-gate")).toBeInTheDocument();
    expect(screen.queryByText(/Hãy quét lại mã QR/)).toBeNull();
  });

  it("TC-QRP-07 (e): a second link during the exchange is dropped", async () => {
    const { ports, control } = makePorts();
    const gate = deferred();
    const redeem = ports.devicePairing.redeemCode.bind(ports.devicePairing);
    vi.spyOn(ports.devicePairing, "redeemCode").mockImplementation(async token => { await gate.promise; return redeem(token); });
    stops.push(startPairingLinkInbox(true));
    renderApp(ports);
    await screen.findByTestId("landing-screen");
    await changeHash(`pair-token=${TOKEN_A}`);
    await screen.findByTestId("pairing-status");
    await changeHash(`pair-token=${TOKEN_A2}`);
    expect(window.location.href).not.toContain("#");
    await act(async () => { gate.resolve(); });
    await screen.findByTestId("passcode-screen");
    expect(redeems(control)).toEqual([{ name: "redeemCode", tokenIndex: 0 }]);
  });

  it("TC-QRP-07 (f1), (f2): key and link attempts exclude each other", async () => {
    const { ports, control } = makePorts();
    const keyGate = deferred();
    const pair = ports.auth.pairStore.bind(ports.auth);
    vi.spyOn(ports.auth, "pairStore").mockImplementation(async key => { await keyGate.promise; return pair(key); });
    stops.push(startPairingLinkInbox(true));
    renderApp(ports);
    fireEvent.click(await screen.findByTestId("go-store-pairing"));
    fireEvent.change(screen.getByTestId("store-key-input"), { target: { value: KEY_B } });
    fireEvent.click(screen.getByTestId("go-passcode"));
    await changeHash(`pair-token=${TOKEN_A}`);
    expect(window.location.href).not.toContain("#");
    await act(async () => { keyGate.resolve(); });
    await screen.findByTestId("passcode-screen");
    expect(redeems(control)).toHaveLength(0);
    expect(await ports.auth.getStoreSession()).toMatchObject({ storeNo: 22 });
  });

  it("TC-QRP-07 (f2): during a link attempt only the key field and the two exits stay usable", async () => {
    const { ports } = makePorts();
    vi.spyOn(ports.devicePairing, "redeemCode").mockImplementation(() => new Promise(() => undefined));
    const pairStore = vi.spyOn(ports.auth, "pairStore");
    openLink(`pair-token=${TOKEN_A}`);
    renderApp(ports);
    await screen.findByTestId("pairing-status");
    expect(screen.getByTestId("go-passcode")).toBeDisabled();
    expect(screen.getByTestId("pairing-import-button")).toBeDisabled();
    expect(screen.getByTestId("store-key-input")).toBeEnabled();
    expect(screen.getByRole("button", { name: /Quay lại/ })).toBeEnabled();
    expect(screen.getByRole("button", { name: /Tạo quán mới/ })).toBeEnabled();
    fireEvent.change(screen.getByTestId("store-key-input"), { target: { value: KEY_B } });
    fireEvent.keyDown(screen.getByTestId("store-key-input"), { key: "Enter" });
    expect(pairStore).not.toHaveBeenCalled();
    expect(ports.devicePairing.redeemCode).toHaveBeenCalledOnce();
  });
});

describe("TC-QRP-14: a device that cannot take the code", () => {
  it("(a), (f): a paired device keeps its store for a valid or malformed link", async () => {
    for (const fragment of [`pair-token=${TOKEN_A}`, "pair-token=abc"]) {
      vi.mocked(toast.error).mockClear();
      useAppStore.setState({ screen: "landing" });
      const { ports, control } = makePorts();
      await pairStoreForSession(ports, KEY_B);
      openLink(fragment);
      renderApp(ports);
      await screen.findByTestId("passcode-screen");
      await waitFor(() => expect(toast.error).toHaveBeenCalledWith(ALREADY));
      expect(toast.error).toHaveBeenCalledTimes(1);
      expect(redeems(control)).toHaveLength(0);
      expect(await ports.auth.getStoreSession()).toMatchObject({ storeNo: 22 });
      cleanup();
    }
  });

  it("(c): during re-pairing after a key change the notice shows at once and the link is never exchanged", async () => {
    const { ports, control } = makePorts();
    renderApp(ports);
    await screen.findByTestId("landing-screen");
    act(() => useAppStore.getState().beginRotatedStorePairing());
    stops.push(startPairingLinkInbox(true));
    await changeHash(`pair-token=${TOKEN_A}`);
    expect(toast.error).toHaveBeenCalledWith(ALREADY);
    act(() => useAppStore.getState().finishRotatedStorePairing("storePairing"));
    await new Promise(resolve => setTimeout(resolve, 20));
    expect(redeems(control)).toHaveLength(0);
  });

  it("(d): image import stays off until the store session is known, and off for a paired device", async () => {
    const { ports } = makePorts();
    await pairStoreForSession(ports, KEY_B);
    const read = deferred();
    const getStoreSession = ports.auth.getStoreSession.bind(ports.auth);
    vi.spyOn(ports.auth, "getStoreSession").mockImplementation(async () => { await read.promise; return getStoreSession(); });
    renderApp(ports);
    fireEvent.click(await screen.findByTestId("go-store-pairing"));
    expect(screen.getByTestId("pairing-import-button")).toBeDisabled();
    await act(async () => { read.resolve(); });
    await new Promise(resolve => setTimeout(resolve, 20));
    expect(screen.getByTestId("store-pairing-screen")).toBeInTheDocument();
    expect(screen.getByTestId("pairing-import-button")).toBeDisabled();
  });

  it("(g): a suspended store keeps its screen without a notice", async () => {
    const { ports, control } = makePorts();
    vi.spyOn(ports.auth, "getStoreSession").mockResolvedValue({ storeId: "30000000-0000-4000-8000-000000000001", storeNo: 22, status: "suspended" });
    openLink(`pair-token=${TOKEN_A}`);
    renderApp(ports);
    await screen.findByText("Quán đang tạm ngưng");
    await new Promise(resolve => setTimeout(resolve, 20));
    expect(toast.error).not.toHaveBeenCalled();
    expect(redeems(control)).toHaveLength(0);
  });

  it("(h1): the create-store screen refuses the link, then the same link pairs after leaving it", async () => {
    const { ports, control } = makePorts();
    stops.push(startPairingLinkInbox(true));
    renderApp(ports);
    fireEvent.click(await screen.findByTestId("go-create-store"));
    await waitFor(() => expect(useAppStore.getState().screen).toBe("createStore"));
    await changeHash(`pair-token=${TOKEN_A}`);
    expect(toast.error).toHaveBeenCalledWith(PAIRING_CREATE_STORE_TAB_MESSAGE);
    expect(useAppStore.getState().screen).toBe("createStore");
    expect(redeems(control)).toHaveLength(0);
    act(() => useAppStore.getState().setScreen("landing"));
    await changeHash(`pair-token=${TOKEN_A}`);
    await screen.findByTestId("passcode-screen");
    expect(redeems(control)).toHaveLength(1);
  });

  it.each([false, true])("(h2), first half: a link read on load yields to the create-store screen this tab restores (session cached: %s)", async cached => {
    sessionStorage.setItem("pos.ownerCreate.attemptId", "01890a5d-ac96-774b-bcce-b302099a8057");
    const control = createMockPairingTestControl({ tokens: [{ token: TOKEN_A, result: { kind: "paired", storeNo: 11 } }] });
    const ports = createAppPorts({ mode: "mock", ownerCreateMock: true, qrPairing: true, qrPairingTestControl: control }) as Ports;
    expect(ports.storeProvisioning).toBeDefined();
    openLink(`pair-token=${TOKEN_A}`);
    // Cached: the table is checked in the first commit, so only the effect order keeps the restore first.
    renderApp(ports, vi.fn(), cached);
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(PAIRING_CREATE_STORE_TAB_MESSAGE));
    expect(useAppStore.getState().screen).toBe("createStore");
    expect(redeems(control)).toHaveLength(0);
    expect(control.log.map(entry => entry.name)).not.toContain("beginPairingAttempt");
  });

  it("(b): staff signed in on a paired device keep their session and the POS screen", async () => {
    const { ports, control } = makePorts();
    stops.push(startPairingLinkInbox(true));
    renderApp(ports);
    fireEvent.click(await screen.findByTestId("go-store-pairing"));
    fireEvent.change(screen.getByTestId("store-key-input"), { target: { value: "0001-X8F3QA" } });
    fireEvent.click(screen.getByTestId("go-passcode"));
    fireEvent.click(await screen.findByTestId("employee-30000000-0000-4000-8000-000000000011"));
    for (const digit of "123456") fireEvent.click(screen.getByTestId(`pin-${digit}`));
    fireEvent.click(screen.getByTestId("unlock-button"));
    await waitFor(() => expect(useAppStore.getState().currentEmployee).not.toBeNull());
    const employee = useAppStore.getState().currentEmployee;
    const screenBefore = useAppStore.getState().screen;
    await changeHash(`pair-token=${TOKEN_A}`);
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(ALREADY));
    await new Promise(resolve => setTimeout(resolve, 20));
    expect(window.location.hash).toBe("");
    expect(useAppStore.getState().currentEmployee).toBe(employee);
    expect(useAppStore.getState().screen).toBe(screenBefore);
    expect(redeems(control)).toHaveLength(0);
    expect(await ports.auth.getStoreSession()).toMatchObject({ storeNo: 1 });
  });

  const createStorePorts = () => {
    sessionStorage.setItem("pos.ownerCreate.attemptId", "01890a5d-ac96-774b-bcce-b302099a8057");
    const control = createMockPairingTestControl({ tokens: [{ token: TOKEN_A, result: { kind: "paired", storeNo: 11 } }] });
    const ports = createAppPorts({ mode: "mock", ownerCreateMock: true, qrPairing: true, qrPairingTestControl: control }) as Ports;
    return { ports, control };
  };

  it("(h3): a suspended store with an unfinished create-store attempt keeps its screen without a notice", async () => {
    const { ports, control } = createStorePorts();
    vi.spyOn(ports.auth, "getStoreSession").mockResolvedValue({ storeId: "30000000-0000-4000-8000-000000000001", storeNo: 22, status: "suspended" });
    openLink(`pair-token=${TOKEN_A}`);
    renderApp(ports);
    await screen.findByText("Quán đang tạm ngưng");
    await new Promise(resolve => setTimeout(resolve, 20));
    expect(window.location.hash).toBe("");
    expect(toast.error).not.toHaveBeenCalled();
    expect(redeems(control)).toHaveLength(0);
    expect(control.log.map(entry => entry.name)).not.toContain("beginPairingAttempt");
  });

  it("(h4): a paired device with an unfinished create-store attempt gets the paired notice, not the create-store one", async () => {
    const { ports, control } = createStorePorts();
    vi.spyOn(ports.auth, "getStoreSession").mockResolvedValue({ storeId: "30000000-0000-4000-8000-000000000001", storeNo: 22, status: "active" });
    openLink(`pair-token=${TOKEN_A}`);
    renderApp(ports);
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(ALREADY));
    await new Promise(resolve => setTimeout(resolve, 20));
    expect(toast.error).not.toHaveBeenCalledWith(PAIRING_CREATE_STORE_TAB_MESSAGE);
    expect(window.location.hash).toBe("");
    expect(redeems(control)).toHaveLength(0);
    expect(screen.queryByTestId("create-store-screen")).toBeNull();
  });

  it("(i): a failed store session read only shows the query's own toast", async () => {
    const { ports, control } = makePorts();
    vi.spyOn(ports.auth, "getStoreSession").mockRejectedValue(new AppError("AUTH_REQUIRED", "Phiên cửa hàng không hợp lệ."));
    openLink(`pair-token=${TOKEN_A}`);
    renderApp(ports);
    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    await new Promise(resolve => setTimeout(resolve, 20));
    expect(toast.error).toHaveBeenCalledTimes(1);
    expect(toast.error).not.toHaveBeenCalledWith(ALREADY);
    expect(redeems(control)).toHaveLength(0);
  });

  it("only the pairing screen has the image import button", async () => {
    const { ports } = makePorts();
    renderApp(ports);
    await screen.findByTestId("landing-screen");
    expect(screen.queryByTestId("pairing-import-button")).toBeNull();
    fireEvent.click(screen.getByTestId("go-store-pairing"));
    expect(screen.getByTestId("pairing-import-button")).toBeInTheDocument();
  });
});

describe("TC-QRP-07 (f6): abandoning an attempt reloads the page", () => {
  it("(f6-a) key, link and image: abandon before reload, cover the toaster, ignore the late result", async () => {
    for (const kind of ["key", "link", "image"] as const) {
      resetPairingAttemptStore();
      sessionStorage.clear();
      vi.mocked(toast.success).mockClear();
      useAppStore.setState({ screen: "landing" });
      const { ports, control } = makePorts();
      const gate = deferred();
      const order: string[] = [];
      const reload = vi.fn(() => { order.push("reload"); });
      const abandon = ports.auth.abandonPairingAttempt.bind(ports.auth);
      vi.spyOn(ports.auth, "abandonPairingAttempt").mockImplementation(() => { order.push("abandon"); abandon(); });
      if (kind === "key") {
        const pair = ports.auth.pairStore.bind(ports.auth);
        vi.spyOn(ports.auth, "pairStore").mockImplementation(async key => { await gate.promise; return pair(key); });
      } else if (kind === "link") {
        const redeem = ports.devicePairing.redeemCode.bind(ports.devicePairing);
        vi.spyOn(ports.devicePairing, "redeemCode").mockImplementation(async token => { await gate.promise; return redeem(token); });
        openLink(`pair-token=${TOKEN_A}`);
      } else {
        // The image attempt is held while the reader library loads.
        imageReader.loadDecoder = async () => {
          order.push("loadDecoder");
          await gate.promise;
          return (await import("./pairingImageReader")).loadJsQr() as never;
        };
      }
      const begin = ports.auth.beginPairingAttempt.bind(ports.auth);
      vi.spyOn(ports.auth, "beginPairingAttempt").mockImplementation(() => { order.push("begin"); begin(); });
      const { client } = renderApp(ports, reload);
      if (kind === "key") {
        fireEvent.click(await screen.findByTestId("go-store-pairing"));
        fireEvent.change(screen.getByTestId("store-key-input"), { target: { value: KEY_B } });
        fireEvent.click(screen.getByTestId("go-passcode"));
      } else if (kind === "image") {
        fireEvent.click(await screen.findByTestId("go-store-pairing"));
        await chooseImage(qrImageFile("a.png", linkOf(TOKEN_A)));
        await waitFor(() => expect(order).toEqual(["begin", "loadDecoder"]));
        order.length = 0;
      } else {
        await screen.findByTestId("pairing-status");
      }
      const log = control.log.map(entry => entry.name);
      expect(log.filter(name => name === "beginPairingAttempt")).toHaveLength(1);
      expect(log.indexOf("beginPairingAttempt")).toBeLessThan(log.indexOf(kind === "key" ? "pairStore" : "redeemCode") === -1
        ? Infinity : log.indexOf(kind === "key" ? "pairStore" : "redeemCode"));
      if (kind !== "image") order.splice(0);

      fireEvent.click(screen.getByRole("button", { name: /Quay lại/ }));
      expect(order).toEqual(["abandon", "reload"]);
      expect(sessionStorage.getItem(PAIRING_TARGET_KEY)).toBe("landing");
      const overlay = screen.getByTestId("pairing-reload-overlay");
      expect(overlay).toHaveTextContent("Đang tải lại…");
      expect(Number(overlay.style.zIndex)).toBeGreaterThan(9999);
      const buttons = overlay.querySelectorAll("button");
      expect(buttons).toHaveLength(1);
      fireEvent.click(buttons[0]);
      expect(reload).toHaveBeenCalledTimes(2);

      // The late result refreshes no query (the key flow itself still reads the session inside its exchange).
      const invalidate = vi.spyOn(client, "invalidateQueries");
      await act(async () => { gate.resolve(); });
      await new Promise(resolve => setTimeout(resolve, 20));
      expect(invalidate, kind).not.toHaveBeenCalled();
      expect(toast.success).not.toHaveBeenCalled();
      expect(screen.getByTestId("store-pairing-screen")).toBeInTheDocument();
      if (kind === "image") expect(redeems(control)).toHaveLength(0);
      cleanup();
    }
  });

  it("(f6-b) without an attempt the exits change screen as today", async () => {
    const { ports } = makePorts();
    const abandon = vi.spyOn(ports.auth, "abandonPairingAttempt");
    const { reload } = renderApp(ports);
    fireEvent.click(await screen.findByTestId("go-store-pairing"));
    fireEvent.click(screen.getByRole("button", { name: /Quay lại/ }));
    expect(await screen.findByTestId("landing-screen")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("go-store-pairing"));
    fireEvent.click(screen.getByRole("button", { name: /Tạo quán mới/ }));
    await waitFor(() => expect(useAppStore.getState().screen).toBe("createStore"));
    expect(abandon).not.toHaveBeenCalled();
    expect(reload).not.toHaveBeenCalled();
  });

  it("(f6-c) the saved target yields to the user leaving the landing screen first", async () => {
    sessionStorage.setItem(PAIRING_TARGET_KEY, "createStore");
    consumePairingTarget();
    expect(sessionStorage.getItem(PAIRING_TARGET_KEY)).toBeNull();
    const { ports } = makePorts();
    const read = deferred();
    const getStoreSession = ports.auth.getStoreSession.bind(ports.auth);
    vi.spyOn(ports.auth, "getStoreSession").mockImplementationOnce(async () => { await read.promise; return getStoreSession(); });
    renderApp(ports);
    fireEvent.click(await screen.findByTestId("go-store-pairing"));
    await act(async () => { read.resolve(); });
    await new Promise(resolve => setTimeout(resolve, 20));
    expect(screen.getByTestId("store-pairing-screen")).toBeInTheDocument();
    expect(sessionStorage.getItem(PAIRING_TARGET_KEY)).toBeNull();
  });

  it("opens the saved create-store target when the first read is unpaired on the landing screen", async () => {
    sessionStorage.setItem(PAIRING_TARGET_KEY, "createStore");
    consumePairingTarget();
    const { ports } = makePorts();
    renderApp(ports);
    await waitFor(() => expect(useAppStore.getState().screen).toBe("createStore"));
    expect(usePairingAttemptStore.getState().pendingTarget).toBeNull();
  });

  it.each([["Quay lại", "landing"], ["Tạo quán mới", "createStore"]] as const)(
    "TC-QRP-23 (f): with the flag off a held key attempt leaves by “%s” as today", async (exit, target) => {
      const { ports } = makePorts({}, false);
      const gate = deferred();
      const pair = ports.auth.pairStore.bind(ports.auth);
      vi.spyOn(ports.auth, "pairStore").mockImplementation(async key => { await gate.promise; return pair(key); });
      const abandon = vi.spyOn(ports.auth, "abandonPairingAttempt");
      const { reload } = renderApp(ports);
      fireEvent.click(await screen.findByTestId("go-store-pairing"));
      fireEvent.change(screen.getByTestId("store-key-input"), { target: { value: KEY_B } });
      fireEvent.click(screen.getByTestId("go-passcode"));
      fireEvent.click(screen.getByRole("button", { name: new RegExp(exit) }));
      expect(abandon).not.toHaveBeenCalled();
      expect(reload).not.toHaveBeenCalled();
      expect(screen.queryByTestId("pairing-reload-overlay")).toBeNull();
      expect(sessionStorage.getItem(PAIRING_TARGET_KEY)).toBeNull();
      await waitFor(() => expect(useAppStore.getState().screen).toBe(target));
      await act(async () => { gate.resolve(); });
    });
});

describe("TC-QRP-23: flag texts", () => {
  const lose = (ports: AppPorts) => {
    let loseSession!: () => void;
    Object.assign(ports.auth, { onStoreSessionLost: ((listener: () => void) => { loseSession = listener; return () => undefined; }) as IAuthRepo["onStoreSessionLost"] });
    return () => loseSession();
  };

  it("(d) flag on: landing caption, pairing instructions and session loss notice mention the QR code", async () => {
    const { ports } = makePorts();
    const loseSession = lose(ports);
    renderApp(ports);
    expect(await screen.findByText("Nhập Store Key hoặc ảnh mã QR để ghép máy vào quán hiện có.")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("go-store-pairing"));
    expect(screen.getByTestId("store-pairing-instructions")).toHaveTextContent(
      "Nhập Store Key do quản lý cung cấp, hoặc quét mã QR trong Cài đặt của máy đã ghép.");
    expect(screen.getByTestId("store-pairing-instructions").parentElement?.className).not.toContain("[&_p]:whitespace-nowrap");
    fireEvent.change(screen.getByTestId("store-key-input"), { target: { value: KEY_B } });
    fireEvent.click(screen.getByTestId("go-passcode"));
    await screen.findByTestId("passcode-screen");
    act(() => loseSession());
    expect(await screen.findByText("Phiên ghép thiết bị đã mất hiệu lực. Hãy dùng Store Key hiện hành hoặc mã QR mới để ghép lại."))
      .toBeInTheDocument();
  });

  it("(a) flag off: the link is cleaned without a request and the three texts stay as today", async () => {
    const { ports } = makePorts({}, false);
    const loseSession = lose(ports);
    openLink(`pair-token=${TOKEN_A}`, false);
    expect(window.location.href).not.toContain("#");
    expect(usePairingAttemptStore.getState().pendingLink).toBeNull();
    renderApp(ports);
    expect(await screen.findByText("Nhập Store Key để ghép máy vào quán hiện có.")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("go-store-pairing"));
    expect(screen.getByTestId("store-pairing-instructions")).toHaveTextContent("Nhập Store Key do quản lý cung cấp để ghép thiết bị vào quán.");
    expect(screen.queryByTestId("pairing-import-button")).toBeNull();
    expect(screen.queryByTestId("pairing-status")).toBeNull();
    fireEvent.change(screen.getByTestId("store-key-input"), { target: { value: KEY_B } });
    fireEvent.click(screen.getByTestId("go-passcode"));
    await screen.findByTestId("passcode-screen");
    act(() => loseSession());
    expect(await screen.findByText("Phiên ghép thiết bị đã mất hiệu lực. Hãy dùng Store Key hiện hành để ghép lại.")).toBeInTheDocument();
  });
});

describe("TC-QRP-24: embedded browser hint", () => {
  it.each([
    ["Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36 Zalo android", true],
    ["Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) AppleWebKit/605.1.15 Mobile/15E148 [FBAN/FBIOS;FBAV/450.0]", true],
    ["Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36", false],
  ])("%s", async (userAgent, hinted) => {
    vi.spyOn(navigator, "userAgent", "get").mockReturnValue(userAgent);
    const { ports } = makePorts();
    openLink(`pair-token=${TOKEN_A}`);
    renderApp(ports);
    await screen.findByTestId("passcode-screen");
    if (hinted) expect(screen.getByTestId("embedded-browser-hint")).toHaveTextContent(PAIRING_EMBEDDED_BROWSER_HINT);
    else expect(screen.queryByTestId("embedded-browser-hint")).toBeNull();
  });
});

describe("UC-QRP-04: image import on the pairing screen", () => {
  it("TC-QRP-05, TC-QRP-28 (c) (thành phần): an image of the public or the open origin pairs the device", async () => {
    vi.stubEnv("VITE_PUBLIC_APP_ORIGIN", "https://pos.example.test");
    for (const origin of ["https://pos.example.test", window.location.origin]) {
      resetPairingAttemptStore();
      useAppStore.setState({ screen: "landing" });
      const { ports, control } = makePorts();
      await openPairingScreen(ports);
      await chooseImage(qrImageFile("a.png", linkOf(TOKEN_A, origin)));
      expect(await screen.findByTestId("passcode-screen")).toBeInTheDocument();
      expect(redeems(control).map(entry => entry.tokenIndex)).toEqual([0]);
      expect(toast.success).toHaveBeenCalledWith("Đã ghép thiết bị");
      cleanup();
    }
    vi.unstubAllEnvs();
  });

  it("TC-QRP-07 (f2) (ảnh), (f3): while reading, only the key field and the exits stay usable and a new link is dropped", async () => {
    const { ports, control } = makePorts();
    const gate = deferred();
    imageReader.loadDecoder = async () => {
      await gate.promise;
      return (await import("./pairingImageReader")).loadJsQr() as never;
    };
    const pairStore = vi.spyOn(ports.auth, "pairStore");
    stops.push(startPairingLinkInbox(true));
    await openPairingScreen(ports);
    await chooseImage(qrImageFile("a.png", linkOf(TOKEN_A)));
    await waitFor(() => expect(screen.getByTestId("pairing-status")).toHaveTextContent("Đang đọc mã…"));
    expect(screen.getByTestId("go-passcode")).toBeDisabled();
    expect(screen.getByTestId("pairing-import-button")).toBeDisabled();
    expect(screen.getByTestId("pairing-import-input")).toBeDisabled();
    expect(screen.getByTestId("store-key-input")).toBeEnabled();
    expect(screen.getByRole("button", { name: /Quay lại/ })).toBeEnabled();
    expect(screen.getByRole("button", { name: /Tạo quán mới/ })).toBeEnabled();
    fireEvent.change(screen.getByTestId("store-key-input"), { target: { value: KEY_B } });
    fireEvent.keyDown(screen.getByTestId("store-key-input"), { key: "Enter" });
    await changeHash(`pair-token=${TOKEN_A2}`);
    expect(window.location.href).not.toContain("#");
    await act(async () => { gate.resolve(); });
    expect(await screen.findByTestId("passcode-screen")).toBeInTheDocument();
    expect(redeems(control).map(entry => entry.tokenIndex)).toEqual([0]);
    expect(pairStore).not.toHaveBeenCalled();
  });

  it("TC-QRP-13 (a), (d), (r): a read failure ends the attempt with its message and no exchange", async () => {
    const tooLarge = qrImageFile("big.png", linkOf(TOKEN_A));
    Object.defineProperty(tooLarge, "size", { value: 10_485_761 });
    const cases: Array<[File, string, (() => Promise<never>) | null]> = [
      [tooLarge, pairingErrorMessages.PAIRING_IMAGE_TOO_LARGE, null],
      [qrImageFile("promo.png", "https://example.com/khuyen-mai"), pairingErrorMessages.PAIRING_IMAGE_NOT_POS, null],
      [qrImageFile("a.png", linkOf(TOKEN_A)), pairingErrorMessages.PAIRING_IMAGE_READER_UNAVAILABLE,
        () => Promise.reject(new TypeError("Failed to fetch dynamically imported module"))],
    ];
    for (const [file, message, loadDecoder] of cases) {
      resetPairingAttemptStore();
      useAppStore.setState({ screen: "landing" });
      imageReader.loadDecoder = loadDecoder;
      const { ports, control } = makePorts();
      await openPairingScreen(ports);
      await chooseImage(file);
      await waitFor(() => expect(screen.getByTestId("pairing-status")).toHaveTextContent(message));
      expect(redeems(control)).toHaveLength(0);
      expect(usePairingAttemptStore.getState().attempt).toBeNull();
      expect(screen.getByTestId("go-passcode")).toBeEnabled();
      expect(screen.getByTestId("pairing-import-button")).toBeEnabled();
      expect(screen.getByTestId("store-key-input")).toBeEnabled();
      cleanup();
    }
    expect(pairingErrorMessages.PAIRING_IMAGE_READER_UNAVAILABLE)
      .toBe("Chưa tải được bộ đọc ảnh. Hãy kiểm tra mạng rồi tải lại trang để thử lại.");
  });

  it("a server error after reading shows its message like the link flow", async () => {
    const { ports } = makePorts({ tokens: [{ token: TOKEN_A, result: { kind: "error", code: "PAIRING_CODE_INVALID" } }] });
    await openPairingScreen(ports);
    await chooseImage(qrImageFile("a.png", linkOf(TOKEN_A)));
    await waitFor(() => expect(screen.getByTestId("pairing-status")).toHaveTextContent(pairingErrorMessages.PAIRING_CODE_INVALID));
    expect(screen.getByTestId("pairing-import-button")).toBeEnabled();
  });
});
