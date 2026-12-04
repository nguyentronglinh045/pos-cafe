import { expect, test, type Locator, type Page } from "@playwright/test";
import { loginAsAdmin } from "./helpers";

const coffee = "menu-item-3e43bb8c-198f-443f-83ab-18696983edaa";

async function addCoffee(page: Page) {
  await page.getByTestId(coffee).click();
  await page.getByTestId("modifier-value-62ca9453-5d44-47f4-8f85-a943d526348d").click();
  await page.getByTestId("modifier-confirm").click();
  await expect(page.getByTestId("order-drawer").getByText("Size L")).toBeVisible();
}

async function expectNoHorizontalScroll(control: Locator) {
  await expect(control).toBeVisible();
  await expect.poll(() => control.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    for (let parent = element.parentElement; parent; parent = parent.parentElement) {
      const bounds = parent.getBoundingClientRect();
      const overflow = getComputedStyle(parent).overflowX;
      if (parent.scrollLeft !== 0 || (overflow !== "visible" && (rect.left < bounds.left - 1 || rect.right > bounds.right + 1))) return false;
    }
    return rect.left >= -1 && rect.right <= window.innerWidth + 1;
  })).toBe(true);
}

test("takeaway checkout preserves the cart on back and records one paid order", async ({ page }, info) => {
  test.skip(!["desktop", "small-landscape"].includes(info.project.name), "Desktop and minimum landscape coverage");
  if (info.project.name === "small-landscape") await page.setViewportSize({ width: 568, height: 320 });
  await page.addInitScript(() => {
    type PrintObserver = Window & { takeawayPrints?: number };
    const root = window.top as PrintObserver;
    if (root === window) root.takeawayPrints = 0;
    window.print = () => { root.takeawayPrints = (root.takeawayPrints ?? 0) + 1; };
  });
  await page.goto("/");
  await loginAsAdmin(page);

  await page.getByTestId("nav-takeaway").click();
  const order = page.getByTestId("order-drawer");
  await expect(order).toBeVisible();
  await expect(page.getByTestId("takeaway-drawer")).toHaveCount(0);
  const proceed = order.getByTestId("submit-order-button");
  await expect(proceed).toHaveText("Thanh toán");
  await expect(proceed).toBeDisabled();
  await expectNoHorizontalScroll(page.getByTestId(coffee));
  await addCoffee(page);
  await order.getByTestId("b02-note").click();
  await order.getByTestId("b02-line-note").fill("Ít đá F04");
  await expectNoHorizontalScroll(proceed);
  await proceed.click();

  const payment = page.getByTestId("payment-drawer");
  await expect(payment.getByTestId("pay-item-line")).toHaveCount(1);
  await expect(payment.getByTestId("pay-select-all")).toHaveCount(0);
  await expect(payment.getByTestId("print-provisional-button")).toHaveCount(0);
  await expect(page.getByTestId("receipt-document")).toHaveCount(0);
  const back = payment.getByTestId("payment-back-button");
  await expectNoHorizontalScroll(back);
  await back.click();

  await expect(order.getByTestId("order-cart-quantity")).toHaveText("1");
  await expect(order.getByText("Size L")).toBeVisible();
  await order.getByTestId("b02-note").click();
  await expect(order.getByTestId("b02-line-note")).toHaveValue("Ít đá F04");
  await order.getByTestId("order-cart-increase").click();
  await proceed.click();
  const amountDue = payment.getByTestId("payment-amount-due-value");
  await expect(amountDue).toHaveAttribute("data-amount", "72000");
  await expectNoHorizontalScroll(amountDue);

  const confirm = payment.getByTestId(info.project.name === "desktop" ? "pay-button" : "pay-button-footer");
  const received = payment.getByTestId("payment-received-amount");
  await expectNoHorizontalScroll(confirm);
  await expectNoHorizontalScroll(received);
  await received.fill("71999");
  await expect(confirm).toBeDisabled();
  await received.fill("72000");
  await expect(confirm).toBeEnabled();
  await expect(payment.getByTestId("payment-change-summary-value")).toContainText("0");
  await received.fill("100000");
  await expect(payment.getByTestId("payment-change-summary-value")).toContainText(/28[.\s]000/);
  await payment.getByTestId("print-receipt-checkbox").check();
  await confirm.click();
  const bill = page.getByTestId("receipt-document");
  await expect(bill).toHaveAttribute("data-total", "72000");
  await expect(bill).toHaveAttribute("data-change-amount", "28000");
  await expect(bill).toContainText(/Mang đi/i);
  const billNo = await bill.getAttribute("data-order-no");
  const print = page.getByTestId("receipt-print-button");
  await expectNoHorizontalScroll(print);
  await print.click();
  await expect.poll(() => page.evaluate(() => (window as Window & { takeawayPrints?: number }).takeawayPrints)).toBe(1);
  await expect(page.locator('iframe[aria-hidden="true"]')).toHaveCount(0);
  await page.getByTestId("receipt-close-footer").press("Enter");
  await expect(page.getByTestId("receipt-preview")).toBeHidden();
  await page.getByTestId("nav-order-history").click();
  await page.getByRole("button", { name: "Mang đi", exact: true }).click();
  await page.getByRole("button", { name: "Đã thanh toán", exact: true }).click();
  const history = page.locator('[data-testid^="history-row-"][data-table-label="Mang đi"]');
  await expect(history).toHaveCount(1);
  await expect(history.first()).toHaveAttribute("data-order-no", String(billNo));
  await expect(history.first()).toContainText(/72[.\s]000/);
});

test("reloading either takeaway screen drops the unconfirmed cart", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "The reload contract is independent of the viewport");
  await page.goto("/");
  await loginAsAdmin(page);
  for (const openPayment of [false, true]) {
    await page.getByTestId("nav-takeaway").click();
    const order = page.getByTestId("order-drawer");
    await expect(order.getByTestId("order-cart-line")).toHaveCount(0);
    await addCoffee(page);
    if (openPayment) await order.getByTestId("submit-order-button").click();
    await page.reload();
    await loginAsAdmin(page);
  }
  await page.getByTestId("nav-takeaway").click();
  await expect(page.getByTestId("order-drawer").getByTestId("order-cart-line")).toHaveCount(0);
});

test("leaving either takeaway screen discards the cart and creates no paid order", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "The draft lifecycle is independent of the viewport");
  await page.goto("/");
  await loginAsAdmin(page);

  for (const openPayment of [false, true]) {
    await page.getByTestId("nav-takeaway").click();
    const order = page.getByTestId("order-drawer");
    await expect(order.getByTestId("order-cart-line")).toHaveCount(0);
    await addCoffee(page);
    if (openPayment) {
      await order.getByTestId("submit-order-button").click();
      await page.getByTestId("b03-close").click();
    } else {
      await order.getByTestId("order-close-button").click();
      await page.getByRole("button", { name: "Bỏ đơn", exact: true }).click();
    }
    await expect(page.getByTestId("floor-view")).toBeVisible();
  }
  await page.getByTestId("nav-order-history").click();
  await page.getByRole("button", { name: "Mang đi", exact: true }).click();
  await page.getByRole("button", { name: "Đã thanh toán", exact: true }).click();
  await expect(page.getByText("Không có đơn phù hợp với bộ lọc hiện tại.", { exact: true })).toBeVisible();
});
