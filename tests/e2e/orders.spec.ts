import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const pizza = {
  id: "margherita",
  size: 32,
  extras: ["mozzarella"],
  quantity: 2,
};
const cola = { id: "cola", size: null, extras: [], quantity: 1 };
async function seed(page: Page, lines: unknown[] = [pizza, cola]) {
  await page.goto("/ar");
  await page.evaluate(
    (lines) =>
      localStorage.setItem(
        "forn.cart.v1",
        JSON.stringify({ version: 1, lines }),
      ),
    lines,
  );
  await page.goto("/ar/checkout");
}
async function audit(page: Page) {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(
    result.violations.map((v) => [
      v.id,
      v.nodes.map((n) => [n.target, n.failureSummary]),
    ]),
  ).toEqual([]);
}
test("touch checkout 550 / 525, language, refresh and private receipt", async ({
  browser,
  baseURL,
}) => {
  test.setTimeout(60000);
  const page = await browser.newPage({
    baseURL,
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/ar");
  await page.locator(".dish").first().tap();
  await page.locator("input[value='32']").tap();
  await page.locator("input[value='mozzarella']").tap();
  await expect(page.locator("output")).toContainText("245");
  await page.locator(".quantity button").last().tap();
  await page.locator(".add-food").tap();
  await expect(page.locator(".cart-bar")).toContainText("490");
  await page.locator(".sheet").waitFor({ state: "hidden" });
  await page.locator(".cta").first().tap();
  await page.locator("#cola a").tap();
  await page.locator(".add-food").tap();
  await expect(page.locator(".cart-bar")).toContainText("525");
  await page.reload();
  await page.locator(".cart-bar").tap();
  await expect(page.locator(".cart-line")).toHaveCount(2);
  expect(
    await page.evaluate(() =>
      JSON.parse(localStorage.getItem("forn.cart.v1")!),
    ),
  ).toEqual({ version: 1, lines: [pizza, cola] });
  await page.locator(".bag-foot a").tap();
  const grand = page.locator(".grand bdi");
  await expect(grand).toContainText("525");
  await page.locator("input[value=delivery]").tap();
  await expect(grand).toContainText("550");
  await page.locator(".fulfill-choice select").selectOption("zoneB");
  await expect(grand).toContainText("565");
  await page.locator(".fulfill-choice select").selectOption("zoneA");
  await page.locator(".preset select").selectOption("slice");
  await page.locator("header .locale").tap();
  await expect(grand).toContainText("550");
  await expect(page.locator(".preset select")).toHaveValue("slice");
  await page.locator("input[value=pickup]").tap();
  await expect(grand).toContainText("525");
  await expect(page.locator(".fulfill-choice select")).toHaveCount(0);
  await page.locator(".bill button").tap();
  await expect(page.locator(".ticket-number")).toBeVisible();
  await expect(page.locator(".ticket")).toContainText("525");
  await expect(page.locator(".cart-trigger span")).toHaveText("0");
  const number = await page.locator(".ticket-number").textContent();
  await page.reload();
  await expect(page.locator(".ticket-number")).toHaveText(number!);
  await page.locator("header .locale").tap();
  await expect(page.locator(".ticket-number")).toHaveText(number!);
  const other = await browser.newPage();
  await other.goto(page.url());
  await expect(other.locator(".empty-cart")).toBeVisible();
  await expect(other.locator(".ticket-number")).toHaveCount(0);
  expect(errors).toEqual([]);
  await other.close();
  await page.close();
});
test("edit, merge, cap, cancel, delete and stale cart", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await seed(page, [
    pizza,
    { ...pizza, size: 25, quantity: 9 },
    { ...cola, id: "invalid" },
  ]);
  await expect(page.locator(".ordering>[role=alert]")).toBeVisible();
  const row = page.locator(".cart-line").last();
  await row.locator(".edit-line").click();
  await row.locator("input[value='32']").check();
  await row.locator(".save-line").click();
  await expect(row.locator("[role=alert]")).toContainText("10");
  await expect(page.locator(".cart-line")).toHaveCount(2);
  await row.locator(".counter button").first().click();
  await row.locator(".save-line").click();
  await expect(page.locator(".cart-line")).toHaveCount(1);
  await expect(row.locator(".counter span")).toHaveText("10");
  await expect(row.locator(".counter button").last()).toBeDisabled();
  await row.locator(".edit-line").click();
  await row.locator("input[value=olives]").check();
  await row.locator(".line-actions button").last().click();
  await expect(page.locator(".grand bdi")).toContainText("2450");
  await row.locator(".remove-line").click();
  await expect(page.locator(".empty-cart")).toBeVisible();
  await expect(page.locator(".bill")).toHaveCount(0);
});
test("retry shares key, offline and closed block, two submissions commit once", async ({
  page,
  context,
}) => {
  await seed(page);
  const confirm = page.locator(".bill button");
  await page.locator(".bill select").selectOption("closed");
  await expect(confirm).toBeDisabled();
  await page.locator(".bill select").selectOption("open");
  await context.setOffline(true);
  await expect(confirm).toBeDisabled();
  await context.setOffline(false);
  await expect(confirm).toBeEnabled();
  const keys: string[] = [];
  await page.route("**/api/demo/quote", async (route) => {
    keys.push(route.request().postDataJSON().key);
    if (keys.length === 1)
      return route.fulfill({ status: 503, json: { error: "failed" } });
    await new Promise((resolve) => setTimeout(resolve, 200));
    await route.continue();
  });
  await confirm.click();
  await expect(page.locator(".order-error")).toBeVisible();
  await expect(page.locator(".cart-line")).toHaveCount(2);
  await confirm.evaluate((b: HTMLButtonElement) => {
    b.click();
    b.click();
  });
  await expect(page.locator(".ticket")).toBeVisible();
  expect(keys).toHaveLength(2);
  expect(keys[1]).toBe(keys[0]);
  expect(
    await page.evaluate(() =>
      Object.keys(sessionStorage).filter((k) => k.startsWith("forn.receipt.")),
    ),
  ).toHaveLength(1);
});
test("new quote needs review before confirmation", async ({ page }) => {
  await seed(page);
  await page.route("**/api/demo/quote", (route) =>
    route.fulfill({
      json: {
        price: {
          amounts: [50000, 3500],
          subtotal: 53500,
          fee: 0,
          total: 53500,
        },
      },
    }),
  );
  await page.locator(".bill button").click();
  await expect(page.locator(".order-error")).toBeVisible();
  await expect(page.locator(".grand")).toContainText("535");
  await expect(page.locator(".cart-trigger span")).toHaveText("3");
  await page.locator(".bill button").click();
  await expect(page.locator(".ticket")).toContainText("535");
});
test("drawer, checkout and receipt accessibility", async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 390, height: 844 });
  await seed(page);
  await page.locator(".cart-trigger").click();
  await expect(page.locator(".cart-drawer")).toBeVisible();
  await audit(page);
  await page.keyboard.press("Escape");
  await expect(page.locator(".cart-trigger")).toBeFocused();
  await page.locator("input[value=delivery]").check();
  await audit(page);
  await page.locator(".bill button").click();
  await expect(page.locator(".ticket")).toBeVisible();
  await audit(page);
});
test("direct-entry adds persist, reduced motion suppresses flight and merged limits apply", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en/menu/cola?qty=6");
  await page.locator(".add-food").click();
  await expect(page.locator(".cart-trigger span")).toHaveText("6");
  await expect(page.locator(".flying-food")).toHaveCount(0);
  await page.locator(".add-food").click();
  await expect(page.locator(".quote-bar [role=status]")).toContainText("10");
  await page.locator(".cart-trigger").click();
  await expect(page.locator(".counter span")).toHaveText("6");
  await page.locator(".remove-line").click();
  await expect(page.locator(".empty-cart")).toBeVisible();
});
