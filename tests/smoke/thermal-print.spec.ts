import { expect, test, type Page } from "@playwright/test";
import { loginAsAdmin } from "./helpers";

const COFFEE_ITEM = "menu-item-3e43bb8c-198f-443f-83ab-18696983edaa";
const MODIFIER_SIZE_L = "modifier-value-62ca9453-5d44-47f4-8f85-a943d526348d";
const TABLE_B01 = "table-7b035353-73d6-44bc-8ec4-1ab9951f7a58";

async function assertThermalPrintFrameLayout(page: Page, iframeHtml: string, expectedVariant: "kitchen" | "ticket" | "receipt") {
  const printPage = await page.context().newPage();
  try {
    await printPage.emulateMedia({ media: "print" });

    // 1. Test PT-210 / POS58ENG 48mm usable width (~181px @ 96 CSS dpi, Scale 100%)
    await printPage.setViewportSize({ width: 181, height: 600 });
    await printPage.setContent(iframeHtml, { waitUntil: "load" });

    const metrics48 = await printPage.evaluate(() => {
      const paper = document.querySelector<HTMLElement>('[data-testid="receipt-document"]')!;
      const paperRect = paper.getBoundingClientRect();
      const paperStyle = getComputedStyle(paper);
      const titleEl = paper.querySelector<HTMLElement>(".pos-receipt-title")!;
      const titleStyle = getComputedStyle(titleEl);
      const lineNameEl = paper.querySelector<HTMLElement>(".pos-receipt-line-name")!;
      const lineNameStyle = getComputedStyle(lineNameEl);
      const totalValEl = paper.querySelector<HTMLElement>(".pos-receipt-total-value");
      const totalValStyle = totalValEl ? getComputedStyle(totalValEl) : null;
      const kitchenQtyEl = paper.querySelector<HTMLElement>(".pos-receipt-kitchen-qty");
      const kitchenQtyStyle = kitchenQtyEl ? getComputedStyle(kitchenQtyEl) : null;

      const allNodes = [paper, ...Array.from(paper.querySelectorAll<HTMLElement>("*"))];
      const nonBlackOrFaded = allNodes
        .filter((el) => {
          const st = getComputedStyle(el);
          return (
            st.color !== "rgb(0, 0, 0)" ||
            st.opacity !== "1" ||
            st.textShadow !== "none" ||
            st.boxShadow !== "none" ||
            st.filter !== "none" ||
            st.transform !== "none"
          );
        })
        .map((el) => el.className || el.tagName);

      const overflowingNodes = allNodes
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && (r.left < paperRect.left - 0.5 || r.right > paperRect.right + 0.5);
        })
        .map((el) => `${el.className}:${el.getBoundingClientRect().right.toFixed(1)}>${paperRect.right.toFixed(1)}`);

      return {
        variant: paper.dataset.variant,
        paperWidth: paperRect.width,
        scrollWidth: paper.scrollWidth,
        clientWidth: paper.clientWidth,
        docScrollWidth: document.documentElement.scrollWidth,
        fontFamily: paperStyle.fontFamily,
        bodyFontSizePx: parseFloat(lineNameStyle.fontSize),
        bodyFontWeight: lineNameStyle.fontWeight,
        titleFontSizePx: parseFloat(titleStyle.fontSize),
        titleFontWeight: titleStyle.fontWeight,
        totalFontSizePx: totalValStyle ? parseFloat(totalValStyle.fontSize) : null,
        totalFontWeight: totalValStyle ? totalValStyle.fontWeight : null,
        kitchenQtyFontSizePx: kitchenQtyStyle ? parseFloat(kitchenQtyStyle.fontSize) : null,
        kitchenQtyFontWeight: kitchenQtyStyle ? kitchenQtyStyle.fontWeight : null,
        nonBlackOrFaded,
        overflowingNodes,
      };
    });

    expect(metrics48.variant).toBe(expectedVariant);
    expect(metrics48.fontFamily.toLowerCase()).toContain("arial");
    expect(metrics48.nonBlackOrFaded).toEqual([]);
    expect(metrics48.overflowingNodes).toEqual([]);
    expect(metrics48.scrollWidth).toBeLessThanOrEqual(metrics48.clientWidth + 1);
    expect(metrics48.docScrollWidth).toBeLessThanOrEqual(182);
    expect(metrics48.paperWidth).toBeLessThanOrEqual(181.5);

    // 11pt = 14.6667px, 12pt = 16px, 14pt = 18.6667px
    expect(metrics48.bodyFontSizePx).toBeCloseTo(14.667, 1);
    expect(metrics48.bodyFontWeight).toBe("600");
    expect(metrics48.titleFontSizePx).toBeCloseTo(16, 1);
    expect(metrics48.titleFontWeight).toBe("700");

    if (expectedVariant === "kitchen") {
      expect(metrics48.kitchenQtyFontSizePx).toBeCloseTo(16, 1);
      expect(metrics48.kitchenQtyFontWeight).toBe("700");
    } else {
      expect(metrics48.totalFontSizePx).toBeCloseTo(18.667, 1);
      expect(metrics48.totalFontWeight).toBe("700");
    }

    // 2. Test 58mm full roll driver viewport (~219px @ 96dpi) -> capped at 48mm (~181.4px)
    // The receipt is centered on pages wider than the print head, so the unprintable strips stay on both sides.
    const paperBox = () =>
      printPage.evaluate(() => {
        const paper = document.querySelector<HTMLElement>('[data-testid="receipt-document"]')!;
        const rect = paper.getBoundingClientRect();
        const pageWidth = document.documentElement.clientWidth;
        return { width: rect.width, left: rect.left, right: pageWidth - rect.right, scrollWidth: paper.scrollWidth, clientWidth: paper.clientWidth };
      });

    await printPage.setViewportSize({ width: 219, height: 600 });
    const metrics58 = await paperBox();
    expect(metrics58.width).toBeLessThanOrEqual(182);
    expect(metrics58.left).toBeGreaterThan(15);
    expect(Math.abs(metrics58.left - metrics58.right)).toBeLessThanOrEqual(1);

    // 3. Test 80mm thermal printer viewport (80mm = ~302px @ 96dpi -> expands to 72mm = ~272.1px)
    await printPage.setViewportSize({ width: 302, height: 600 });
    const metrics80 = await paperBox();
    expect(metrics80.width).toBeGreaterThan(268);
    expect(metrics80.width).toBeLessThanOrEqual(273);
    expect(metrics80.scrollWidth).toBeLessThanOrEqual(metrics80.clientWidth + 1);
    expect(metrics80.left).toBeGreaterThan(12);
    expect(Math.abs(metrics80.left - metrics80.right)).toBeLessThanOrEqual(1);
  } finally {
    await printPage.close();
  }
}

