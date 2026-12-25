import { test, expect } from "@playwright/test";
test("start and Find expose only the Graphite workspace", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("main.OV .dial")).toBeAttached();
  await expect(page.locator(".bar nav a")).toHaveCount(13);
  await expect(page.locator("a[href*='tools=']")).toHaveCount(0);
  await page.locator(".bar .fi").click();
  await page.getByLabel("Command search").fill("More tools");
  await expect(page.getByText("Nothing with those words")).toBeVisible();
});
