import { expect, test } from "@playwright/test";
import { newTask, placeTask } from "../src/services/model";
import { seed } from "../src/services/seed";
import {
  forDate,
  label,
  schedule,
  layout,
} from "../src/features/calendar/planner";

test("a start time by itself uses the task estimate", () => {
  const task = {
    ...newTask("23:50 Read"),
    scheduled: "2026-12-13",
    estimate: 25,
  };
  placeTask(task, "UTC");
  expect(task.title).toBe("Read");
  expect(task.endsAt).toBe("2026-12-14T00:15:00.000Z");
});

test("overnight ranges share lanes with overlapping tasks, skip archived rows and avoid double booking", () => {
  const data = seed();
  const tz = "America/Los_Angeles";
  data.settings.tz = tz;
  data.reminders = [];
  data.tasks = [
    "23:30 - 00:45 Overnight",
    "23:45 - 23:55 Brief",
    "23:00 - 23:15 Closed",
  ].map((title) => {
    const t = { ...newTask(title), scheduled: "2026-12-12" };
    placeTask(t, tz);
    return t;
  });
  data.tasks[2].done = "2026-12-12";
  const t = data.tasks[0];
  data.events = [
    { ...t, task: t.id, block: true, start: t.startsAt!, end: t.endsAt! },
  ];
  const items = schedule(data);
  expect(items).toHaveLength(2);
  expect(
    schedule(data, true).filter((i) => i.kind === "task" && i.archived),
  ).toHaveLength(1);
  const slots = layout(forDate(items, "2026-12-12", tz), "2026-12-12", tz);
  expect(slots.map((s) => [s.top, s.end, s.group.count, s.lane])).toEqual([
    [1410, 1440, 2, 0],
    [1425, 1435, 2, 1],
  ]);
  const next = forDate(items, "2026-12-13", tz);
  expect(next).toHaveLength(1);
  expect(label(next[0], "2026-12-13", tz)).toBe("00:00–00:45");
});

test("timed tasks are visible on Overview and Calendar", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-22T14:20:00Z") });
  await page.goto("/dashboard?view=column&still");
  await page.getByLabel("Write", { exact: true }).click();
  const field = page.getByPlaceholder("Write anything");
  await field.fill("plan launch at 11:00 for 60m");
  await field.press("Enter");
  await expect(
    page.locator(".timecard").filter({ hasText: "Plan launch" }),
  ).toContainText("11:00");
  await expect(page.locator(".nowLine")).toBeVisible();
  await page.locator('nav a[href="/calendar"]').click();
  await expect(page.getByLabel("Plan launch 11:00").first()).toBeAttached();
});
