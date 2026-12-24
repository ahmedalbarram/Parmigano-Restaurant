import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
const browser = await chromium.launch({
  channel: process.platform === "win32" ? "msedge" : undefined,
});
const dir = "docs/review-stage3";
await mkdir(dir, { recursive: true });
const baseURL = process.env.FORN_URL || "http://127.0.0.1:3210";
for (const width of [390, 1440, 320, 768, 1024]) {
  const page = await browser.newPage({
    baseURL,
    viewport: { width, height: width === 1440 ? 960 : 844 },
    isMobile: width < 760,
    hasTouch: width < 760,
  });
  page.setDefaultTimeout(10000);
  page.on("pageerror", (e) => console.log(e.message.slice(0, 120)));
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 180));
  });
  for (const locale of ["ar", "en"]) {
    const shot = async (id, fullPage = false) => {
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(350);
      await page.screenshot({
        path: dir + "/" + locale + "-" + width + "-" + id + ".png",
        fullPage,
      });
    };
    try {
      await page.goto("/" + locale + "/menu");
      await page.locator("#margherita a").click();
      await page.locator("input[value='32']").check();
      await page.locator("input[value=mozzarella]").check();
      await page.locator(".quantity button").last().click();
      await shot("customize");
      await page.locator(".add-food").click();
      await page.locator(".sheet").waitFor({ state: "hidden" });
      await page.locator("#cola a").click();
      await page.locator(".add-food").click();
      await page.locator(".sheet").waitFor({ state: "hidden" });
      await shot("menu");
      await page.locator(".cart-trigger").click();
      await shot("cart");
      await page.locator(".bag-foot a").click();
      await page.locator("input[value=delivery]").check();
      await shot("checkout", true);
      console.log(locale, width, await page.locator(".grand bdi").innerText());
      await page.locator(".bill button").click();
      await page.locator(".ticket").waitFor();
      await shot("receipt", true);
    } catch (e) {
      console.log(String(e).slice(0, 540));
      await shot("error");
      await browser.close();
      process.exit(1);
    }
  }
  await page.close();
}
await browser.close();
