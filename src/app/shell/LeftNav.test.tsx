import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { useAppStore } from "../useAppStore";
import { LeftNav } from "./LeftNav";
import { usePermissionSession } from "@/features/shared/permissionSession";
import { activateCandidateUi, createCandidateRuntimeFixture } from "@/test/candidateRuntimeFixture";

const admin = { id: "30000000-0000-4000-8000-000000000011", name: "Chủ cửa hàng" };

afterEach(() => {
  cleanup();
  usePermissionSession.getState().clear();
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

describe("LeftNav", () => {
  it("owns the sidebar navigation and drawer selection actions", () => {
    useAppStore.setState({ currentEmployee: admin, drawer: null });

    render(<LeftNav />);

    expect(screen.getByRole("navigation", { name: "POS modules" })).toBeInTheDocument();
    expect(screen.getByTestId("nav-floor")).toHaveAccessibleName("Sơ đồ bàn");
    expect(screen.queryByTestId("nav-settings")).not.toBeInTheDocument();
    expect(screen.queryByTestId("nav-kitchen")).not.toBeInTheDocument();

    expect(screen.queryByTestId("nav-takeaway")).not.toBeInTheDocument();
  });

  it("opens a new takeaway draft when both permissions are effective", async () => {
    activateCandidateUi(await createCandidateRuntimeFixture({ role: "waiter", overrides: { grants: ["payment.take"], denies: [] } }));
    render(<LeftNav />);
    fireEvent.click(screen.getByRole("button", { name: "Bán mang đi" }));

    expect(useAppStore.getState()).toMatchObject({
      drawer: "order", orderContext: { orderId: null, tableId: null, orderType: "takeaway" }, draftItems: [],
    });
  });

  it.each([
    { grants: [], denies: [] },
    { grants: ["payment.take"], denies: ["order.create"] },
    { grants: [], denies: ["order.create"] },
  ] as const)("hides takeaway with an incomplete permission pair", async ({ grants, denies }) => {
    activateCandidateUi(await createCandidateRuntimeFixture({ role: "waiter", overrides: { grants: [...grants], denies: [...denies] } }));
    render(<LeftNav />);
    expect(screen.queryByTestId("nav-takeaway")).not.toBeInTheDocument();
  });

  const navOrder = () => Array.from(screen.getByRole("navigation", { name: "POS modules" }).querySelectorAll<HTMLElement>("[data-testid]"))
    .map(element => element.dataset.testid);

  it("groups the owner's management entries under one label and keeps write recovery last", async () => {
    activateCandidateUi(await createCandidateRuntimeFixture({ role: "owner" }));
    render(<LeftNav />);

    expect(navOrder()).toEqual([
      "nav-floor", "nav-takeaway", "nav-order-history",
      "nav-group-admin", "nav-menu-editor", "nav-employees", "nav-floor-editor", "nav-report", "nav-payment-settings", "nav-settings",
      "nav-write-recovery",
    ]);
    expect(screen.getByTestId("nav-group-admin")).toHaveTextContent("Quản lý");
  });

  it("shows no management label to a cashier and keeps write recovery after the selling entries", async () => {
    activateCandidateUi(await createCandidateRuntimeFixture({ role: "cashier" }));
    render(<LeftNav />);

    expect(navOrder()).toEqual(["nav-floor", "nav-takeaway", "nav-order-history", "nav-write-recovery"]);
    expect(screen.queryByTestId("nav-group-admin")).not.toBeInTheDocument();
  });

  it("surfaces the signed-in employee as a dedicated session block", () => {
    useAppStore.setState({ currentEmployee: admin, drawer: null });

    render(<LeftNav />);

    expect(screen.getByTestId("left-nav-session")).toHaveAttribute("aria-label", "Đang đăng nhập: Chủ cửa hàng · ");
    expect(screen.getByTestId("left-nav-session")).toHaveAttribute("data-employee-id", admin.id);
  });

  it("keeps the left nav focused on the signed-in employee instead of app copy", () => {
    useAppStore.setState({ currentEmployee: admin, drawer: null });

    render(<LeftNav />);

    expect(screen.queryByText("POS Cafe")).not.toBeInTheDocument();
    expect(screen.queryByText("Ca làm việc")).not.toBeInTheDocument();
    expect(screen.queryByText("P")).not.toBeInTheDocument();
  });
});
