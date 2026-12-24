import { test, expect } from "@playwright/test";

for (const [locale, width] of [["ar", 390], ["en", 320], ["en", 1366]] as const) {
  test(`cheese pull, reverse and reduced motion at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 320 ? 640 : 820 });
    await page.goto("/" + locale);
    const stage = page.locator(".pull-stage");
    await page.evaluate(() => document.fonts.ready);
    await stage.evaluate(el => el.parentElement!.scrollIntoView({ behavior: "instant" }));
    await expect(stage).toHaveAttribute("data-painted", "true", { timeout: 15000 });
    expect(await page.evaluate(() => document.body.scrollWidth)).toBe(width);
    const ids = ["cheese", "pepperoni", "margherita", "bbq"];
    for (const step of [0, .15, .24, .26, .49, .51, .74, .76, 1, .64, .4, .08]) {
      await stage.evaluate((el, t) => {
        const host = el.parentElement!;
        const offset = parseFloat(getComputedStyle(el).top);
        window.scrollTo({
          top: scrollY + host.getBoundingClientRect().top - offset +
            t * (host.offsetHeight - el.getBoundingClientRect().height),
          behavior: "instant",
        });
      }, step);
      const index = Math.min(3, Math.floor(step * 4));
      await expect(stage).toHaveAttribute("data-flavor", ids[index]);
      await expect(stage.locator(".pull-link")).toHaveAttribute("href", "/" + locale + "/menu/" + ids[index]);
      await expect.poll(() => stage.evaluate(el =>
        parseFloat(getComputedStyle(el).getPropertyValue("--lift"))
      )).toBeCloseTo(Math.min(1, (step * 4 - index) / .92), 1);
    }
    const picker = stage.locator(".pull-picker button");
    await expect(picker).toHaveCount(4);
    for (const [index, id] of ids.entries()) {
      await picker.nth(index).click();
      await expect(stage).toHaveAttribute("data-flavor", id);
      await expect(picker.nth(index)).toHaveAttribute("aria-pressed", "true");
      await expect(stage.locator(".pull-link")).toHaveAttribute("href", "/" + locale + "/menu/" + id);
      await expect(stage.locator(".pull-link")).toBeInViewport({ ratio: 1 });
      expect(await stage.evaluate(el => parseFloat(getComputedStyle(el).getPropertyValue("--lift")))).toBeCloseTo(.35, 1);
    }
    await page.emulateMedia({ reducedMotion: "reduce" });
    await picker.first().click();
    await expect(stage).toHaveAttribute("data-flavor", "cheese");
    await expect(stage).toHaveCSS("position", "relative");
    await expect(stage.locator(".pull-cue")).toBeHidden();
    await stage.locator(".pull-link").click();
    await expect(page).toHaveURL(new RegExp("/" + locale + "/menu/cheese$"));
  });
}
