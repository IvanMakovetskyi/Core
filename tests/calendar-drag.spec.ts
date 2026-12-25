import { test, expect } from "@playwright/test";
test.use({ timezoneId: "UTC" });
test("cancel a move and persist a resized task from Column to Circle", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-12-22T14:20Z") });
  await page.goto("/dashboard?view=column&still");
  await page.locator(".bar .wr").click();
  const field = page.getByPlaceholder("Write anything");
  await field.fill("Practice guitar at 15:00 for 30m");
  await field.press("Enter");
  const card = page.locator(".timecard").filter({ hasText: "Practice guitar" });
  await card.scrollIntoViewIfNeeded();
  const { x, y, height } = (await card.boundingBox())!;
  await page.mouse.move(x + 38, y + 12);
  await page.mouse.down();
  await page.mouse.move(x + 38, y + 54, { steps: 6 });
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(card).toContainText("15:00");
  await page.mouse.move(x + 38, y + height - 4);
  await page.mouse.down();
  await page.mouse.move(x + 38, y + height + 38, { steps: 6 });
  await page.mouse.up();
  await expect(card).toHaveCSS("height", "84px");
  await page.goto("/dashboard?still&view=circle");
  await expect(
    page.getByLabel("Practice guitar 15:00 to 16:00"),
  ).toBeAttached();
});
