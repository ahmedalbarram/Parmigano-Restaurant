import { expect, test } from "@playwright/test";

for (const [locale, width, height] of [["en", 1280, 560], ["ar", 390, 844]] as const) {
  test(`menu controls scroll away and compact mode survives reload in ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/" + locale + "/menu");
    const header = page.locator(".site-header");
    const filters = page.locator(".menu-filters");
    await expect(header).toBeInViewport();
    await expect(filters).toBeInViewport();
    await page.locator("#buffalo").evaluate(el =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    await expect(header).not.toBeInViewport();
    await expect(filters).not.toBeInViewport();
    await expect(page.locator("#buffalo .showcase-cta-pill")).toBeInViewport({ ratio: 1 });
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.locator(".menu-views button").last().click();
    await page.locator(".menu-filter-btn").nth(2).click();
    await page.reload();
    await expect(page.locator(".menu-views button").last()).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".showcase-item")).toHaveCount(6);
    expect(await page.evaluate(() => document.body.scrollWidth)).toBe(width);
    await page.locator("#slice-cheese a").click();
    await expect(page.locator(".sheet")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#slice-cheese a")).toBeFocused();
  });
}
