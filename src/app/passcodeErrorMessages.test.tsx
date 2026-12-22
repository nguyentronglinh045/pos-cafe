import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppError, type AppErrorCode } from "@/core/appError";
import { PortsContext } from "@/features/shared/portsContext";
import type { IForgotOwnerPinPort } from "@/ports/ownerRecovery";
import { createAppPorts } from "./runtimePorts";
import { PasscodeScreen } from "./screens/PasscodeScreen";
import { usePinLockoutStore } from "./pinLockoutStore";
import { useAppStore } from "./useAppStore";
import { toToastError } from "./appErrors";

type Outcome = { error: Error } | { session: unknown };
const state = vi.hoisted(() => ({
  code: "INVALID_PIN" as AppErrorCode,
  queue: [] as Outcome[],
  calls: [] as { employeeId: string; pin: string }[],
  unpairs: 0,
}));
vi.mock("@/features/session", () => ({
  useActiveEmployeesQuery: () => ({ data: [
    { id: "owner-1", name: "Chủ quán" },
    { id: "cashier-a", name: "Thu ngân A" },
    { id: "cashier-b", name: "Thu ngân B" },
  ], isLoading: false }),
  useStoreSessionQuery: () => ({ data: { session: { storeNo: 1, storeId: "store-a", status: "active" } } }),
  useUnpairStoreMutation: () => ({ isPending: false,
    mutate: (_input: undefined, options: { onSuccess: () => void }) => { state.unpairs += 1; options.onSuccess(); } }),
  useVerifyEmployeeMutation: () => ({ isPending: false,
    mutate: (request: { employeeId: string; pin: string },
      options: { onError: (error: Error) => void; onSuccess: (session: unknown) => void }) => {
      state.calls.push(request);
      const next = state.queue.shift() ?? { error: new AppError(state.code, "backend detail must not be shown") };
      if ("error" in next) options.onError(next.error);
      else options.onSuccess(next.session);
    },
  }),
}));

const lockout = { lockedUntil: "2026-12-21T08:20:00+00:00", retryAfterSeconds: 600, storeTimezone: "Asia/Ho_Chi_Minh" };
const invalid = (failedAttempts?: number) => ({ error: new AppError("INVALID_PIN", "PIN không đúng.",
  failedAttempts === undefined ? undefined : { failedAttempts, remainingAttempts: 10 - failedAttempts }) });
const locked = (cause: unknown) =>
  ({ error: new AppError("EMPLOYEE_PIN_LOCKED", "server lock message must not be shown", cause) });
const keypad = () => [..."0123456789"].map(digit => screen.getByTestId(`pin-${digit}`))
  .concat(screen.getByTestId("pin-backspace"), screen.getByTestId("unlock-button"));

function renderScreen(forgotOwnerPin?: IForgotOwnerPinPort) {
  const ports = createAppPorts({ mode: "mock" });
  return render(
    <PortsContext.Provider value={forgotOwnerPin ? { ...ports, forgotOwnerPin } : ports}>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <PasscodeScreen />
      </QueryClientProvider>
    </PortsContext.Provider>,
  );
}

function submit(employeeId: string, pin = "000000") {
  fireEvent.click(screen.getByTestId(`employee-${employeeId}`));
  for (const digit of pin) fireEvent.click(screen.getByTestId(`pin-${digit}`));
  fireEvent.click(screen.getByTestId("unlock-button"));
}

const advance = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });

beforeEach(() => {
  state.code = "INVALID_PIN";
  state.queue = [];
  state.calls = [];
  state.unpairs = 0;
  usePinLockoutStore.getState().clearAll();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  usePinLockoutStore.getState().clearAll();
});