test("kitchen ticket, provisional ticket, and payment receipt meet PT-210 48mm & 80mm @media print specs", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "Print CSS media metrics are viewport-independent");

  await page.addInitScript(() => {
    const root = window.top as Window & { capturedPrintHtml?: string[] };
    if (root === window) root.capturedPrintHtml = [];
    window.print = () => {
      root.capturedPrintHtml = root.capturedPrintHtml ?? [];
      root.capturedPrintHtml.push("<!doctype html>" + document.documentElement.outerHTML);
    };
  });

  await page.goto("/");
  await loginAsAdmin(page);

  // 1. Create dine-in order -> triggers PHIẾU GỬI BẾP (kitchen)
  await page.getByTestId(TABLE_B01).click();
  await page.getByTestId(COFFEE_ITEM).click();
  await page.getByTestId(MODIFIER_SIZE_L).click();
  await page.getByTestId("modifier-confirm").click();
  await page.getByTestId("b02-note").click();
  await page.getByTestId("b02-line-note").fill("Ít đá, thêm sữa đặc truyền thống");
  await page.getByTestId("submit-order-button-footer").click();

  await expect(page.getByTestId("receipt-document")).toHaveAttribute("data-variant", "kitchen");
  await page.getByTestId("receipt-print-button").click();
  await expect.poll(() => page.evaluate(() => (window as Window & { capturedPrintHtml?: string[] }).capturedPrintHtml?.length ?? 0)).toBe(1);
  const kitchenHtml = await page.evaluate(() => (window as Window & { capturedPrintHtml?: string[] }).capturedPrintHtml![0]);
  await expect(page.locator('iframe[aria-hidden="true"]')).toHaveCount(0);
  await page.getByTestId("receipt-close-footer").press("Enter");
  await expect(page.getByTestId("receipt-preview")).toBeHidden();
  await assertThermalPrintFrameLayout(page, kitchenHtml, "kitchen");

  // 2. Open payment -> print PHIẾU TẠM TÍNH (ticket)
  await page.getByTestId(TABLE_B01).click();
  await page.getByTestId("submit-order-button-footer").click();
  await expect(page.getByTestId("payment-drawer")).toBeVisible();
  await page.getByTestId("print-provisional-button").click();

  await expect(page.getByTestId("receipt-document")).toHaveAttribute("data-variant", "ticket");
  await page.getByTestId("receipt-print-button").click();
  await expect.poll(() => page.evaluate(() => (window as Window & { capturedPrintHtml?: string[] }).capturedPrintHtml?.length ?? 0)).toBe(2);
  const ticketHtml = await page.evaluate(() => (window as Window & { capturedPrintHtml?: string[] }).capturedPrintHtml![1]);
  await expect(page.locator('iframe[aria-hidden="true"]')).toHaveCount(0);
  await page.getByTestId("receipt-close-footer").press("Enter");
  await expect(page.getByTestId("receipt-preview")).toBeHidden();
  await assertThermalPrintFrameLayout(page, ticketHtml, "ticket");

  // 3. Complete payment -> print HOÁ ĐƠN THANH TOÁN (receipt)
  await page.getByTestId("payment-received-amount").fill("500000");
  await page.getByTestId("pay-button").click();

  await expect(page.getByTestId("receipt-document")).toHaveAttribute("data-variant", "receipt");
  await page.getByTestId("receipt-print-button").click();
  await expect.poll(() => page.evaluate(() => (window as Window & { capturedPrintHtml?: string[] }).capturedPrintHtml?.length ?? 0)).toBe(3);
  const receiptHtml = await page.evaluate(() => (window as Window & { capturedPrintHtml?: string[] }).capturedPrintHtml![2]);
  await expect(page.locator('iframe[aria-hidden="true"]')).toHaveCount(0);
  await page.getByTestId("receipt-close-footer").press("Enter");
  await expect(page.getByTestId("receipt-preview")).toBeHidden();
  await assertThermalPrintFrameLayout(page, receiptHtml, "receipt");
});
