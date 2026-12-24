import { chromium } from "@playwright/test";
const dir = "docs/review-stage2";
const browser = await chromium.launch({
  channel: process.platform === "win32" ? "msedge" : undefined,
});
const viewport = { width: 1280, height: 800 };
const page = await browser.newPage({
  baseURL: "http://127.0.0.1:3210",
  viewport,
  recordVideo: { size: viewport, dir: "test-results/videos" },
});
const video = page.video();
const pause = (ms) => page.waitForTimeout(ms);
await page.goto("/ar#story");
await page.evaluate(() => document.fonts.ready);
await pause(850);
for (const index of [0, 1, 2, 3, 4]) {
  await page
    .locator("#story li")
    .nth(index)
    .evaluate((el) =>
      el.scrollIntoView({ behavior: "smooth", block: "center" }),
    );
  await pause(1030);
}
await page
  .locator("#branch")
  .evaluate((el) => el.scrollIntoView({ behavior: "smooth", block: "center" }));
await pause(2420);
await page.locator("footer a").first().click();
await page.locator("#margherita a").hover();
await pause(600);
await page.locator("#margherita a").click();
await page.locator("dialog").waitFor();
await pause(650);
await page.locator("input[value='32']").click();
await pause(650);
await page.locator("input[value='mozzarella']").click();
await pause(1250);
await page.keyboard.press("Escape");
await pause(700);
await page.close();
await video.saveAs(dir + "/stage-two.webm");
await browser.close();
