import { expect, test, type Page } from "@playwright/test";
import { loginAsAdmin } from "./helpers";

// CX-04: two paid orders that share an order number on different business days must keep
// the same number, business day, payment time and total in History and in the reprinted bill.
const coffee = "menu-item-3e43bb8c-198f-443f-83ab-18696983edaa";
const sizeL = "modifier-value-62ca9453-5d44-47f4-8f85-a943d526348d";
// Seeded paid orders use fixed past dates and seeded open orders take the load day, so the page
// loads one day before the two sales. The sales straddle midnight on two business days with no seeds.
const loadAt = new Date("2026-12-20T08:00:00+07:00");
const firstDay = { label: "21/12/2026", at: new Date("2026-12-21T23:40:00+07:00") };
const secondDay = { label: "22/12/2026", at: new Date("2026-12-22T00:10:00+07:00") };
// Longer than the 30 s authority fallback check, so an expired session is noticed deterministically.
const authorityCheck = 31_000;

test.use({ timezoneId: "Asia/Ho_Chi_Minh" });

async function sellTakeaway(page: Page, cups: number, dayLabel: string) {
  await page.getByTestId("nav-takeaway").click();
  const order = page.getByTestId("order-drawer");
  await page.getByTestId(coffee).click();
  await page.getByTestId(sizeL).click();
  await page.getByTestId("modifier-confirm").click();
  for (let cup = 1; cup < cups; cup += 1) await order.getByTestId("order-cart-increase").click();
  await order.getByTestId("submit-order-button").click();
  const payment = page.getByTestId("payment-drawer");
  await payment.getByTestId("payment-received-amount").fill("100000");
  await payment.getByTestId("print-receipt-checkbox").check();
  await payment.getByTestId("pay-button").click();
  const bill = page.getByTestId("receipt-document");
  await expect(bill).toBeVisible();
  const text = (await bill.innerText()).replace(/\s+/g, " ");
  // Time keeps flowing after a clock jump, so read the paid minute from the bill instead of assuming it.
  const paidAt = text.match(new RegExp(`\\d{2}:\\d{2} ${dayLabel}`))?.[0];
  expect(paidAt, "the bill shows a payment time on the expected business day").toBeTruthy();
  const sold = { orderNo: await bill.getAttribute("data-order-no"), total: await bill.getAttribute("data-total"), paidAt: paidAt! };
  await page.getByTestId("receipt-close-footer").click();
  await expect(page.getByTestId("receipt-preview")).toBeHidden();
  return sold;
}

test("History and the reprinted bill agree for the same order number on two business days", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "Desktop coverage; the check is about data, not layout");
  await page.addInitScript(() => { window.print = () => {}; });
  await page.clock.install({ time: loadAt });
  await page.goto("/");
  await loginAsAdmin(page);

  // About 40 hours later the 12 h shift session has expired; the next authority check returns to the PIN screen.
  await page.clock.setSystemTime(firstDay.at);
  await page.clock.runFor(authorityCheck);
  await expect(page.getByTestId("passcode-screen")).toBeVisible();
  await loginAsAdmin(page);
  const first = await sellTakeaway(page, 1, firstDay.label);
  expect(first.orderNo).toBe("1");

  // Thirty minutes later the session from the first day is still valid. Mock data lives in memory, so no reload.
  await page.clock.setSystemTime(secondDay.at);
  await page.clock.runFor(authorityCheck);
  await expect(page.getByTestId("floor-view")).toBeVisible();
  await expect(page.getByTestId("passcode-screen")).toHaveCount(0);
  const second = await sellTakeaway(page, 2, secondDay.label);
  expect(second.orderNo).toBe("1");
  expect(second.total).not.toBe(first.total);

  await page.getByTestId("nav-order-history").click();
  await page.getByTestId("history-date-filter-button").click();
  await page.getByTestId("history-date-range-7days").click();
  await page.getByRole("button", { name: "Mang đi", exact: true }).click();
  await page.getByRole("button", { name: "Đã thanh toán", exact: true }).click();

  const rows = page.locator('[data-testid^="history-row-"][data-order-no="1"][data-table-label="Mang đi"]');
  await expect(rows).toHaveCount(2);
  for (const day of [firstDay, secondDay]) {
    await expect(page.getByRole("heading", { level: 4, name: new RegExp(day.label) })).toBeVisible();
  }

  // Newest first: the second business day is listed before the first one.
  for (const [index, sold] of [[0, second], [1, first]] as const) {
    await expect(rows.nth(index)).toHaveAttribute("data-total", String(sold.total));
    await rows.nth(index).click();
    await expect(page.getByTestId("history-order-reference")).toHaveText(/^Đơn #1$/);
    await expect(page.getByTestId("history-order-dates")).toHaveText(`Thanh toán ${sold.paidAt}`);
    await page.getByTestId("history-reprint-button").click();
    const bill = page.getByTestId("receipt-document");
    await expect(bill).toHaveAttribute("data-order-no", "1");
    await expect(bill).toHaveAttribute("data-total", String(sold.total));
    await expect(bill).toContainText(sold.paidAt);
    await page.getByTestId("receipt-close-footer").click();
    await expect(page.getByTestId("receipt-preview")).toBeHidden();
  }
});
