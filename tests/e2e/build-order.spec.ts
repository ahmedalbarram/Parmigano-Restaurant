import { test, expect } from "@playwright/test";

test("preview, edit in cart, check out and verify the kitchen drawing", async ({ page }) => {
  test.setTimeout(75000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en/build");
  await page.getByRole("button", { name: "Fire Diavola" }).click();
  await page.locator("#pizza-name-input").fill("Ahmed's Fire");
  await page.locator(".pie-preview").click();
  const ready = page.locator(".pie-ready[open]");
  await expect(ready).toBeVisible({ timeout: 10000 });
  await ready.locator(".pie-count button").last().click();
  await ready.locator(".pie-add").click();
  await expect(page.locator(".cart-line")).toContainText("580");
  await page.locator(".edit-line").click();
  await page.waitForURL(/edit=/);
  await page.getByRole("button", { name: /Fresh mushrooms/ }).click();
  await page.locator(".pie-now").click();
  await expect(page.locator(".grand")).toContainText("620");
  await expect(page.locator(".cart-line")).toHaveCount(1);
  await page.locator(".bill button[type=submit]").click();
  await expect(page.locator(".ticket")).toContainText("Ahmed's Fire");
  await page.reload();
  await expect(page.locator(".ticket .recipe-art .placed-topping")).toHaveCount(27);
  await page.goto("/ar/staff");
  await expect(page.locator(".staff-lines")).toContainText("مشروم");
  await expect(page.locator(".staff-lines .recipe-art .placed-topping")).toHaveCount(27);
});

test("save a hand-placed topping and order it from a shared URL", async ({ page, context }) => {
  test.setTimeout(60000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/ar/build?size=38&top=");
  await page.locator("#pizza-name-input").fill("فُرن العيلة");
  await page.locator(".topping-chip").first().dragTo(page.locator(".pizza-drop-zone"), {
    targetPosition: { x: 120, y: 130 },
  });
  const piece = page.locator(".pizza-assembly .placed-topping");
  await expect(piece).toHaveCount(1);
  const position = await piece.evaluate(el => (el as HTMLElement).style.left);
  await page.locator(".pie-ticket .pie-links button").first().click();
  await page.reload();
  await page.locator(".saved-recipe-actions button").first().click();
  await expect(piece).toHaveCount(1);
  await page.evaluate(() => {
    let copied = "";
    Object.defineProperty(navigator, "clipboard", { value: {
      writeText: async (text: string) => { copied = text; },
      readText: async () => copied,
    } });
  });
  await page.locator(".pie-ticket .pie-links button").nth(1).click();
  const url = await page.evaluate(() => navigator.clipboard.readText());
  expect(url).toContain("map=");
  const recipient = await context.newPage();
  await recipient.goto(url);
  await recipient.locator(".pie-add").click();
  const cartPiece = recipient.locator(".cart-line .placed-topping");
  await expect(cartPiece).toHaveCount(1);
  expect(await cartPiece.evaluate(el => parseFloat((el as HTMLElement).style.left))).toBeCloseTo(parseFloat(position), 1);
  await expect(recipient.locator(".cart-line")).toContainText("265");
});
