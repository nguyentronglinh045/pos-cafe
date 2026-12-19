import { Fragment } from "react";
import toast from "react-hot-toast";
import { usePermissionSession } from "@/features/shared/permissionSession";
import { canAccessPermissionModule } from "@/core/permissionAuthority";
import type { PermissionNavigationModule } from "@/domain/permissions";
import { canTakeawayCheckout, drawerAllowed } from "../permissionUi";
import { isNewTakeaway, useAppStore, type DrawerModule } from "../useAppStore";
import { RemakeIcon, type RemakeIconName } from "../components/RemakeIcon";

export function LeftNav({ storeName = "" }: { storeName?: string }) {
  const currentEmployee = useAppStore((s) => s.currentEmployee);
  const drawer = useAppStore((s) => s.drawer);
  const closeDrawer = useAppStore((s) => s.closeDrawer);
  const openDrawer = useAppStore((s) => s.openDrawer);
  const openOrder = useAppStore((s) => s.openOrder);
  const orderContext = useAppStore((s) => s.orderContext);
  const setCurrentEmployee = useAppStore((s) => s.setCurrentEmployee);
  const setScreen = useAppStore((s) => s.setScreen);
  const authority = usePermissionSession();
  const canAccess = (guard: PermissionNavigationModule) => authority.status === "verified" && !!authority.bundle
    && canAccessPermissionModule(authority.bundle.catalog, { status: "verified", snapshot: authority.bundle.snapshot }, guard);
  const currentRole = authority.bundle?.snapshot.role;
  const currentRoleLabel = authority.bundle?.catalog.roles.find(role => role.code === currentRole)?.labelVi ?? "";
  const signedInLabel = currentEmployee ? `Đang đăng nhập: ${currentEmployee.name} · ${currentRoleLabel}` : "";
  const guardedOpen = (module: Exclude<DrawerModule, null>, guard: PermissionNavigationModule) => {
    if (!canAccess(guard)) { toast.error("Nhân viên không có quyền dùng chức năng này."); return; }
    openDrawer(module);
  };
  const maySellTakeaway = authority.status === "verified" && canTakeawayCheckout(authority.bundle);
  // Selling work first, then the owner's management group under its own label.
  // Write recovery is a troubleshooting tool, so it sits last for every role.
  const entries: { module: DrawerModule | "takeaway"; id: string; label: string; icon: RemakeIconName; guard?: PermissionNavigationModule; admin?: true }[] = [
    { module: null, id: "floor", label: "Sơ đồ bàn", icon: "floor" },
    { module: "takeaway", id: "takeaway", label: "Bán mang đi", icon: "bag" },
    { module: "orderHistory", id: "order-history", label: "Lịch sử đơn", icon: "receipt", guard: "orderHistory" },
    { module: "menuEditor", id: "menu-editor", label: "Thực đơn", icon: "menu", guard: "menuEditor", admin: true },
    { module: "employees", id: "employees", label: "Nhân viên", icon: "users", guard: "employees", admin: true },
    { module: "floorEditor", id: "floor-editor", label: "Sơ đồ cửa hàng", icon: "layoutEdit", guard: "floorEditor", admin: true },
    { module: "report", id: "report", label: "Báo cáo", icon: "chart", guard: "report", admin: true },
    { module: "paymentSettings", id: "payment-settings", label: "Cấu hình thanh toán", icon: "card", guard: "settings", admin: true },
    { module: "settings", id: "settings", label: "Cài đặt", icon: "settings", guard: "settings", admin: true },
    { module: "writeRecovery", id: "write-recovery", label: "Tra cứu thao tác", icon: "lookup" },
  ];
  const visibleEntries = entries.filter(({ module, guard }) => (!guard || canAccess(guard))
    && (module !== "writeRecovery" || drawerAllowed(authority.bundle, "writeRecovery"))
    && (module !== "takeaway" || maySellTakeaway));
  const firstAdminId = visibleEntries.find(entry => entry.admin)?.id;
  return <aside className="sidebar" data-testid="b01-sidebar">
    <div className="brand"><span className="brand-mark"><RemakeIcon name="coffee"/></span><div className="brand-copy"><strong>POS Café</strong><p><span className="status-dot"/><span title={storeName}>{storeName}</span></p><small>Không gian bán hàng</small></div></div>
    <nav className="navigation" aria-label="POS modules">
      {visibleEntries.map(({ module, id, label, icon, guard }) => <Fragment key={id}>
        {id === firstAdminId && <div className="nav-group" data-testid="nav-group-admin"><span className="nav-label">Quản lý</span></div>}
        <button className="nav-button" data-testid={`nav-${id}`} aria-label={label} title={label}
          aria-current={(module === "takeaway" ? isNewTakeaway(orderContext) : drawer === module) ? "page" : undefined}
          onClick={() => {
            if (module === null) closeDrawer();
            else if (module === "takeaway") {
              if (maySellTakeaway) openOrder({ orderId: null, tableId: null, orderType: "takeaway" });
            } else if (guard) guardedOpen(module, guard);
            else openDrawer(module);
          }}>
        <RemakeIcon name={icon}/><span className="nav-label">{label}</span>
      </button>
      </Fragment>)}
    </nav>
    <footer className="sidebar-footer">
      {currentEmployee && <div className="session" data-testid="left-nav-session" data-employee-id={currentEmployee.id} data-role={currentRole} aria-label={signedInLabel} title={signedInLabel}>
        <span className="avatar">{currentEmployee.name.trim().charAt(0).toUpperCase() || "?"}</span><div className="session-copy"><strong>{currentEmployee.name}</strong><span>{currentRoleLabel}</span></div>
      </div>}
      <button className="nav-button lock-button" data-testid="nav-lock" aria-label="Khoá" title="Khoá" onClick={() => { setCurrentEmployee(null); closeDrawer(); setScreen("passcode"); }}><RemakeIcon name="lock"/><span className="nav-label">Khoá</span></button>
    </footer>
  </aside>;
}
