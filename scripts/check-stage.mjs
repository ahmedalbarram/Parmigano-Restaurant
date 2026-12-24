import { chromium } from "@playwright/test";
const browser = await chromium.launch({
  channel: process.platform === "win32" ? "msedge" : undefined,
});
const dir = "docs/review-stage2/";
for (const width of [390, 1440, 320, 768]) {
  const page = await browser.newPage({
    baseURL: "http://127.0.0.1:3210",
    viewport: { width, height: width === 1440 ? 900 : 844 },
    hasTouch: width < 760,
  });
  page.setDefaultTimeout(6500);
  page.on("pageerror", (error) => console.log(error.message));
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 190));
  });
  async function shot(id) {
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(480);
    await page.screenshot({ path: dir + width + "-" + id + ".png" });
  }
  try {
    await page.goto("/ar/menu");
    await shot("menu");
    await page.locator("#margherita a").click();
    await page.locator("dialog[open]").waitFor();
    await shot("detail");
    await page.locator("input[value='32']").check();
    await page.locator("input[value='mozzarella']").check();
    await shot("choice");
    console.log(width, page.url(), await page.locator("output").textContent());
    await page.keyboard.press("Escape");
    await page.waitForTimeout(730);
    console.log(
      "close",
      page.url(),
      await page.evaluate(() => document.activeElement.outerHTML.slice(0, 80)),
    );
    await page.goto("/ar#story");
    await page.waitForTimeout(800);
    await shot("story");
    await page
      .locator("#story li")
      .nth(2)
      .evaluate((el) => el.scrollIntoView({ block: "center" }));
    await shot("middle");
    await page
      .locator("#branch")
      .evaluate((el) => el.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(1700);
    await shot("branch");
  } catch (e) {
    console.log(String(e).slice(0, 500));
    await shot("error");
  }
  await page.close();
}
await browser.close();