describe("passcode error contexts", () => {
  it.each([
    ["INVALID_PIN", "PIN không đúng. Vui lòng thử lại."],
    ["AUTH_REQUIRED", "Phiên cửa hàng không còn hợp lệ. Vui lòng ghép quán lại."],
  ] as const)("shows the exact %s message without backend detail", (code, message) => {
    state.code = code;
    renderScreen();
    submit("owner-1", "123456");
    expect(screen.getByText(message)).toBeVisible();
    expect(screen.getByTestId("pin-error")).toHaveTextContent(message);
    expect(screen.queryByText("backend detail must not be shown")).not.toBeInTheDocument();
  });

  it("shakes for 500 ms after the last wrong PIN and leaves no timer behind on unmount", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const shaking = () => document.querySelector(".animate-\\[pin-shake_0\\.45s_ease\\]");
    const clear = vi.spyOn(globalThis, "clearTimeout");
    const set = vi.spyOn(globalThis, "setTimeout");
    const shakeTimers = () => set.mock.calls.flatMap(([, delay], index) => (delay === 500 ? [set.mock.results[index].value] : []));
    const view = renderScreen();
    submit("cashier-a");
    advance(300);
    submit("cashier-a");
    advance(300);
    expect(shaking()).not.toBeNull();
    advance(200);
    expect(shaking()).toBeNull();
    submit("cashier-a");
    view.unmount();
    expect(shakeTimers()).toHaveLength(3);
    expect(clear).toHaveBeenCalledWith(shakeTimers()[2]);
    set.mockRestore();
    clear.mockRestore();
  });
});

describe("TC-PINL-03 P1 and P2", () => {
  it("warns from the sixth failure and never disables the keypad", () => {
    state.queue = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(invalid);
    renderScreen();
    for (let n = 1; n <= 9; n++) {
      submit("cashier-a");
      const expected = n <= 5 ? "PIN không đúng. Vui lòng thử lại."
        : `PIN không đúng. Bạn đã nhập sai ${n} lần. Sai thêm ${10 - n} lần, đăng nhập bằng PIN sẽ bị chặn 10 phút.`;
      expect(screen.getByTestId("pin-error")).toHaveTextContent(expected);
      // The PIN box is empty again after every attempt.
      expect(screen.getByLabelText("PIN hiện tại").querySelectorAll(".bg-pos-ink")).toHaveLength(0);
      expect(screen.getByTestId("unlock-button")).toBeDisabled();
      for (const key of keypad().slice(0, 11)) expect(key).toBeEnabled();
      expect(screen.queryByTestId("pin-lockout-message")).not.toBeInTheDocument();
    }
    expect(state.calls).toHaveLength(9);
  });
});

describe("unpairing the device", () => {
  it("drops every remembered PIN lockout", () => {
    state.queue = [locked(lockout)];
    renderScreen();
    submit("cashier-a");
    expect(screen.getByTestId("pin-lockout-message")).toBeVisible();
    expect(usePinLockoutStore.getState().entries.size).toBe(1);
    fireEvent.click(screen.getByText("Gỡ ghép thiết bị này"));
    expect(state.unpairs).toBe(1);
    expect(usePinLockoutStore.getState().entries.size).toBe(0);
  });
});

