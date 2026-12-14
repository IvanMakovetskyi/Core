import { test, expect } from "@playwright/test";
test("task lifecycle, matrix and reload", async ({ page: p }) => {
  await p.goto("/dashboard");
  await p.getByRole("button", { name: "New task" }).click();
  await p.getByPlaceholder("Task title").fill("Practice scales");
  await p.getByText("Create task").click();
  await p.getByText("Tasking", { exact: true }).click();
  const task = p.getByText("Practice scales", { exact: false }).first();
  await expect(task).toBeVisible();
  await p.setViewportSize({ width: 1440, height: 1800 });
  await task
    .locator("xpath=ancestor::div[@draggable][1]")
    .dragTo(p.locator('[data-group="Do now"]'));
  await expect(p.locator('[data-group="Do now"]')).toContainText(
    "Practice scales",
  );
  await p.getByLabel("Complete Practice scales").click();
  await expect(task).not.toBeVisible();
  await p.reload();
  await p.getByRole("button", { name: "List", exact: true }).click();
  await expect(p.getByLabel("Reopen Practice scales")).toHaveCount(0);
  await p.getByRole("button", { name: "Archive", exact: true }).click();
  await p.getByLabel("Reopen Practice scales").click();
  await expect(task).not.toBeVisible();
  await p.getByRole("button", { name: "List", exact: true }).click();
  await expect(p.getByLabel("Complete Practice scales")).toBeVisible();
});
test("capture to task, snooze, event and focus", async ({ page: p }) => {
  await p.goto("/");
  await p.getByLabel("Quick capture").fill("Catalog prints");
  await p.getByLabel("Quick capture").press("Enter");
  await p.locator('nav a[href="/inbox"]').click();
  await p
    .locator("section")
    .filter({ hasText: "Catalog prints" })
    .getByText("Task", { exact: true })
    .click();
  await p.getByText("Tasking", { exact: true }).click();
  await expect(p.getByText("Catalog prints")).toBeVisible();
  await p.locator('nav a[href="/reminders"]').click();
  await p.getByText("New reminder").click();
  await p.getByLabel("Title").fill("Tea break");
  await p.getByText("Save reminder").click();
  await p
    .locator(".line")
    .filter({ hasText: "Tea break" })
    .getByText("Snooze 10m")
    .click();
  await p.getByText("History", { exact: true }).click();
  await expect(p.getByText(/Snoozed 10 min/)).toBeVisible();
  await p.locator('nav a[href="/calendar"]').click();
  await p.getByText("New event").click();
  await p.getByLabel("Title").fill("Planning meeting");
  const initialDate = await p.getByLabel("Start", { exact: true }).inputValue();
  await p
    .getByLabel("Start", { exact: true })
    .fill(initialDate.slice(0, 10) + "T10:00");
  await p.getByText("Save event").click();
  await expect(p.getByText("Saved event")).toBeVisible();
  await p.getByText("Month", { exact: true }).click();
  await expect(p.getByText(/Planning meeting/)).toBeAttached();
  await p.getByText("Focus", { exact: true }).click();
  await p.getByText("Start focus").click();
  await p.getByText("Pause").click();
  await p.getByText("Resume").click();
  await p.getByText("Finish", { exact: true }).click();
  await expect(p.getByText(/Focus session/)).toBeVisible();
});
