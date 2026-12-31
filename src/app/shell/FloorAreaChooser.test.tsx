import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { FloorAreaChooser } from "./FloorAreaChooser";

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const nextFrame = () => act(() => new Promise<void>((resolve) => { requestAnimationFrame(() => resolve()); }));

it("keeps the scrolled position when only the number of free tables changes", async () => {
  // The selected area sits 200px left of the visible strip, as if the user had scrolled away from it.
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    return this.getAttribute("aria-pressed") === "true" ? new DOMRect(-200, 0, 100, 44) : new DOMRect(0, 0, 100, 44);
  });
  const areas = [{ id: "a", name: "Tầng trệt" }, { id: "b", name: "Lầu 1" }];
  const tables = [{ id: "t1", areaId: "a" }, { id: "t2", areaId: "a" }];
  const chooser = (list: typeof areas, busy: string[]) => <FloorAreaChooser areas={list} tables={tables} activeAreaId="a" onSelect={() => undefined} isOccupied={(id) => busy.includes(id)}/>;

  const { rerender } = render(chooser(areas, []));
  await nextFrame();
  const strip = screen.getByTestId("floor-area-scroller");
  strip.scrollLeft = 500;

  rerender(chooser(areas, ["t1"]));
  await nextFrame();
  expect(screen.getByTestId("floor-area-a")).toHaveTextContent("1/2 bàn trống");
  expect(strip.scrollLeft).toBe(500);

  // A renamed area changes the layout, so the selected one is brought back into view.
  rerender(chooser([{ id: "a", name: "Sân vườn" }, areas[1]], ["t1"]));
  await nextFrame();
  expect(strip.scrollLeft).toBe(300);
});
