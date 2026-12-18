import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { activateCandidateUi, createCandidateRuntimeFixture } from "@/test/candidateRuntimeFixture";
import { PortsContext } from "@/features/shared/portsContext";
import { OrderDrawer } from "./drawers/pos/OrderDrawer";
import { WriteLifecycle } from "./WriteLifecycle";
import { useAppStore } from "./useAppStore";

const clients: QueryClient[] = [];
afterEach(() => {
  cleanup(); clients.splice(0).forEach(client => client.clear()); vi.restoreAllMocks();
  useAppStore.setState({ currentEmployee: null, drawer: null, orderContext: null, paymentOrderId: null, draftItems: [], receiptPreview: null });
});

function Surface() { return useAppStore(state => state.drawer) === "order" ? <OrderDrawer /> : null; }

async function openEmptyTableOrder() {
  const candidate = await createCandidateRuntimeFixture({ demoCredentials: true });
  const state = candidate.business;
  state.orders = [];
  state.menu.optionGroups = []; state.menu.optionValues = []; state.menu.menuItemOptionGroups = [];
  activateCandidateUi(candidate);
  useAppStore.setState({ currentEmployee: candidate.actor, drawer: "order", draftItems: [], orderContext: { orderId: null, tableId: state.floorPlan.tables[0].id, orderType: "dine_in" } });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } }); clients.push(client);
  render(<PortsContext.Provider value={candidate.ports}><QueryClientProvider client={client}><WriteLifecycle /><Surface /></QueryClientProvider></PortsContext.Provider>);
  const menuItem = state.menu.menuItems[0];
  await screen.findByTestId(`menu-item-${menuItem.id}`);
  return { ports: candidate.ports, menuItem };
}

test("a new table order cannot be sent while the cart is empty", async () => {
  const { ports, menuItem } = await openEmptyTableOrder();
  const register = vi.spyOn(ports.write, "register");
  expect(screen.getByTestId("submit-order-button")).toBeDisabled();
  expect(screen.getByTestId("submit-order-button-footer")).toBeDisabled();
  fireEvent.click(screen.getByTestId("submit-order-button-footer"));
  expect(register).not.toHaveBeenCalled();

  fireEvent.click(screen.getByTestId(`menu-item-${menuItem.id}`));
  expect(screen.getByTestId("submit-order-button")).toBeEnabled();
  expect(screen.getByTestId("submit-order-button-footer")).toBeEnabled();

  fireEvent.click(screen.getByTestId("order-cart-decrease"));
  expect(useAppStore.getState().draftItems.some(item => item.quantity > 0)).toBe(false);
  expect(screen.getByTestId("submit-order-button-footer")).toBeDisabled();
});
