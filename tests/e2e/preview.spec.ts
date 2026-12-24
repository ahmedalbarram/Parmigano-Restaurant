import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const locale of ["ar", "en"]) {
  for (const width of [320, 390, 768, 1024, 1440]) {
    test(`${locale} at ${width}px has working links and intact layout`, async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
      });
      await page.setViewportSize({ width, height: 844 });
      await page.goto("/" + locale);
      await expect(page.locator("html")).toHaveAttribute(
        "dir",
        locale === "ar" ? "rtl" : "ltr",
      );
      await page.evaluate(() => document.fonts.ready);
      const cta = page.locator(".cta");
      await expect(cta).toBeInViewport({ ratio: 1 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
      await page.evaluate(() =>
        Promise.all(
          Array.from(document.images, (img) => {
            img.loading = "eager";
            return img.decode();
          }),
        ),
      );
      await page.locator(".find").click();
      await expect(page.locator("#branch h2")).toBeInViewport();
      await page.locator(".dish").nth(1).click();
      await expect(page).toHaveURL(
        new RegExp("/" + locale + "/menu/pepperoni$"),
      );
      await expect(page.locator("dialog")).toBeVisible();
      await expect(page.locator("dialog")).toContainText("255");
      await page.keyboard.press("Escape");
      await expect(page.locator(".dish").nth(1)).toBeFocused();
      await page.locator(".full").first().click();
      await page.locator(".menu-filters button").last().click();
      await expect(page.locator("#cake")).toBeVisible();
      await expect(page.locator(".product-list li")).toHaveCount(6);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
      await page.locator("header .locale").click();
      await expect(page).toHaveURL(
        new RegExp(
          (locale === "ar" ? "/en" : "/ar") + "/menu\\?group=desserts$",
        ),
      );
      await expect(page.locator(".product-list li")).toHaveCount(6);
      expect(errors).toEqual([]);
    });
  }
  for (const path of ["", "/menu"])
    test("axe " + locale + path, async ({ page }) => {
      for (const width of [390, 1440]) {
        await page.setViewportSize({ width, height: 844 });
        await page.goto("/" + locale + path);
        await page.evaluate(() => document.fonts.ready);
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
    });
}

test("mobile keyboard, motion preference and anchor navigation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page).toHaveURL(/\/ar$/);
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  const toggle = page.locator("#nav-trigger");
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#nav-links")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.locator("#nav-links a").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await toggle.click();
  await page.locator("a[href='/ar#story']").click();
  await expect(page.locator("#story h2")).toBeInViewport();
  await expect(page.locator("#nav-links")).toBeHidden();
});

test("touch, fast scroll and interrupted navigation", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 3,
  });
  await page.goto("/ar");
  await expect(page.locator(".cta")).toBeInViewport();
  expect(
    await page
      .locator(".base")
      .evaluate((el: HTMLImageElement) => el.currentSrc),
  ).toMatch(/960.webp/);
  await page.locator(".cta").tap();
  await expect(page.locator(".product-list li")).toHaveCount(46);
  await page.goBack();
  await page.evaluate(() => {
    window.scrollTo(0, 3000);
    window.scrollTo(0, 0);
  });
  await page.locator("#nav-trigger").tap();
  await page.locator("#nav-links a").last().tap();
  await expect(page.locator("#branch h2")).toBeInViewport();
  await page.close();
});

test("desktop slice settles, hover lifts and keyboard focus is visible", async ({
  page,
}) => {
  await page.goto("/ar");
  await expect(page.locator(".slice")).toHaveCSS("animation-name", "separate");
  await page.waitForTimeout(1300);
  expect(
    await page
      .locator(".slice")
      .evaluate((el) => getComputedStyle(el).translate),
  ).toContain("3.1%");
  await page.locator(".dish").first().hover();
  await expect(page.locator(".dish img").first()).not.toHaveCSS(
    "transform",
    "none",
  );
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus-visible")).toHaveCount(1);
});
