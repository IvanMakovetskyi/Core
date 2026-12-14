import { expect, test } from "@playwright/test";
import { day } from "../src/lib/dates";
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

test("task ranges and the current minute appear on today's planners", async ({
  page,
}) => {
  const now = new Date("2026-12-14T18:15:00Z");
  await page.clock.setFixedTime(now);
  await page.goto("/tasks");
  await page.getByRole("button", { name: "New task" }).click();
  await page.getByPlaceholder("Task title").fill("10:00 - 11:00 Plan launch");
  await page
    .locator("input[name=scheduled]")
    .fill(
      day(now.toISOString(), Intl.DateTimeFormat().resolvedOptions().timeZone),
    );
  await page.getByText("Create task").click();
  await page.getByRole("button", { name: "Timeline", exact: true }).click();
  await expect(page.locator(".rail-now")).toHaveCount(1);
  await page.locator('nav a[href="/calendar"]').click();
  const task = page
    .locator(".active-day .task-slot")
    .filter({ hasText: "Plan launch" });
  await expect(task).toHaveCount(1);
  await expect(task.locator("span")).toHaveText("Plan launch");
  await expect(task.locator("time")).toHaveText("10:00–11:00");
  const marker = page.locator(".calendar-now");
  await expect(marker).toBeInViewport();
  const before = await marker.evaluate((e) => (e as HTMLElement).offsetTop);
  await page.clock.setFixedTime(new Date(+now + 3600000));
  await expect
    .poll(() => marker.evaluate((e) => (e as HTMLElement).offsetTop))
    .toBe(before + 52);
  await page.getByRole("button", { name: "Day", exact: true }).click();
  await expect(task).toHaveCount(1);
  expect(await task.evaluate((e) => (e as HTMLElement).offsetTop)).toBe(520);
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(marker).toHaveCount(0);
  await page.getByRole("button", { name: "Today", exact: true }).click();
  await page.getByRole("button", { name: "Month", exact: true }).click();
  await expect(
    page.locator(".month-grid .slot").filter({ hasText: "Plan launch" }),
  ).toHaveCount(1);
});