describe("TC-PINL-05 lock screen", () => {
  it("locks only the locked employee, counts down and unlocks after 600 seconds", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date", "performance"] });
    vi.setSystemTime(Date.parse("2026-12-21T08:10:00Z"));
    const setItem = vi.spyOn(Storage.prototype, "setItem");
    const openDb = typeof indexedDB === "undefined" ? undefined : vi.spyOn(indexedDB, "open");
    const cookieBefore = document.cookie;
    state.queue = [locked(lockout)];
    renderScreen();
    submit("cashier-a");

    expect(screen.getByTestId("pin-lockout-message")).toHaveTextContent("PIN của Thu ngân A đang bị chặn tới 15:20.");
    expect(screen.getByTestId("pin-lockout-countdown")).toHaveTextContent("Còn 10:00");
    expect(screen.queryByTestId("pin-error")).not.toBeInTheDocument();
    expect(screen.queryByText("server lock message must not be shown")).not.toBeInTheDocument();
    for (const key of keypad()) expect(key).toBeDisabled();
    expect(screen.getByTestId("employee-cashier-b")).toBeEnabled();
    expect(document.querySelector(".animate-\\[pin-shake_0\\.45s_ease\\]")).toBeNull();
    advance(1000);
    expect(screen.getByTestId("pin-lockout-countdown")).toHaveTextContent("Còn 9:59");

    fireEvent.click(screen.getByTestId("employee-cashier-b"));
    expect(screen.queryByTestId("pin-lockout-message")).not.toBeInTheDocument();
    for (const key of keypad().slice(0, 11)) expect(key).toBeEnabled();
    fireEvent.click(screen.getByTestId("employee-cashier-a"));
    expect(screen.getByTestId("pin-lockout-message")).toBeVisible();
    for (const key of keypad()) expect(key).toBeDisabled();
    fireEvent.click(screen.getByTestId("pin-1"));
    fireEvent.click(screen.getByTestId("unlock-button"));

    advance(598_999);
    expect(screen.getByTestId("pin-lockout-countdown")).toHaveTextContent("Còn 0:01");
    advance(1001);
    expect(screen.queryByTestId("pin-lockout-message")).not.toBeInTheDocument();
    expect(screen.queryByTestId("pin-lockout-countdown")).not.toBeInTheDocument();
    for (const key of keypad().slice(0, 11)) expect(key).toBeEnabled();
    expect(state.calls).toEqual([{ employeeId: "cashier-a", pin: "000000" }]);

    // TC-PINL-26 (c): nothing about the lock reaches persistent browser storage.
    for (const call of setItem.mock.calls) expect(JSON.stringify(call)).not.toMatch(/cashier-a|lockedUntil|retryAfterSeconds|08:20/);
    if (openDb) expect(openDb).not.toHaveBeenCalled();
    expect(document.cookie).toBe(cookieBefore);
  });
});

describe("TC-PINL-17 lock without details and existing errors", () => {
  it("(a) shows P4 without a countdown and keeps the keypad", () => {
    state.queue = [locked(undefined)];
    renderScreen();
    submit("cashier-a");
    expect(screen.getByTestId("pin-error")).toHaveTextContent("PIN của Thu ngân A đang tạm bị chặn. Vui lòng thử lại sau.");
    expect(screen.queryByTestId("pin-lockout-countdown")).not.toBeInTheDocument();
    expect(screen.queryByText("server lock message must not be shown")).not.toBeInTheDocument();
    for (const key of keypad().slice(0, 11)) expect(key).toBeEnabled();
  });

  it("(b) keeps the AUTH_REQUIRED message", () => {
    state.queue = [{ error: new AppError("AUTH_REQUIRED", "x") }];
    renderScreen();
    submit("cashier-a");
    expect(screen.getByTestId("pin-error")).toHaveTextContent("Phiên cửa hàng không còn hợp lệ. Vui lòng ghép quán lại.");
  });

  it.each(["STORE_SUSPENDED", "EMPLOYEE_ROLE_UNAVAILABLE", "PERMISSION_UPDATE_UNAVAILABLE"] as const)(
    "(c-e) keeps %s on toToastError", (code) => {
      const error = new AppError(code, "");
      state.queue = [{ error }];
      renderScreen();
      submit("cashier-a");
      expect(screen.getByTestId("pin-error")).toHaveTextContent(toToastError(error));
    });
});

