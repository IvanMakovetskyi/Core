import { test, expect, type Locator, type Page } from "@playwright/test";

test.use({ timezoneId: "America/Los_Angeles" });
async function drag(
  page: Page,
  locator: Locator,
  dx: number,
  dy: number,
  cancel = false,
) {
  const rect = await locator.boundingBox();
  if (!rect) throw new Error("Missing planner block");
  const x = rect.x + rect.width / 2,
    y = rect.y + rect.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y + dy, { steps: 5 });
  await expect(page.locator(".time-ghost,.rail-ghost").first()).toBeVisible();
  if (cancel) await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(page.locator('[role="dialog"]')).toHaveCount(0);
}

test("move, cancel, resize and persist task blocks across planner views", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-14T18:15:00Z"));
  await page.goto("/calendar");
  await page.getByRole("button", { name: "New task", exact: true }).click();
  await page.getByPlaceholder("Task title").fill("10:00 - 11:00 Planner check");
  await page.getByText("Create task").click();
  const task = page.locator(".task-slot").filter({ hasText: "Planner check" });
  await expect(task.locator("time")).toHaveText("10:00–11:00");
  await drag(page, task, 0, 52, true);
  await expect(task.locator("time")).toHaveText("10:00–11:00");
  await drag(page, task, 0, 52);
  await expect(task.locator("time")).toHaveText("11:00–12:00");
  await page.getByRole("button", { name: "Day", exact: true }).click();
  await drag(page, task.locator('[data-edge="end"]'), 0, 26);
  await expect(task.locator("time")).toHaveText("11:00–12:30");
  await drag(page, task.locator('[data-edge="start"]'), 0, -13);
  await expect(task.locator("time")).toHaveText("10:45–12:30");
  await page.reload();
  await expect(task.locator("time")).toHaveText("10:45–12:30");
  const width = await page
    .locator(".active-day .hours")
    .evaluate((e) => e.clientWidth);
  await drag(page, task, width, 0);
  await expect(
    page.locator('[data-day="2026-12-15"] .task-slot'),
  ).toContainText("Planner check");
  await page.goto("/tasks?tab=timeline");
  const rail = page.locator('.intervals button[title*="Planner check"]');
  await rail.scrollIntoViewIfNeeded();
  const w = await rail.evaluate((e) => e.parentElement!.clientWidth);
  await drag(page, rail, w / 24, 0);
  await expect(rail).toHaveAttribute("title", /11:45–13:30/);
  await drag(page, rail.locator('[data-edge="end"]'), w / 48, 0);
  await expect(rail).toHaveAttribute("title", /11:45–14:00/);
});
