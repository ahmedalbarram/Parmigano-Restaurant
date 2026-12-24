import { expect, test } from "@playwright/test";
import { categories, catalog } from "../../lib/catalog";

for (const locale of ["ar", "en"]) {
  test(`expanded menu and single slices in ${locale}`, async ({ page }) => {
    test.setTimeout(60000);
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.setViewportSize({ width: locale === "ar" ? 390 : 1440, height: 844 });
    await page.goto("/" + locale + "/menu");
    const cards = page.locator(".product-list li");
    await expect(cards).toHaveCount(46);
    await cards.locator("img").evaluateAll(async (images) => {
      await Promise.all(images.map((img) => (img as HTMLImageElement).decode()));
    });
    const buttons = page.locator(".menu-filter-btn");
    for (const key of ["pizza", "sides", "drinks", "desserts", "slices"] as const) {
      await buttons.nth(categories.indexOf(key) + 1).click();
      await expect(cards).toHaveCount(catalog[key].length);
      await expect(cards.first()).toHaveId(catalog[key][0].id);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(page.viewportSize()!.width);
    }
    await page.locator("#slice-cheese a").click();
    await expect(page.locator("dialog output")).toContainText("45");
    await expect(page.locator("dialog fieldset")).toHaveCount(0);
    await page.locator(".add-food").click();
    await page.locator(".sheet").waitFor({ state: "hidden" });
    await page.locator(".cart-trigger").first().click();
    await expect(page.locator(".cart-line")).toContainText("45");
    expect(errors).toEqual([]);
  });
}
