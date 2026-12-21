import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { PortsContext } from "@/features/shared/portsContext";
import { activateCandidateUi, createCandidateRuntimeFixture } from "@/test/candidateRuntimeFixture";
import { OrderDrawer } from "./drawers/pos/OrderDrawer";
import { PaymentDrawer } from "./drawers/pos/PaymentDrawer";
import { useAppStore } from "./useAppStore";
import { WriteLifecycle } from "./WriteLifecycle";

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

function Drawer() {
  const drawer = useAppStore(state => state.drawer);
  if (drawer === "order") return <OrderDrawer />;
  if (drawer === "payment") return <PaymentDrawer />;
  return null;
}

afterEach(() => {
  cleanup();
  queryClient.clear();
  useAppStore.getState().setCurrentEmployee(null);
  vi.restoreAllMocks();
});

async function openCart(price = 30_000) {
  const fixture = await createCandidateRuntimeFixture();
  fixture.business.menu.menuItemOptionGroups = [];
  fixture.business.orders = [];
  const item = fixture.business.menu.menuItems[0];
  item.price = price;
  activateCandidateUi(fixture);
  useAppStore.getState().openOrder({ orderId: null, orderType: "takeaway", tableId: null });
  render(<PortsContext.Provider value={fixture.ports}>
    <QueryClientProvider client={queryClient}>
      <WriteLifecycle />
      <Drawer />
    </QueryClientProvider>
  </PortsContext.Provider>);
  const register = vi.spyOn(fixture.ports.write, "register");
  fireEvent.click(await screen.findByTestId(`menu-item-${item.id}`));
  return { ...fixture, item, register };
}

async function openPayment() {
  const fixture = await openCart();
  fireEvent.click(screen.getByTestId("submit-order-button-footer"));
  expect(await screen.findByTestId("payment-drawer")).toBeInTheDocument();
  expect(fixture.register).not.toHaveBeenCalled();
  return fixture;
}

it.each([0, 2_147_483_648])("keeps takeaway totals outside the cash range in the cart (%s)", async (price) => {
  const { register } = await openCart(price);
  expect(screen.getByTestId("submit-order-button-footer")).toBeDisabled();
  expect(screen.getByRole("alert")).toHaveTextContent("Tổng tiền đơn mang đi");
  expect(register).not.toHaveBeenCalled();
});

it("keeps an overlong takeaway note in the cart until it is corrected", async () => {
  const { register } = await openCart();
  fireEvent.click(screen.getByTestId("b02-note"));
  fireEvent.change(screen.getByTestId("b02-line-note"), { target: { value: "a".repeat(501) } });
  expect(screen.getByTestId("submit-order-button-footer")).toBeDisabled();
  fireEvent.change(screen.getByTestId("b02-line-note"), { target: { value: "a".repeat(500) } });
  expect(screen.getByTestId("submit-order-button-footer")).toBeEnabled();
  expect(register).not.toHaveBeenCalled();
});

it("shows takeaway payment with the dine-in layout but without partial payment controls", async () => {
  await openPayment();
  const cashier = screen.getByTestId("payment-cashier-console");
  expect(cashier).toHaveTextContent("Phương thức thanh toán");
  expect(screen.getByTestId("payment-method-list")).toBeInTheDocument();
  expect(screen.getByTestId("b03-method-cash")).toBeEnabled();
  for (const method of ["card", "transfer", "qr"]) expect(screen.getByTestId(`b03-method-${method}`)).toBeDisabled();
  expect(screen.getByTestId("payment-order-total-value")).toHaveTextContent("30.000");
  expect(cashier).toHaveTextContent("Đơn mang đi thu toàn bộ một lần bằng tiền mặt.");
  expect(cashier).not.toHaveTextContent("thanh toán một phần");
  for (const testId of ["pay-select-all", "pay-item-checkbox", "pay-item-plus", "print-provisional-button"]) {
    expect(screen.queryByTestId(testId)).toBeNull();
  }
  expect(screen.getByTestId("b03-quantity")).toHaveTextContent("× 1");
});

it("requires review and a new confirmation when the takeaway quote changes", async () => {
  const { business, item, register } = await openPayment();
  item.price = 35_000;
  fireEvent.click(screen.getByTestId("print-receipt-checkbox"));
  fireEvent.click(screen.getByTestId("pay-button"));
  expect(await screen.findByTestId("price-changed-review")).toHaveTextContent("35.000");
  expect(screen.getByTestId("pay-button")).toBeDisabled();
  expect(business.orders).toEqual([]);

  fireEvent.click(screen.getByRole("button", { name: "Dùng giá mới để kiểm tra lại giỏ" }));
  expect(screen.getByTestId("payment-amount-due-value")).toHaveAttribute("data-amount", "35000");
  expect(register).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByTestId("pay-button"));
  await waitFor(() => expect(screen.queryByTestId("payment-drawer")).toBeNull());
  expect(register).toHaveBeenCalledTimes(2);
  expect(business.orders).toMatchObject([{ orderType: "takeaway", tableId: null, status: "paid", total: 35_000 }]);
});

it("discards a payment draft when the employee session changes", async () => {
  const { register, actor } = await openPayment();
  act(() => useAppStore.getState().setCurrentEmployee(actor));
  expect(screen.queryByTestId("payment-drawer")).toBeNull();
  expect(useAppStore.getState()).toMatchObject({ drawer: null, draftItems: [], orderContext: null });
  expect(register).not.toHaveBeenCalled();
});
