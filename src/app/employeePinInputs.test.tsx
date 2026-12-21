// PINL-T07: TC-PINL-09 (PIN fields keep digits only) and TC-PINL-18 (own PIN change messages, DEC-PIN-11).
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import toast from "react-hot-toast";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppError } from "@/core/appError";
import { PortsContext } from "@/features/shared/portsContext";
import { activateCandidateUi, createCandidateRuntimeFixture } from "@/test/candidateRuntimeFixture";
import { App } from "./App";
import { useAppStore } from "./useAppStore";

const OWNER_ID = "30000000-0000-4000-8000-000000000011";
const CASHIER_ID = "30000000-0000-4000-8000-000000000013";
const lockout = { lockedUntil: "2026-12-21T08:20:00+00:00", retryAfterSeconds: 600, storeTimezone: "Asia/Ho_Chi_Minh" };

async function renderDrawer(role: "owner" | "manager" = "owner") {
  const fixture = await createCandidateRuntimeFixture(role === "manager"
    ? { role, overrides: { grants: ["employee.manage"], denies: [] } } : {});
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  activateCandidateUi(fixture);
  useAppStore.setState({ drawer: "employees" });
  render(<PortsContext.Provider value={fixture.ports}><QueryClientProvider client={queryClient}><App /></QueryClientProvider></PortsContext.Provider>);
  await screen.findByTestId("employees-drawer");
  return fixture;
}

const input = (testId: string) => screen.getByTestId(testId) as HTMLInputElement;

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  useAppStore.setState({ screen: "landing", currentEmployee: null, drawer: null });
});

describe("TC-PINL-09 PIN fields keep only digits", () => {
  it("(a) (b) (c) filters typing, paste and a seventh digit, without maxlength", async () => {
    const user = userEvent.setup();
    await renderDrawer();
    await screen.findByTestId(`employee-row-${OWNER_ID}`);
    for (const key of ["1", "a", "2", " ", "3"]) await user.type(input("employee-pin-input"), key);
    expect(input("employee-pin-input")).toHaveValue("123");
    await user.click(input("employee-confirm-pin-input"));
    await user.paste("12-34-56-78");
    expect(input("employee-confirm-pin-input")).toHaveValue("123456");
    await user.type(input("employee-current-pin-input"), "123456");
    await user.type(input("employee-current-pin-input"), "7");
    expect(input("employee-current-pin-input")).toHaveValue("123456");
    // Autofill or a script may set the whole value at once.
    fireEvent.change(input("employee-pin-input"), { target: { value: "９8-7 6a5432" } });
    expect(input("employee-pin-input")).toHaveValue("876543");
    for (const id of ["employee-current-pin-input", "employee-pin-input", "employee-confirm-pin-input"]) {
      expect(input(id)).not.toHaveAttribute("maxlength");
      expect(input(id)).toHaveAttribute("inputmode", "numeric");
      expect(input(id)).toHaveAttribute("type", "password");
    }
  });

  it("(d) a short new PIN is refused before any reset call", async () => {
    const user = userEvent.setup();
    const fixture = await renderDrawer("manager");
    const resetPin = vi.spyOn(fixture.ports.permission!.employeeAdmin, "resetPin");
    await user.click(await screen.findByTestId(`employee-row-${CASHIER_ID}`));
    await user.type(input("employee-pin-input"), "12345");
    await user.type(input("employee-confirm-pin-input"), "12345");
    await user.click(screen.getByTestId("save-employee-button"));
    expect(await screen.findByText("PIN phải gồm đúng 6 chữ số.")).toBeVisible();
    expect(resetPin).not.toHaveBeenCalled();
  });

  it.each([
    ["(e) a confirmation mismatch", "384729", "927416", "927417", "Xác nhận PIN không khớp."],
    ["(f) a short current PIN", "38472", "927416", "927416", "PIN hiện tại phải gồm đúng 6 chữ số."],
  ])("%s is refused before any change call", async (_name, current, pin, confirm, message) => {
    const user = userEvent.setup();
    const fixture = await renderDrawer();
    const changeOwnPin = vi.spyOn(fixture.ports.permission!.session, "changeOwnPin");
    await screen.findByTestId(`employee-row-${OWNER_ID}`);
    await user.type(input("employee-current-pin-input"), current);
    await user.type(input("employee-pin-input"), pin);
    await user.type(input("employee-confirm-pin-input"), confirm);
    await user.click(screen.getByTestId("save-employee-button"));
    expect(await screen.findByText(message)).toBeVisible();
    expect(changeOwnPin).not.toHaveBeenCalled();
  });
});

describe("TC-PINL-18 own PIN change messages", () => {
  it.each([
    ["(a) failure 3", new AppError("INVALID_PIN", "PIN hiện tại không đúng.", { failedAttempts: 3, remainingAttempts: 7 }),
      "PIN hiện tại không đúng."],
    ["(b) failure 7", new AppError("INVALID_PIN", "PIN hiện tại không đúng.", { failedAttempts: 7, remainingAttempts: 3 }),
      "PIN hiện tại không đúng. Bạn đã nhập sai 7 lần. Sai thêm 3 lần, đăng nhập bằng PIN sẽ bị chặn 10 phút."],
    ["(c) locked with details", new AppError("EMPLOYEE_PIN_LOCKED", "server text", lockout),
      "PIN của bạn đang bị chặn tới 15:20. Phiên đang mở vẫn dùng được; thử đổi PIN lại sau thời điểm này."],
    ["(d) locked without details", new AppError("EMPLOYEE_PIN_LOCKED", "server text"),
      "PIN của bạn đang tạm bị chặn. Vui lòng thử lại sau."],
  ])("%s", async (_name, error, message) => {
    const user = userEvent.setup();
    const fixture = await renderDrawer();
    vi.spyOn(fixture.ports.permission!.session, "changeOwnPin").mockRejectedValue(error);
    const toastError = vi.spyOn(toast, "error");
    await screen.findByTestId(`employee-row-${OWNER_ID}`);
    await user.type(input("employee-current-pin-input"), "000000");
    await user.type(input("employee-pin-input"), "927416");
    await user.type(input("employee-confirm-pin-input"), "927416");
    await user.click(screen.getByTestId("save-employee-button"));
    await waitFor(() => expect(toastError).toHaveBeenCalledWith(message));
    expect(useAppStore.getState().currentEmployee?.id).toBe(OWNER_ID);
    expect(screen.getByTestId("employees-drawer")).toBeInTheDocument();
    expect(input("employee-current-pin-input")).toHaveValue("000000");
    expect(input("employee-pin-input")).toHaveValue("927416");
    expect(input("employee-confirm-pin-input")).toHaveValue("927416");
  });

  it("keeps the generic message for errors outside the PIN contract", async () => {
    const user = userEvent.setup();
    const fixture = await renderDrawer();
    vi.spyOn(fixture.ports.permission!.session, "changeOwnPin")
      .mockRejectedValue(new AppError("EMPLOYEE_VERSION_CONFLICT", "Thông tin nhân viên đã thay đổi. Tải lại trước khi lưu."));
    const toastError = vi.spyOn(toast, "error");
    await screen.findByTestId(`employee-row-${OWNER_ID}`);
    await user.type(input("employee-current-pin-input"), "384729");
    await user.type(input("employee-pin-input"), "927416");
    await user.type(input("employee-confirm-pin-input"), "927416");
    await user.click(screen.getByTestId("save-employee-button"));
    await waitFor(() => expect(toastError).toHaveBeenCalledWith("Thông tin nhân viên đã thay đổi. Tải lại trước khi lưu."));
  });
});
