import { chromium } from "@playwright/test";
const browser = await chromium.launch({
  channel: process.platform === "win32" ? "msedge" : undefined,
});
const viewport = { width: 1440, height: 900 };
const page = await browser.newPage({
  viewport,
  recordVideo: { dir: "test-results/video", size: viewport },
});
const video = page.video();
await page.goto("http://127.0.0.1:3210/ar");
await page.waitForTimeout(1600);
await page.locator(".cta").hover();
await page.waitForTimeout(450);
await page.mouse.wheel(0, 640);
await page.waitForTimeout(450);
await page.locator(".dish").first().hover();
await page.waitForTimeout(750);
await page.locator(".dish").first().click();
await page.waitForTimeout(1100);
await page.locator("dialog .switch").click();
await page.waitForTimeout(1100);
await page.close();
await video.saveAs("docs/review-stage2/forn-demo.webm");
await browser.close();
