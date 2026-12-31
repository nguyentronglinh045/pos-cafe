import clsx from "clsx";
import type { CSSProperties, PointerEventHandler } from "react";
import type { DraftTable } from "@/features/admin/floorEditorDraft";
import { getFloorTableBackgroundAsset } from "../../floorTableBackgroundAssets";

interface FloorEditorTableNodeProps {
  item: DraftTable;
  isSelected: boolean;
  labelBoost: number;
  style: CSSProperties;
  onPointerDown: PointerEventHandler<HTMLDivElement>;
  onPointerMove: PointerEventHandler<HTMLDivElement>;
  onPointerUp: PointerEventHandler<HTMLDivElement>;
}

export function FloorEditorTableNode({
  item,
  isSelected,
  labelBoost,
  style,
  onPointerDown,
  onPointerMove,
  onPointerUp,
}: FloorEditorTableNodeProps) {
  const background = getFloorTableBackgroundAsset(item.backgroundAssetKey);

  return (
    <div
      role="button"
      tabIndex={0}
      className={clsx(
        "absolute grid cursor-grab place-items-center overflow-hidden border-[length:calc(1.5*var(--table-ring-unit,1px))] bg-white bg-cover bg-center text-center font-black shadow-[0_8px_18px_rgb(15_23_42_/_10%)] transition-[border-color,box-shadow] duration-100 [@media(hover:hover)]:hover:border-[color:var(--ink)] [@media(hover:hover)]:hover:shadow-[0_0_0_var(--table-ring-unit,1px)_var(--ink),0_8px_18px_rgb(15_23_42_/_16%)] active:cursor-grabbing [&_small]:mt-[3px] [&_small]:block [&_small]:text-[10px] [&_small]:font-bold [&_small]:text-pos-muted",
        item.status === "occupied"
          ? "border-[color:var(--table-occupied-line)]"
          : "border-[color:var(--line-control)]",
        item.shape === "round" ? "rounded-full" : "rounded-pos",
        isSelected && "!z-50 outline outline-2 outline-offset-2 outline-pos-primary",
        item.deleted && "opacity-40",
      )}
      style={{
        ...style,
        backgroundImage: background ? `url("${background.assetKey}")` : undefined,
      }}
      data-testid={`fe-table-${item.id}`}
      data-table-status={item.status}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
    >
      <span
        // The editor keeps the table's own background visible, so occupancy only colours the name.
        className={clsx("grid place-items-center leading-none", item.status === "occupied" && "rounded-[6px] bg-[color:var(--table-occupied)] px-2 py-1")}
        style={{ transform: `scale(${labelBoost})`, transformOrigin: "center" }}
      >
        <span data-floor-label="name">{item.name}</span>
      </span>
    </div>
  );
}
