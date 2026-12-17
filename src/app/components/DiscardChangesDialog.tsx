import { Button } from "@mui/material";
import { PortalPopup } from "./PortalPopup";

// Confirmation shown when an admin drawer with unsaved edits is closed.
export function DiscardChangesDialog({
  title,
  message,
  onStay,
  onDiscard,
}: {
  title: string;
  message: string;
  onStay(): void;
  onDiscard(): void;
}) {
  return (
    <PortalPopup placement="Centered" viewport="workspace" overlayClassName="bg-slate-900/50" onOutsideClick={onStay}>
      <div className="grid w-[min(360px,90vw)] gap-3 rounded-pos bg-pos-surface p-6 shadow-[0_20px_60px_rgb(0_0_0_/_25%)] [&_h3]:m-0 [&_p]:m-0 [&_p]:text-sm [&_p]:text-pos-muted" onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>
        <p>{message}</p>
        <div className="flex flex-wrap justify-end gap-2.5 [&_.MuiButton-root]:min-w-24">
          <Button variant="outlined" onClick={onStay}>Ở lại</Button>
          <Button variant="contained" color="error" onClick={onDiscard}>Bỏ thay đổi</Button>
        </div>
      </div>
    </PortalPopup>
  );
}
