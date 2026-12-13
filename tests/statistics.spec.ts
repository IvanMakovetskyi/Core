import { test, expect } from "@playwright/test";
import { newTask } from "../src/services/model";
import { statistics } from "../src/features/tasking/statistics";
test("streaks use floating dates and localize instants without inventing dates", () => {
  const rows = [
    "2026-02-28",
    "2026-03-01T07:30:00Z",
    "2026-03-01",
    "undated",
    null,
  ].map((done) => ({ ...newTask("Read #books"), done }));
  const s = statistics(rows, "2026-03-01", "America/Los_Angeles");
  expect(s.best).toBe(2);
  expect(s.current).toBe(2);
  expect(s.count("2026-02-28")).toBe(2);
  expect(s.average).toBe(1.5);
  expect(s.undated).toBe(1);
  expect(s.tags).toEqual([["#books", 3]]);
});
test("category and calendar charts are usable on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/tasks");
  await page.getByRole("button", { name: "Statistics" }).click();
  await expect(page.getByText("Best streak")).toBeVisible();
  await page.getByLabel("Activity category").selectOption("Uncategorized");
  await expect(page.getByText("Completion calendar")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(391);
});

test("review controls hide older records without changing the backing snapshot", async () => {
  const { reviewView } = await import("../src/services/workspace");
  const { seed } = await import("../src/services/seed");
  const data = seed();
  data.tasks = ["2026-09-30", "2026-10-01", "undated"].map((done) => ({
    ...newTask("Review"),
    done,
  }));
  expect(reviewView(data).tasks.map((t) => t.done)).toEqual([
    "2026-10-01",
    "undated",
  ]);
  expect(data.tasks.length).toBe(3);
});
test("task timeline keeps midnight ranges separate from the title", async () => {
  const { placeTask } = await import("../src/services/model");
  const task = { ...newTask("23:20 - 00:20 Read"), scheduled: "2026-10-10" };
  placeTask(task, "America/Los_Angeles");
  expect(task.title).toBe("Read");
  expect(task.estimate).toBe(60);
  expect(task.endsAt).toBe("2026-10-11T07:20:00.000Z");
});
