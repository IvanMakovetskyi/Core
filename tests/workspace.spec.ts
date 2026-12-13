import { test, expect } from "@playwright/test";
test("loads the local workspace", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Mission Control" }),
  ).toBeVisible();
});
