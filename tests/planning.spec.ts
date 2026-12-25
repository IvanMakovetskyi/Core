import { test, expect } from "@playwright/test";
import { findRecord } from "./workspace-helpers";
test.use({ timezoneId: "UTC" });
test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-22T14:20Z") });
});
test("Calendar opens the event sheet and persists rename and delete", async ({
  page,
}) => {
  await page.goto("/calendar?still");
  const dialog = page.getByRole("dialog");
  await page.locator(".e0.event").first().press("Enter");
  const title = dialog.getByLabel("Title", { exact: true });
  await title.fill("Botanical garden");
  await title.press("Enter");
  await dialog.getByLabel("Close").click();
  await page.reload();
  const event = page.locator(".e0.event[aria-label^='Botanical garden']");
  await event.first().press("Enter");
  page.once("dialog", (d) => d.accept());
  await dialog.getByText("Delete", { exact: true }).click();
  await expect(event).toHaveCount(0);
});
test("a retired named tab opens the current notes view", async ({ page }) => {
  await page.goto("/knowledge?tab=Recall&still");
  await expect(page.locator("main.ZK .p7").last()).toBeVisible();
  await expect(page).toHaveURL(
    (url) =>
      url.pathname === "/knowledge" &&
      url.searchParams.has("still") &&
      !url.searchParams.has("tab"),
  );
  await expect(page.locator("a[href*='Recall']")).toHaveCount(0);
});
test("acknowledging a daily reminder advances the date in Rings", async ({
  page,
}) => {
  await page.goto("/reminders?still");
  await expect(page.locator("main.RG .pt7").first()).toBeAttached();
  const name = "Return library books";
  await findRecord(page, name);
  const dialog = page.getByRole("dialog");
  const when = dialog.getByLabel("When");
  await expect(when).toHaveValue("2026-12-22T16:30");
  await dialog.getByText("How often").click();
  await page.getByRole("menuitem", { name: "Daily", exact: true }).click();
  await dialog.getByText("Done", { exact: true }).click();
  await page.reload();
  await findRecord(page, name);
  await expect(when).toHaveValue("2026-12-23T16:30");
});
