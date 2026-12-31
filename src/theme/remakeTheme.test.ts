import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import palette from "../../ui-remake/palette-a-v1.json";
import { createRemakeTheme } from "./remakeTheme";

describe("shared remake theme", () => {
  it("derives CSS/Tailwind variables and MUI from the canonical semantic source", () => {
    const { variables, theme } = createRemakeTheme();
    for (const [token, color] of Object.entries(palette.colors)) expect(variables[token as keyof typeof palette.colors]).toBe(color);
    expect(theme.palette.primary.main).toBe(variables["--primary"]);
    expect(theme.palette.background.paper).toBe(variables["--surface"]);
    expect(theme.palette.text.primary).toBe(variables["--ink"]);
    expect(theme.palette.primary.contrastText).toBe(variables["--primary-ink"]);
    expect(theme.palette.text.secondary).toBe(variables["--muted"]);
    expect(theme.palette.warning.main).toBe(variables["--warning"]);
    expect(theme.typography.fontFamily).toContain("Be Vietnam Pro");
    expect(readFileSync("tailwind.config.ts", "utf8")).toContain('DEFAULT: "var(--primary)"');
  });

  it("propagates a common palette edit to CSS and MUI without modifying screens", () => {
    const colors = { ...palette.colors, "--primary": "#5B21B6", "--surface": "#FAFAF9", "--ink": "#292524" };
    const { variables, theme } = createRemakeTheme(colors);
    expect(variables["--primary"]).toBe(colors["--primary"]);
    expect(variables["--rail"]).toBe(colors["--surface"]);
    expect(palette.colors["--primary"]).not.toBe(colors["--primary"]);
    expect(theme.palette.primary.main).toBe(colors["--primary"]);
    expect(theme.palette.background.paper).toBe(variables["--surface"]);
    expect(theme.palette.text.primary).toBe(variables["--ink"]);
  });

  it("keeps table edges visible on the floor and the occupied price readable", () => {
    const { variables } = createRemakeTheme();
    const luminance = (hex: string) => {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const contrast = (a: string, b: string) => {
      const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
      return (light + 0.05) / (dark + 0.05);
    };
    for (const line of [variables["--line-control"], variables["--table-occupied-line"]]) {
      expect(contrast(line, variables["--surface-2"])).toBeGreaterThanOrEqual(3);
    }
    expect(contrast(variables["--table-occupied-line"], variables["--table-occupied"])).toBeGreaterThanOrEqual(3);
    expect(contrast(variables["--table-occupied-line"], variables["--surface"])).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps literal colors out of the remade payment presentation", () => {
    for (const name of ["PaymentDrawer.tsx", "PaymentCashierPane.tsx", "PaymentSummaryPane.tsx", "paymentShared.tsx", "paymentRemake.css", "OrderDrawer.tsx", "OrderMenuPane.tsx", "OrderCartPane.tsx", "orderRemake.css"]) {
      expect(readFileSync(`src/app/drawers/pos/${name}`, "utf8"), name).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(\s*\d/i);
    }
  });
});
