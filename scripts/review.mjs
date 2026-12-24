import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
const browser = await chromium.launch({
  channel: process.platform === "win32" ? "msedge" : undefined,
});
const base = "http://127.0.0.1:3210";
const dir = "docs/review-stage2";
await mkdir(dir, { recursive: true });
for (const [width, height] of [
  [390, 844],
  [1440, 900],
  [320, 710],
  [768, 1024],
  [1024, 800],
]) {
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: width < 760,
    hasTouch: width < 760,
  });
  page.on("pageerror", (e) => console.error(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") console.error(msg.text());
  });
  for (const locale of ["ar", "en"]) {
    await page.goto(base + "/" + locale);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1300);
    const name = dir + "/" + locale + "-" + width;
    await page.screenshot({ path: name + ".png" });
    await page.evaluate(() =>
      Promise.all(
        Array.from(document.images, (img) => {
          img.loading = "eager";
          return img.decode();
        }),
      ),
    );
    await page.screenshot({ path: name + "-full.png", fullPage: true });
    console.log(
      name,
      await page.evaluate(() => [
        document.documentElement.scrollWidth,
        ...Array.from(document.querySelectorAll("h1 span"), (el) => [
          el.offsetWidth,
          el.offsetHeight,
        ]),
      ]),
    );
    await page.goto(base + "/" + locale + "/menu");
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: name + "-menu.png", fullPage: true });
  }
  await page.close();
}
await browser.close();
