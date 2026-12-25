import { test, expect } from "@playwright/test";
import { findRecord } from "./workspace-helpers";
test.beforeEach(async ({ page }) => {
  await page.goto("/dashboard?still");
  await page.locator(".bar .wr").click();
  const field = page.getByPlaceholder("Write anything");
  await field.fill("practice scales at 19:15 for 30m");
  await field.press("Enter");
  await expect(field).toBeHidden();
  await findRecord(page, "Practice scales");
});
test("task edits and completion persist and can be reopened", async ({
  page,
}) => {
  const dialog = page.getByRole("dialog");
  const details = dialog.getByLabel("Task details");
  await details.fill("Start slowly");
  await details.blur();
  await dialog.getByText("Done", { exact: true }).click();
  await page.reload();
  await findRecord(page, "Practice scales");
  await expect(details).toHaveValue("Start slowly");
  await dialog.getByText("Reopen", { exact: true }).click();
  await findRecord(page, "Practice scales");
  await expect(dialog.getByText("Done", { exact: true })).toBeVisible();
});
test("task focus timer pauses and resumes across pages", async ({ page }) => {
  await page.getByRole("dialog").getByText("Focus", { exact: true }).click();
  const timer = page.locator(".focusbar");
  await expect(timer).toContainText("Practice scales");
  await timer.getByText("Pause").click();
  await page.locator(".bar nav a[href='/tasks']").click();
  await timer.getByText("Resume").click();
  await expect(timer).toContainText("Pause");
  await timer.getByText("Stop").click();
  await expect(timer).toBeHidden();
});