describe("TC-PINL-20 display boundaries on the screen", () => {
  it.each([30, -30])("keeps 15:20 and exactly 600 s when the wall clock is off by %i minutes", (minutes) => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date", "performance"] });
    vi.setSystemTime(Date.parse("2026-12-21T08:10:00Z") + minutes * 60_000);
    state.queue = [locked(lockout)];
    renderScreen();
    submit("cashier-a");
    expect(screen.getByTestId("pin-lockout-message")).toHaveTextContent("tới 15:20.");
    advance(599_999);
    expect(screen.getByTestId("unlock-button")).toBeDisabled();
    expect(screen.getByTestId("pin-1")).toBeDisabled();
    advance(1000);
    expect(screen.getByTestId("pin-1")).toBeEnabled();
  });

  describe("device time zone different from the store (DEC-PIN-13)", () => {
    const original = process.env.TZ;
    afterEach(() => {
      if (original === undefined) delete process.env.TZ;
      else process.env.TZ = original;
    });
    it.each(["UTC", "America/New_York"])("TZ=%s still shows the store time", (tz) => {
      process.env.TZ = tz;
      state.queue = [locked(lockout)];
      renderScreen();
      submit("cashier-a");
      expect(screen.getByTestId("pin-lockout-message")).toHaveTextContent("PIN của Thu ngân A đang bị chặn tới 15:20.");
      expect(screen.getByTestId("pin-lockout-message")).not.toHaveTextContent(/08:20|03:20/);
    });
  });
});

describe("TC-PINL-31 (b) new screen with the old server", () => {
  it("shows P1 twelve times without a lock, then signs in", () => {
    const startEmployeeSession = vi.fn();
    const original = useAppStore.getState().startEmployeeSession;
    useAppStore.setState({ startEmployeeSession });
    try {
      state.queue = [...Array.from({ length: 12 }, () => invalid()),
        { session: { kind: "required_pin_change", employeeId: "cashier-a" } }];
      renderScreen();
      for (let attempt = 0; attempt < 12; attempt++) {
        submit("cashier-a");
        expect(screen.getByTestId("pin-error")).toHaveTextContent("PIN không đúng. Vui lòng thử lại.");
        expect(screen.getByTestId("pin-1")).toBeEnabled();
        expect(screen.queryByTestId("pin-lockout-message")).not.toBeInTheDocument();
      }
      submit("cashier-a", "111111");
      expect(startEmployeeSession).toHaveBeenCalledWith({ id: "cashier-a", name: "Thu ngân A" },
        { kind: "required_pin_change", employeeId: "cashier-a" });
    } finally {
      useAppStore.setState({ startEmployeeSession: original });
    }
  });
});

describe("forgot owner PIN lifts the owner's lock on this device (UC-PINL-02)", () => {
  it("keeps the button usable while locked and clears the lock after a reset", async () => {
    const forgotOwnerPin: IForgotOwnerPinPort = {
      canResetPin: async (employeeId) => employeeId === "owner-1",
      requestOtp: async () => ({ kind: "receipt", challengeRef: "c", serverNow: Date.now(), resendNotBefore: Date.now() + 60_000 }),
      resetPin: async () => ({ kind: "reset" }),
    };
    state.queue = [locked(lockout)];
    renderScreen(forgotOwnerPin);
    submit("owner-1");
    expect(screen.getByTestId("pin-lockout-message")).toHaveTextContent("PIN của Chủ quán đang bị chặn tới 15:20.");
    const forgot = await screen.findByTestId("forgot-owner-pin");
    expect(forgot).toBeEnabled();
    fireEvent.click(forgot);
    fireEvent.click(await screen.findByTestId("forgot-owner-pin-send"));
    fireEvent.change(await screen.findByTestId("forgot-owner-pin-otp"), { target: { value: "540219" } });
    fireEvent.change(screen.getByLabelText("PIN mới"), { target: { value: "555555" } });
    fireEvent.change(screen.getByLabelText("Nhập lại PIN mới"), { target: { value: "555555" } });
    fireEvent.click(screen.getByTestId("forgot-owner-pin-submit"));
    fireEvent.click(await screen.findByText("Về màn nhập PIN"));
    await waitFor(() => expect(screen.queryByTestId("pin-lockout-message")).not.toBeInTheDocument());
    for (const key of keypad().slice(0, 11)) expect(key).toBeEnabled();
  });
});
