import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("search across languages, empty state, category and single size", async ({
  page,
}) => {
  await page.goto("/ar/menu");
  const input = page.getByRole("searchbox").or(page.getByRole("textbox"));
  await input.fill("BBQ chicken");
  await expect(page.locator(".product-list li")).toHaveCount(2);
  await expect(page.locator("#slice-bbq")).toBeVisible();
  await expect(page.locator("#bbq")).toBeVisible();
  await input.fill("xxxx");
  await page.locator(".empty-result button").click();
  await expect(input).toBeFocused();
  await expect(page.locator(".product-list li")).toHaveCount(46);
  await input.fill("كولا");
  await page.locator("#cola a").click();
  await expect(page.locator("dialog")).toBeVisible();
  await expect(page.locator("fieldset")).toHaveCount(0);
  await expect(page.locator("output")).toContainText("35");
  await page.locator(".quantity button").last().click();
  await expect(page.locator("output")).toContainText("70");
  await page.goBack();
  await expect(input).toHaveValue("كولا");
  await expect(page.locator("#cola a")).toBeFocused();
});
for (const width of [320, 390, 1440]) {
  test("choose, switch locale and reload at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/ar/menu");
    await page.locator("#margherita a").click();
    await expect(page.locator("dialog")).toBeVisible();
    await expect(page.locator("input[value='25']")).toBeChecked();
    await expect(page.locator("output")).toContainText("155");
    await page.locator("input[value='32']").check();
    await page.locator("input[value='mozzarella']").check();
    await expect(page.locator("output")).toContainText("245");
    await page.locator(".quantity button").last().click();
    await expect(page.locator("output")).toContainText("490");
    expect(
      await page
        .locator("dialog")
        .evaluate((el) => el.scrollWidth - el.clientWidth),
    ).toBe(0);
    await page.locator(".switch").click();
    await expect(page).toHaveURL(
      /en\/menu\/margherita\?size=32&extras=mozzarella&qty=2/,
    );
    await expect(page.locator("dialog")).toHaveCount(0);
    await page.reload();
    await expect(page.locator("output")).toContainText("EGP 490");
    await expect(page.locator("input[value='32']")).toBeChecked();
    await expect(page.locator("input[value='mozzarella']")).toBeChecked();
    await page.locator("header .locale").click();
    await expect(page.locator("output")).toContainText("490");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  });
}
test("modal focus, Escape, Back, Forward and axe", async ({ page }) => {
  await page.goto("/en/menu");
  const link = page.locator("#cheese a");
  await link.focus();
  await page.keyboard.press("Enter");
  const modal = page.locator("dialog");
  await expect(modal).toBeVisible();
  await expect(page.locator(".dismiss")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator(".switch")).toBeFocused();
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(
    result.violations.map((v) => [v.id, v.nodes.map((n) => n.failureSummary)]),
  ).toEqual([]);
  await page.locator("input[value='32']").check();
  await page.locator("input[value='olives']").check();
  await expect(page.locator("output")).toContainText("290");
  await page.keyboard.press("Escape");
  await expect(link).toBeFocused();
  await page.goForward();
  await expect(modal).toBeVisible();
  await expect(page.locator("output")).toContainText("290");
  await expect(page.locator("input[value='olives']")).toBeChecked();
  await page.goBack();
  await expect(link).toBeFocused();
});
test("invalid input, quantity boundary and unknown product", async ({
  page,
}) => {
  await page.goto("/en/menu/cola?qty=10&extras=olives&size=32");
  await expect(page.locator("output")).toContainText("350");
  await expect(page.locator(".quantity button").last()).toBeDisabled();
  await expect(page.locator("fieldset")).toHaveCount(0);
  await page.goto("/en/menu/unknown-product");
  await expect(page.locator(".config")).toHaveCount(0);
  await expect(page.locator("body")).toContainText("404");
});
test("five shots advance and reverse, reduced motion unpins, box enters", async ({
  page,
}) => {
  await page.goto("/ar");
  const beats = page.locator("#story li");
  for (const index of [0, 1, 2, 3, 4, 1]) {
    await beats
      .nth(index)
      .evaluate((el) => el.scrollIntoView({ block: "center" }));
    await expect(beats.nth(index)).toHaveAttribute("data-active", "true");
  }
  await page.locator("#branch").scrollIntoViewIfNeeded();
  await expect(page.locator(".delivery-art")).toHaveAttribute(
    "data-arrived",
    "true",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".window")).toBeHidden();
  await expect(page.locator("#story li picture:visible")).toHaveCount(5);
});
test("static kitchen and direct link without JS", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  await page.goto("/ar");
  await expect(page.locator("#story li picture:visible")).toHaveCount(5);
  await page.goto("/ar/menu/margherita?size=32&extras=mozzarella");
  await expect(page.locator("output")).toContainText("245");
  await page.close();
});
