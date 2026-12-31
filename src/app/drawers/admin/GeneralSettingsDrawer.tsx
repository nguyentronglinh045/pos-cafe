import clsx from "clsx";
import { AlertTriangle, ArrowLeft, Database, KeyRound, Mail, QrCode, ReceiptText, Save, ShieldAlert, Store, Trash2, UsersRound } from "lucide-react";
import { Button, TextField } from "@mui/material";
import { useQueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { sessionHasPermission, usePermission, usePermissionSession } from "@/features/shared/permissionSession";
import { usePorts } from "@/features/shared/portsContext";
import { useStoreSessionQuery } from "@/features/session";
import { sessionQueryKeys } from "@/features/session/useSessionFlow";
import type { StoreSessionBootstrap } from "@/features/session/sessionFlow";
import { useStoreSettingsQuery, useUpdateSettingsMutation } from "@/features/admin";
import { useAppStore } from "../../useAppStore";
import { toToastError } from "../../appErrors";
import { bundleHas } from "../../permissionUi";
import { PortalDrawer } from "../../components/PortalDrawer";
import { DiscardChangesDialog } from "../../components/DiscardChangesDialog";
import { ForgotStoreKeyDialog } from "../../components/ForgotStoreKeyDialog";
import { ClearDemoDialog } from "./ClearDemoDialog";
import { StoreKeyRotationPanel, useRotationOtpRequest, useRotationResult, type RotationOtpReceipt } from "./StoreKeyRotationPanel";
import { OwnerEmailChangePanel } from "./OwnerEmailChangePanel";
import { OwnershipTransferPanel } from "./OwnershipTransferPanel";
import { PairingQrPanel } from "./PairingQrPanel";
import { qrPairingLinkOrigin } from "../../qrPairingOrigin";

type SettingsSection = "info" | "bill" | "demo" | "pairing" | "rotation" | "transfer" | "email";
interface SettingsForm {
  displayName: string;
  address: string;
  billFooter: string;
  timezone: string;
}

const SECTIONS: Array<{ key: SettingsSection; label: string; desc: string; detail: string; icon: ReactNode }> = [
  { key: "info", label: "Thông tin quán", desc: "Tên hiển thị, địa chỉ", detail: "Hiển thị ở màn hình chọn bàn và phần đầu của hoá đơn in.", icon: <Store size={18} /> },
  { key: "bill", label: "Hoá đơn", desc: "Chân hoá đơn, xem trước bill", detail: "Dòng chữ in ở cuối mỗi hoá đơn.", icon: <ReceiptText size={18} /> },
  { key: "demo", label: "Bảo trì dữ liệu", desc: "Dữ liệu mẫu, đặt lại", detail: "Chỉ ảnh hưởng dữ liệu mẫu — dữ liệu bạn tự tạo được giữ nguyên.", icon: <Database size={18} /> },
];
const PAIRING_SECTION = { key: "pairing" as const, label: "Ghép điện thoại bằng QR", desc: "Mã QR sống 5 phút",
  detail: "Điện thoại quét mã để ghép vào quán mà không cần nhập Store Key.", icon: <QrCode size={18} /> };
const ROTATION_SECTION = { key: "rotation" as const, label: "Đổi Store Key", desc: "Tạo key mới khi nghi bị lộ",
  detail: "Chỉ chủ quán có thể đổi Store Key.", icon: <KeyRound size={18} /> };
const EMAIL_SECTION = { key: "email" as const, label: "Đổi email chủ quán", desc: "Đổi email của tất cả quán cùng chủ",
  detail: "Xác minh email hiện tại rồi xác minh email mới.", icon: <Mail size={18} /> };
const TRANSFER_SECTION = { key: "transfer" as const, label: "Chuyển quyền sở hữu", desc: "Bàn giao quán cho chủ mới",
  detail: "Xác minh email hiện tại và email của người nhận.", icon: <UsersRound size={18} /> };

function rotationOwnerStore(state: ReturnType<typeof usePermissionSession.getState>) {
  const snapshot = state.bundle?.snapshot;
  return snapshot?.role === "owner" && bundleHas(state.bundle, "settings.manage")
    ? snapshot.storeId : null;
}

export function GeneralSettingsDrawer() {
  const closeDrawer = useAppStore((state) => state.closeDrawer);
  const currentEmployee = useAppStore((state) => state.currentEmployee);
  const allowed = usePermission("settings.manage");
  const canClear = usePermission("data.clearDemo");
  // settings.manage in the last bundle, whatever the verification status. Window focus, a tab shown again and
  // reconnecting set the status to unverified before the server answers; that alone must not close the QR panel.
  const lastBundleAllows = usePermissionSession(state =>
    sessionHasPermission("settings.manage", { ...state, status: "verified" }));
  const isOwner = usePermissionSession(state => state.bundle?.snapshot.role === "owner");
  const verifiedOwnerStore = usePermissionSession(state =>
    state.status === "verified" && state.bundle?.snapshot.role === "owner" ? state.bundle.snapshot.storeId : null);
  const ownerEmployeeId = usePermissionSession(state => state.bundle?.snapshot.employeeId);
  const ownerStore = usePermissionSession(rotationOwnerStore);
  const ownerGeneration = usePermissionSession(state => state.generation);
  const { ownerRecovery, forgotStoreKey, ownershipTransfer, ownerEmailChange, permission, devicePairing } = usePorts();
  const queryClient = useQueryClient();
  const settingsQuery = useStoreSettingsQuery();
  const sessionQuery = useStoreSessionQuery();
  const pairedStore = sessionQuery.data?.status === "paired" ? sessionQuery.data.session : null;
  const storeNoLabel = pairedStore ? String(pairedStore.storeNo).padStart(4, "0") : "—";
  const updateSettingsMutation = useUpdateSettingsMutation(currentEmployee);
  const [seeded, setSeeded] = useState(false);
  const [base, setBase] = useState<SettingsForm | null>(null);
  const [form, setForm] = useState<SettingsForm>({ displayName: "", address: "", billFooter: "", timezone: "Asia/Ho_Chi_Minh" });
  const [section, setSection] = useState<SettingsSection>("info");
  const [nameError, setNameError] = useState("");
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [clearOpen, setClearOpen] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [pendingOtp, setPendingOtp] = useState<{ scope: string; receipt: RotationOtpReceipt } | null>(null);
  // This scope can survive a permission refresh. Rendering still requires verified authority below.
  const otpScope = ownerRecovery && pairedStore && pairedStore.status !== "suspended"
    && ownerStore === pairedStore.storeId ? `${ownerGeneration}:${pairedStore.storeId}` : null;
  const otpRequest = useRotationOtpRequest(otpScope);
  const rotationResult = useRotationResult(section === "rotation" ? otpScope : null, isCurrentRotationOwner);
  const rotationStoreName = settingsQuery.data?.displayName.trim();
  const currentReceipt = pendingOtp?.scope === otpScope && pendingOtp.receipt.storeName === rotationStoreName
    ? pendingOtp.receipt : null;

  useEffect(() => {
    if (pendingOtp && (pendingOtp.scope !== otpScope || (rotationStoreName !== undefined && !currentReceipt))) {
      setPendingOtp(null);
    }
  }, [otpScope, rotationStoreName, currentReceipt, pendingOtp]);

  function isCurrentRotationOwner() {
    const current = usePermissionSession.getState();
    return !!otpScope && current.generation === ownerGeneration && rotationOwnerStore(current) === ownerStore;
  }

  function updatePendingOtp(receipt: RotationOtpReceipt | null) {
    if (!otpScope || !isCurrentRotationOwner()) return;
    setPendingOtp(receipt ? { scope: otpScope, receipt } : null);
  }

  function selectSection(next: SettingsSection) {
    if (section === "rotation" && next !== "rotation") rotationResult.clear();
    setSection(next);
  }

  useEffect(() => {
    if (settingsQuery.data && !seeded) {
      const f: SettingsForm = {
        displayName: settingsQuery.data.displayName,
        address: settingsQuery.data.address,
        billFooter: settingsQuery.data.billFooter,
        timezone: settingsQuery.data.timezone,
      };
      setForm(f);
      setBase(f);
      setSeeded(true);
    }
  }, [settingsQuery.data, seeded]);

  const dirty = !!base && (form.displayName !== base.displayName || form.address !== base.address || form.billFooter !== base.billFooter || form.timezone !== base.timezone);

  const patch = (p: Partial<SettingsForm>) => setForm((prev) => ({ ...prev, ...p }));

  const handleSave = () => {
    if (!form.displayName.trim()) {
      setNameError("Tên hiển thị bắt buộc.");
      selectSection("info");
      return;
    }
    setNameError("");
    updateSettingsMutation.mutate(
      {
        settings: {
          displayName: form.displayName.trim(),
          address: form.address,
          billFooter: form.billFooter,
          ...(isOwner ? { timezone: form.timezone } : {}),
        },
      },
      {
        onSuccess: (saved) => {
          const next = {
            displayName: saved.displayName,
            address: saved.address,
            billFooter: saved.billFooter,
            timezone: saved.timezone,
          };
          setBase(next);
          setForm(next);
          toast.success("Đã lưu cài đặt");
        },
        onError: (error) => toast.error(toToastError(error)),
      },
    );
  };
  const handleCancel = () => {
    if (dirty) setConfirmCancel(true);
    else closeDrawer();
  };

  const canRotate = !!ownerRecovery && !!pairedStore && pairedStore.storeId === verifiedOwnerStore
    && pairedStore.status !== "suspended";
  const transferScope = (ownershipTransfer || ownerEmailChange) && pairedStore && pairedStore.storeId === ownerStore
    && pairedStore.status !== "suspended" ? `${ownerGeneration}:${pairedStore.storeId}` : null;
  const canTransfer = !!transferScope && pairedStore?.storeId === verifiedOwnerStore;
  // The same owner can switch to their mail inbox during verification. Retain
  // the in-memory flow, with its controls hidden until authority is verified.
  const keepTransfer = !!transferScope && section === "transfer";
  const keepEmail = !!ownerEmailChange && !!transferScope && section === "email";
  // QRP-R1: everyone with settings.manage (the drawer already requires it) on a paired, active store.
  const canPair = !!pairedStore && pairedStore.status !== "suspended";
  // Keep the panel mounted while permissions are re-checked, so the code on screen and its countdown survive
  // (QRP-R2, DEC-QRP-25: a code stays until it expires). It is hidden until verified, and closes once a refresh removes the grant.
  const keepPairing = canPair && section === "pairing" && lastBundleAllows;
  const sections = [...SECTIONS, ...(canPair ? [PAIRING_SECTION] : []), ...(canRotate ? [ROTATION_SECTION] : []),
    ...(ownerEmailChange && (canTransfer || keepEmail) ? [EMAIL_SECTION] : []),
    ...(ownershipTransfer && (canTransfer || keepTransfer) ? [TRANSFER_SECTION] : [])];
  const activeSection = sections.find((s) => s.key === section) ?? SECTIONS[0];
  const visibleSection = activeSection.key;

  function endTransferSession(completed: boolean) {
    const app = useAppStore.getState();
    const authority = usePermissionSession.getState();
    const cachedPairing = queryClient.getQueryData<StoreSessionBootstrap>(sessionQueryKeys.storeSession);
    if (cachedPairing?.status !== "paired" || cachedPairing.session.storeId !== pairedStore?.storeId) return;
    const successNotice = "Đã chuyển quyền. Vui lòng đăng nhập lại.";
    if (authority.generation !== ownerGeneration) {
      if (completed && authority.generation === ownerGeneration + 1 && !app.currentEmployee
        && !authority.session && !authority.requiredPinSession) app.setSessionNotice(successNotice);
      return;
    }
    void permission.session.revokeSession().catch(() => undefined);
    app.setCurrentEmployee(null);
    app.closeDrawer();
    app.setScreen("passcode");
    app.setSessionNotice(completed ? successNotice
      : "Phiên nhân viên không còn hợp lệ. Vui lòng đăng nhập lại.");
    void queryClient.invalidateQueries({ queryKey: ["owner-pin-recovery-eligibility", pairedStore?.storeId] });
  }

  if (!allowed && !keepTransfer && !keepEmail && !keepPairing) {
    return (
      <PortalDrawer testId="settings-drawer" onOutsideClick={closeDrawer}>
        <header className="flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-pos-line bg-white/95 px-[18px] py-3 max-[980px]:min-h-[50px] max-[980px]:gap-x-2.5 max-[980px]:gap-y-2 max-[980px]:px-2.5 max-[980px]:py-2">
          <div className="min-w-0 flex-[1_1_240px] grid gap-1 [&_h1]:m-0 [&_h1]:leading-[1.15] [&_h1]:tracking-normal [&_h2]:m-0 [&_h2]:leading-[1.15] [&_h2]:tracking-normal [&_h3]:m-0 [&_h3]:leading-[1.15] [&_h3]:tracking-normal [&_p]:mb-0 [&_p]:mt-1 [&_p]:overflow-hidden [&_p]:text-ellipsis [&_p]:whitespace-nowrap [&_p]:text-xs [&_p]:text-pos-muted max-sm:[&_h1]:text-[17px] max-sm:[&_h2]:text-[15px] max-sm:[&_h3]:text-[15px] [&_h2]:overflow-hidden [&_h2]:text-ellipsis [&_h2]:whitespace-nowrap [&_h3]:overflow-hidden [&_h3]:text-ellipsis [&_h3]:whitespace-nowrap"><h2>Cài đặt chung</h2><p>Chỉ dành cho quản lý</p></div>
          <Button variant="outlined" onClick={closeDrawer}>Đóng</Button>
        </header>
        <div className="min-h-0 overflow-auto bg-pos-bg p-3 max-[980px]:p-2 grid h-full place-items-center content-center gap-2.5 text-center [&_h3]:m-0">
          <ShieldAlert size={42} color="#b45309" />
          <h3>Không có quyền</h3>
          <p className="text-pos-muted">Tài khoản hiện tại không thể chỉnh cài đặt.</p>
        </div>
      </PortalDrawer>
    );
  }

  return (
    <PortalDrawer testId="settings-drawer" onOutsideClick={closeDrawer}>
      <header className="flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-pos-line bg-white/95 px-[18px] py-3 max-[980px]:min-h-[50px] max-[980px]:gap-x-2.5 max-[980px]:gap-y-2 max-[980px]:px-2.5 max-[980px]:py-2">
        <div className="min-w-0 flex-[1_1_240px] grid gap-1 [&_h1]:m-0 [&_h1]:leading-[1.15] [&_h1]:tracking-normal [&_h2]:m-0 [&_h2]:leading-[1.15] [&_h2]:tracking-normal [&_h3]:m-0 [&_h3]:leading-[1.15] [&_h3]:tracking-normal [&_p]:mb-0 [&_p]:mt-1 [&_p]:overflow-hidden [&_p]:text-ellipsis [&_p]:whitespace-nowrap [&_p]:text-xs [&_p]:text-pos-muted max-sm:[&_h1]:text-[17px] max-sm:[&_h2]:text-[15px] max-sm:[&_h3]:text-[15px] [&_h2]:overflow-hidden [&_h2]:text-ellipsis [&_h2]:whitespace-nowrap [&_h3]:overflow-hidden [&_h3]:text-ellipsis [&_h3]:whitespace-nowrap">
          <h2>Cài đặt chung {dirty && <span className="ml-2 inline-flex items-center rounded-full bg-[#fff7ed] px-2 py-px text-[11px] font-extrabold text-[#c2410c]" data-testid="settings-dirty-badge">Chưa lưu</span>}</h2>
          <p><span className="mr-1 inline-block h-[7px] w-[7px] align-middle rounded-full bg-[#22c55e]" />Cấu hình quán · online</p>
        </div>
        <div className="flex min-w-0 flex-[0_1_auto] flex-wrap items-center justify-end gap-2.5 [&>*]:shrink-0 [&_.MuiButton-root]:min-h-9 [&_.MuiButton-root]:whitespace-nowrap max-sm:w-full max-sm:justify-start max-sm:[&_.MuiButton-root]:flex-[1_1_128px] max-[980px]:gap-2 max-[980px]:[&_.MuiButton-root]:min-h-[34px]">
          <Button variant="text" startIcon={<ArrowLeft size={15} />} onClick={handleCancel}>Thoát</Button>
          <Button
            variant="contained"
            startIcon={<Save size={15} />}
            data-testid="save-settings-button"
            disabled={!allowed || !seeded || !dirty || updateSettingsMutation.isPending}
            onClick={handleSave}
          >
            {updateSettingsMutation.isPending ? "Đang lưu..." : "Lưu cài đặt"}
          </Button>
        </div>
      </header>

      <div className="min-h-0 overflow-hidden bg-pos-bg">
        {settingsQuery.isError && !keepTransfer && !keepEmail ? (
          <div className="flex flex-col items-center justify-center gap-3 px-5 py-10 text-center text-pos-muted" data-testid="settings-error-state">
            <AlertTriangle size={32} color="#b45309" />
            <strong>Không tải được cài đặt</strong>
            <p>{toToastError(settingsQuery.error)}</p>
            <Button variant="contained" size="small" onClick={() => void settingsQuery.refetch()}>
              Thử tải lại
            </Button>
          </div>
        ) : !seeded ? (
          <p className="text-pos-muted p-4">Đang tải cài đặt...</p>
        ) : (
          <div className="grid h-full min-h-0 grid-cols-[264px_minmax(0,1fr)] max-[980px]:grid-cols-1 max-[980px]:grid-rows-[auto_minmax(0,1fr)]">
            <aside className="grid min-h-0 grid-rows-[minmax(0,1fr)_auto] gap-3 border-r border-pos-line bg-pos-surface2 p-3.5 max-[980px]:grid-rows-none max-[980px]:border-b max-[980px]:border-r-0 max-[980px]:p-2">
              <div className="grid content-start gap-2 overflow-auto [scrollbar-width:thin] max-[980px]:flex max-[980px]:overflow-x-auto max-[980px]:overflow-y-hidden">
                {sections.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    className={clsx(
                      "flex min-h-14 cursor-pointer items-center gap-3 rounded-[10px] border p-3 text-left max-[980px]:min-h-11 max-[980px]:min-w-[150px] max-[980px]:shrink-0 max-[980px]:p-2.5",
                      visibleSection === s.key
                        ? "border-pos-primaryLine bg-white shadow-[0_8px_18px_rgb(15_23_42_/_6%)]"
                        : "border-transparent bg-transparent",
                    )}
                    data-testid={`settings-section-${s.key}`}
                    disabled={!allowed}
                    onClick={() => selectSection(s.key)}
                  >
                    <span
                      className={clsx(
                        "grid h-9 w-9 shrink-0 place-items-center rounded-[9px]",
                        visibleSection === s.key
                          ? "bg-pos-primarySoft text-pos-primary"
                          : s.key === "demo"
                            ? "bg-[#fffbeb] text-pos-warning"
                            : "bg-[#eef2f7] text-pos-muted",
                      )}
                    >
                      {s.icon}
                    </span>
                    <span className="grid min-w-0 gap-0.5">
                      <strong className={clsx("text-[13.5px] leading-tight", visibleSection === s.key && "text-pos-primary")}>{s.label}</strong>
                      <span aria-hidden="true" className="text-[11.5px] leading-tight text-pos-muted max-[980px]:hidden">{s.desc}</span>
                    </span>
                  </button>
                ))}
              </div>
              <div className="grid gap-0.5 rounded-[10px] border border-pos-line bg-white p-3 max-[980px]:hidden">
                <span className="text-[11px] font-black uppercase tracking-[0.05em] text-[#64748b]">Mã quán</span>
                <strong className="overflow-hidden text-ellipsis whitespace-nowrap text-[13px]">{storeNoLabel} · {form.displayName || "Chưa đặt tên"}</strong>
              </div>
            </aside>

            <section className="grid min-h-0 content-start gap-3.5 overflow-auto p-5 max-[980px]:p-3">
              <div className="[&_h3]:m-0 [&_h3]:text-base [&_p]:mb-0 [&_p]:mt-1 [&_p]:text-[12.5px] [&_p]:text-pos-muted">
                <h3>{activeSection.label}</h3>
                <p>{activeSection.detail}</p>
              </div>

              {visibleSection === "pairing" && canPair ? (
                <>
                  {!allowed && <p role="status">Đang kiểm tra lại quyền.</p>}
                  <div hidden={!allowed}>
                    <PairingQrPanel key={`${ownerGeneration}:${pairedStore?.storeId}`} port={devicePairing} timeZone={settingsQuery.data?.timezone}
                      origin={qrPairingLinkOrigin()} storeName={settingsQuery.data?.displayName ?? ""} storeNo={pairedStore?.storeNo ?? 0} />
                  </div>
                </>
              ) : visibleSection === "rotation" && ownerRecovery && canRotate ? (
                <StoreKeyRotationPanel key={otpScope} port={ownerRecovery} storeName={rotationStoreName ?? ""}
                  pendingOtp={currentReceipt} setPendingOtp={updatePendingOtp} otpRequest={otpRequest} rotationResult={rotationResult} />
              ) : visibleSection === "email" && ownerEmailChange && keepEmail ? (
                <>
                  {!canTransfer && <p role="status">Đang kiểm tra lại quyền chủ quán.</p>}
                  <div hidden={!canTransfer}><OwnerEmailChangePanel key={transferScope} port={ownerEmailChange}
                    receiptScope={`${ownerStore}:${ownerEmployeeId}`} verified={canTransfer && !!ownerEmployeeId}
                    onSessionExpired={() => endTransferSession(false)} /></div>
                </>
              ) : visibleSection === "transfer" && ownershipTransfer && keepTransfer ? (
                <>
                  {!canTransfer && <p role="status">Đang kiểm tra lại quyền chủ quán.</p>}
                  <div hidden={!canTransfer}>
                    <OwnershipTransferPanel key={transferScope} port={ownershipTransfer}
                      onTransferred={() => endTransferSession(true)} onSessionExpired={() => endTransferSession(false)} />
                  </div>
                </>
              ) : visibleSection === "info" ? (
                <div className="grid content-start gap-5 rounded-pos border border-pos-line bg-pos-surface p-5 max-[980px]:p-3">
                  <TextField
                    label="Tên hiển thị quán"
                    value={form.displayName}
                    onChange={(e) => { patch({ displayName: e.target.value }); setNameError(""); }}
                    error={!!nameError}
                    helperText={nameError}
                    size="small"
                    fullWidth
                    inputProps={{ "data-testid": "settings-name-input" }}
                  />
                  <TextField label="Địa chỉ" value={form.address} onChange={(e) => patch({ address: e.target.value })} size="small" fullWidth multiline minRows={2} helperText="In ngay dưới tên quán trên hoá đơn." />
                  {isOwner ? <TextField label="Múi giờ cửa hàng" value={form.timezone} onChange={e => patch({ timezone: e.target.value })} size="small" fullWidth helperText="Tên IANA, ví dụ Asia/Ho_Chi_Minh (UTC+7). Chỉ chủ quán được đổi." inputProps={{ "data-testid": "settings-timezone-input" }} />
                    : <p>Múi giờ cửa hàng: {form.timezone}</p>}
                  {forgotStoreKey && <Button className="justify-self-start" onClick={() => setForgotOpen(true)}
                    data-testid="settings-forgot-key">Quên Store Key?</Button>}
                </div>
              ) : visibleSection === "bill" ? (
                <div className="grid content-start gap-5 rounded-pos border border-pos-line bg-pos-surface p-5 max-[980px]:p-3">
                  <TextField label="Chân hoá đơn" value={form.billFooter} onChange={(e) => patch({ billFooter: e.target.value })} size="small" fullWidth multiline minRows={3} helperText="Xuống dòng để in thành nhiều dòng." />
                  <div className="grid gap-1.5 border-t border-dashed border-pos-line pt-3">
                    <span className="text-xs font-extrabold text-pos-muted">Xem trước hoá đơn</span>
                    <div className="grid justify-items-center gap-1.5 rounded-pos border border-dashed border-pos-line bg-pos-surface2 p-4 text-center text-[13px]">
                      <strong className="text-base tracking-[0.02em]">{form.displayName || "Tên quán"}</strong>
                      {form.address && <span className="text-xs text-pos-muted">{form.address}</span>}
                      <div className="my-1 w-full border-t border-dashed border-pos-line" />
                      <div className="flex w-full justify-between gap-2"><span>Cà phê sữa × 2</span><span>58.000</span></div>
                      <div className="flex w-full justify-between gap-2"><span>Trà đào × 1</span><span>42.000</span></div>
                      <div className="my-1 w-full border-t border-dashed border-pos-line" />
                      <div className="flex w-full justify-between gap-2 font-extrabold"><strong>Tổng</strong><strong>100.000đ</strong></div>
                      <div className="mt-1.5 whitespace-pre-line text-xs italic text-pos-muted">{form.billFooter || "Cảm ơn quý khách"}</div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid justify-items-start gap-2.5 rounded-pos border border-[#fde68a] bg-[#fffbeb] p-3.5 [&_p]:m-0 [&_strong]:text-sm">
                  <strong>Dữ liệu mẫu</strong>
                  <p className="text-pos-muted">Xoá phần dữ liệu mẫu đã tạo khi thiết lập quán. Không ảnh hưởng dữ liệu bạn tự tạo.</p>
                  <div className="flex flex-wrap gap-2.5">
                    {canClear && <Button
                      variant="outlined"
                      color="error"
                      startIcon={<Trash2 size={15} />}
                      data-testid="open-clear-demo"
                      onClick={(event) => {
                        event.stopPropagation();
                        setClearOpen(true);
                      }}
                    >
                      Đặt lại dữ liệu mẫu
                    </Button>}
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </div>

      {confirmCancel && (
        <DiscardChangesDialog
          title="Bỏ thay đổi?"
          message="Thoát bây giờ sẽ mất các chỉnh sửa cài đặt chưa lưu."
          onStay={() => setConfirmCancel(false)}
          onDiscard={() => { setConfirmCancel(false); closeDrawer(); }}
        />
      )}

      {clearOpen && <ClearDemoDialog onClose={() => setClearOpen(false)} />}
      {forgotOpen && forgotStoreKey && <ForgotStoreKeyDialog port={forgotStoreKey} onClose={() => setForgotOpen(false)} />}
    </PortalDrawer>
  );
}
