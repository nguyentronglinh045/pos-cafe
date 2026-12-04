import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { MockState } from "@/adapters/mock";
import { activateCandidateUi, createCandidateRuntimeFixture } from "@/test/candidateRuntimeFixture";
import type { Employee } from "@/domain";
import { PortsContext } from "@/features/shared/portsContext";
import { App } from "./App";
import { useAppStore } from "./useAppStore";

const admin: Employee = { id: "30000000-0000-4000-8000-000000000011", name: "Chủ cửa hàng", role: "admin", isActive: true };

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

vi.stubGlobal("ResizeObserver", ResizeObserverMock);

const businessDateForTest = (): string => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Saigon",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;
  return `${year}-${month}-${day}`;
};

const shiftBusinessDate = (businessDate: string, days: number): string => {
  const date = new Date(`${businessDate}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

const historyFixtureOrderId = (index: number): string =>
  `c0400000-0000-4000-8000-${String(index).padStart(12, "0")}`;

const seedOrdersForToday = (state: MockState, businessDate: string) => {
  state.orders = state.orders.map((order) => ({
    ...order,
    businessDate,
    paidAt: order.paidAt ? `${businessDate}T09:15:00.000Z` : null,
    payment: order.payment ? { ...order.payment, paidAt: `${businessDate}T09:15:00.000Z` } : null,
  }));
};

const resetAppStoreForDrawer = (drawer: "orderHistory" | "report") => {
  useAppStore.setState({
    screen: "passcode",
    currentEmployee: admin,
    activeAreaId: null,
    activeCategoryId: null,
    drawer,
    orderContext: null,
    paymentOrderId: null,
    draftItems: [],
  });
};

const renderDrawer = async (
  drawer: "orderHistory" | "report",
  configureState?: (state: MockState, businessDate: string) => void,
) => {
  const fixture = await createCandidateRuntimeFixture(); const state = fixture.business; const ports = fixture.ports;
  const businessDate = businessDateForTest();
  seedOrdersForToday(state, businessDate);
  configureState?.(state, businessDate);
  const historySpy = vi.spyOn(ports.permission!.read, "listOrderHistory");
  const detailSpy = vi.spyOn(ports.permission!.read, "getOrderHistoryDetail");
  const reportSpy = vi.spyOn(ports.permission!.read, "getSalesReport");
  const reportOrdersSpy = vi.spyOn(ports.permission!.read, "listReportOrders");
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  activateCandidateUi(fixture);
  resetAppStoreForDrawer(drawer);
  render(
    <PortsContext.Provider value={ports}>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </PortsContext.Provider>,
  );

  return { businessDate, detailSpy, historySpy, reportSpy, reportOrdersSpy };
};

afterEach(() => {
  cleanup();
  useAppStore.setState({
    screen: "landing",
    currentEmployee: null,
    activeAreaId: null,
    activeCategoryId: null,
    drawer: null,
    orderContext: null,
    paymentOrderId: null,
    draftItems: [],
  });
});

describe("Report and history drawers", () => {
  it("loads order history through the order history port and fetches selected order detail", async () => {
    const user = userEvent.setup();
    const { detailSpy, historySpy } = await renderDrawer("orderHistory");

    await waitFor(() =>
      expect(historySpy).toHaveBeenCalledWith({
        page: 1,
        pageSize: 20,
      }),
    );
    expect(screen.getByTestId("history-date-filter-button")).toHaveTextContent("Thời gian: Gần đây");

    await user.click(await screen.findByTestId("history-row-3f6c6266-12b8-4f8b-8564-44d00d9210f8"));

    await waitFor(() => expect(detailSpy).toHaveBeenCalledWith("3f6c6266-12b8-4f8b-8564-44d00d9210f8"));
    expect(await screen.findByText(/Latte/)).toBeInTheDocument();
  });

  it("groups repeated order numbers by day and keeps their identities when filtering", async () => {
    const user = userEvent.setup();
    const newestId = historyFixtureOrderId(1);
    const middleId = historyFixtureOrderId(2);
    const oldestId = historyFixtureOrderId(3);
    const { businessDate, detailSpy } = await renderDrawer("orderHistory", (state, businessDate) => {
      const baseOrder = state.orders.find((order) => order.id === "3f6c6266-12b8-4f8b-8564-44d00d9210f8")!;
      const paidAt = new Date(`${businessDate}T12:00:00`).toISOString();
      const paidOrder = {
        ...structuredClone(baseOrder),
        paidAt,
        payment: baseOrder.payment && { ...baseOrder.payment, paidAt },
      };
      state.orders = [
        { ...structuredClone(baseOrder), id: newestId, orderNo: 2, status: "void", paidAt: null, payment: null },
        { ...paidOrder, id: middleId, orderNo: 1 },
        {
          ...paidOrder,
          id: oldestId,
          orderNo: 1,
          businessDate: shiftBusinessDate(businessDate, -2),
        },
      ];
    });

    const newestRow = await screen.findByTestId(`history-row-${newestId}`);
    const middleRow = screen.getByTestId(`history-row-${middleId}`);
    const oldestRow = screen.getByTestId(`history-row-${oldestId}`);
    const currentDateLabel = businessDate.split("-").reverse().join("/");
    const olderDateLabel = shiftBusinessDate(businessDate, -2).split("-").reverse().join("/");
    const groupHeading = (date: string) => screen.getByRole("heading", { level: 4, name: new RegExp(date) });
    expect(groupHeading(currentDateLabel)).toBeInTheDocument();
    expect(groupHeading(olderDateLabel)).toBeInTheDocument();
    expect(groupHeading(currentDateLabel).compareDocumentPosition(newestRow) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(groupHeading(olderDateLabel).compareDocumentPosition(middleRow) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy();
    expect(groupHeading(olderDateLabel).compareDocumentPosition(oldestRow) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(within(newestRow).getByText("#2")).toBeInTheDocument();
    expect(within(middleRow).getByText("#1")).toBeInTheDocument();
    expect(within(oldestRow).getByText("#1")).toBeInTheDocument();

    await user.click(middleRow);
    await waitFor(() => expect(detailSpy).toHaveBeenCalledWith(middleId));
    expect(await screen.findByRole("heading", { name: "Chi tiết đơn #1" })).toBeInTheDocument();
    expect(await screen.findByTestId("history-order-reference")).toHaveTextContent(/^Đơn #1$/);
    await waitFor(() => expect(screen.getByTestId("history-order-dates")).toHaveTextContent(new RegExp(`^Thanh toán .* ${currentDateLabel}$`)));

    await user.click(oldestRow);
    await waitFor(() => expect(detailSpy).toHaveBeenCalledWith(oldestId));
    expect(await screen.findByTestId("history-order-reference")).toHaveTextContent(/^Đơn #1$/);
    await waitFor(() => expect(screen.getByTestId("history-order-dates")).toHaveTextContent(
      new RegExp(`^Ngày bán ${olderDateLabel} · Thanh toán .* ${currentDateLabel}$`),
    ));

    await user.click(screen.getByRole("button", { name: "Đã hủy" }));
    expect(within(await screen.findByTestId(`history-row-${newestId}`)).getByText("#2")).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Chi tiết đơn #2" })).toBeInTheDocument();
    expect(screen.getByTestId("history-order-dates")).toHaveTextContent(`Ngày bán ${currentDateLabel} · Thanh toán Chưa ghi nhận`);
    await user.click(screen.getByRole("button", { name: "Sao chép mã đơn" }));
    expect(await navigator.clipboard.readText()).toBe("#2");
    expect(screen.queryByRole("heading", { level: 4, name: new RegExp(olderDateLabel) })).not.toBeInTheDocument();
  });

  it("keeps order numbers and shows the day heading when a date spans two pages", async () => {
    const user = userEvent.setup();
    const { businessDate, historySpy } = await renderDrawer("orderHistory", (state) => {
      const baseOrder = state.orders.find((order) => order.id === "3f6c6266-12b8-4f8b-8564-44d00d9210f8")!;
      state.orders = Array.from({ length: 21 }, (_, index) => ({
        ...structuredClone(baseOrder),
        id: historyFixtureOrderId(index),
        orderNo: 100 + index,
      }));
    });
    const dateLabel = businessDate.split("-").reverse().join("/");
    const dayHeading = { level: 4, name: new RegExp(dateLabel) };
    const newestRow = `history-row-${historyFixtureOrderId(20)}`;
    expect(within(await screen.findByTestId(newestRow)).getByText("#120")).toBeInTheDocument();
    expect(screen.getAllByRole("heading", dayHeading)).toHaveLength(1);

    await user.click(screen.getByRole("button", { name: "Sau" }));
    expect(within(await screen.findByTestId(`history-row-${historyFixtureOrderId(0)}`)).getByText("#100")).toBeInTheDocument();
    expect(historySpy).toHaveBeenLastCalledWith({ page: 2, pageSize: 20 });
    expect(screen.getAllByRole("heading", dayHeading)).toHaveLength(1);

    await user.click(screen.getByRole("button", { name: "Trước" }));
    expect(within(await screen.findByTestId(newestRow)).getByText("#120")).toBeInTheDocument();
  });

  it("shows paid order payment snapshot in the receipt summary", async () => {
    const user = userEvent.setup();
    await renderDrawer("orderHistory");

    await user.click(await screen.findByTestId("history-row-3f6c6266-12b8-4f8b-8564-44d00d9210f8"));

    expect(await screen.findByTestId("history-payment-employee")).toHaveTextContent("Thu ngân 1");
    expect(screen.getByText("Nhân viên thanh toán")).toBeInTheDocument();
    expect(screen.queryByText("Người thanh toán")).not.toBeInTheDocument();
    const paymentSummary = await screen.findByTestId("history-payment-summary");
    const labels = within(paymentSummary).getAllByTestId("history-payment-label").map((label) => label.textContent);

    expect(labels).toEqual(["Khách đưa", "Tiền thừa", "Tổng tiền"]);
    expect(within(paymentSummary).getByText("100.000đ")).toBeInTheDocument();
    expect(within(paymentSummary).getByText("23.000đ")).toBeInTheDocument();
    expect(within(paymentSummary).getByText("77.000đ")).toBeInTheDocument();
  });

  it("keeps open orders out of the order history view", async () => {
    await renderDrawer("orderHistory");

    expect(await screen.findByTestId("history-row-3f6c6266-12b8-4f8b-8564-44d00d9210f8")).toBeInTheDocument();
    expect(screen.queryByTestId("history-row-7e2f462b-e6ff-491a-85f8-9f4eb53d9c4c")).not.toBeInTheDocument();
    expect(screen.queryByTestId("history-row-3bb9652e-e153-45dd-8f41-2d41a1f7b04b")).not.toBeInTheDocument();
    expect(screen.queryByTestId("history-row-86b29e38-e02e-4e9d-877a-5cebdd394c1d")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Đang mở" })).not.toBeInTheDocument();
  });

  it("applies custom order history date ranges to the query payload", async () => {
    const user = userEvent.setup();
    const { businessDate, historySpy } = await renderDrawer("orderHistory");
    const fromDate = shiftBusinessDate(businessDate, -2);

    await user.click(await screen.findByTestId("history-date-filter-button"));
    await user.click(await screen.findByTestId("history-date-range-custom"));
    await user.clear(screen.getByTestId("history-from-date"));
    await user.type(screen.getByTestId("history-from-date"), fromDate);
    await user.clear(screen.getByTestId("history-to-date"));
    await user.type(screen.getByTestId("history-to-date"), businessDate);

    await waitFor(() =>
      expect(historySpy).toHaveBeenLastCalledWith({
        fromDate,
        toDate: businessDate,
        page: 1,
        pageSize: 20,
      }),
    );
  });

  it("loads report metrics through daily core report queries", async () => {
    const { businessDate, reportOrdersSpy, reportSpy } = await renderDrawer("report");

    await waitFor(() => expect(reportSpy).toHaveBeenCalledWith({ businessDate }));
    await waitFor(() =>
      expect(reportOrdersSpy).toHaveBeenCalledWith({
        fromDate: businessDate,
        toDate: businessDate,
      }),
    );
    expect((await screen.findAllByText(/77\.000/)).length).toBeGreaterThan(0);
    expect(screen.getByTestId("report-summary")).toBeInTheDocument();
  });

  it("expands 7-day report ranges into daily report calls without changing the port contract", async () => {
    const user = userEvent.setup();
    const { businessDate, reportSpy } = await renderDrawer("report");
    const expectedDates = Array.from({ length: 7 }, (_, index) => shiftBusinessDate(businessDate, index - 6));

    await user.click(await screen.findByRole("button", { name: "7 ngày" }));

    await waitFor(() => {
      const calledDates = reportSpy.mock.calls.map(([filter]) => filter.businessDate);
      expect(calledDates).toEqual(expect.arrayContaining(expectedDates));
    });
  });
});
