import { useLayoutEffect, useRef, useState } from "react";

type Props = {
  areas: { id: string; name: string; deleted?: boolean }[];
  tables: { areaId: string; deleted?: boolean }[];
  activeAreaId: string | null;
  onSelect: (id: string) => void;
  /** The editor opens on top of the POS floor, so each one needs its own test ids. */
  testIdPrefix?: string;
};

/** Presentation only: arrows scroll; the existing callback selects the area. */
export function FloorAreaChooser({ areas, tables, activeAreaId, onSelect, testIdPrefix = "floor-area" }: Props) {
  const tabs = areas.map(area => ({ ...area, count: tables.filter(table => table.areaId === area.id && !table.deleted).length }));
  // The editor rebuilds its draft arrays on every pointer move; only a visible change may re-measure and re-scroll.
  const tabsKey = JSON.stringify(tabs.map(({ id, name, count }) => [id, name, count]));
  const chooser = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ overflow: false, atStart: true, atEnd: true });

  const measure = () => {
    const outer = chooser.current, list = scroller.current;
    if (!outer || !list) return;
    const next = {
      overflow: list.scrollWidth > outer.clientWidth + 1,
      atStart: list.scrollLeft <= 1,
      atEnd: list.scrollLeft + list.clientWidth >= list.scrollWidth - 1,
    };
    setPosition(old => old.overflow === next.overflow && old.atStart === next.atStart && old.atEnd === next.atEnd ? old : next);
  };

  useLayoutEffect(() => {
    const outer = chooser.current, list = scroller.current;
    if (!outer || !list) return;
    let frame = 0;
    const revealSelected = () => {
      const selected = list.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (selected) {
        const item = selected.getBoundingClientRect(), viewport = list.getBoundingClientRect();
        if (item.left < viewport.left) list.scrollLeft -= viewport.left - item.left;
        else if (item.right > viewport.right) list.scrollLeft += item.right - viewport.right;
      }
      measure();
    };
    const resize = () => {
      measure();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(revealSelected);
    };
    resize();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
    observer?.observe(outer);
    observer?.observe(list);
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(frame); observer?.disconnect(); window.removeEventListener("resize", resize); };
  }, [activeAreaId, tabsKey]);

  const scroll = (direction: number) => {
    const list = scroller.current;
    if (!list) return;
    list.scrollLeft += direction * Math.max(120, list.clientWidth * 0.8);
    measure();
  };

  return <div className="area-chooser" data-testid={`${testIdPrefix}-chooser`} ref={chooser}>
    <button type="button" className="icon-button area-step" data-testid={`${testIdPrefix}-prev`} aria-label="Cuộn khu vực về trước" hidden={!position.overflow} disabled={position.atStart} onClick={() => scroll(-1)}><span aria-hidden="true">‹</span></button>
    <div className="area-tabs b01-zones" aria-label="Khu vực" data-testid={`${testIdPrefix}-scroller`} ref={scroller} onScroll={measure}>
      {tabs.map(area => <button type="button" key={area.id} data-testid={`${testIdPrefix}-${area.id}`} data-deleted={area.deleted || undefined} aria-pressed={area.id === activeAreaId} title={area.name} aria-label={area.deleted ? `${area.name} (đánh dấu xoá)` : area.name} onClick={() => onSelect(area.id)}><span className="b01-zone-name">{area.name}</span><span className="tab-count">{area.count}</span></button>)}
    </div>
    <button type="button" className="icon-button area-step" data-testid={`${testIdPrefix}-next`} aria-label="Cuộn khu vực về sau" hidden={!position.overflow} disabled={position.atEnd} onClick={() => scroll(1)}><span aria-hidden="true">›</span></button>
  </div>;
}
