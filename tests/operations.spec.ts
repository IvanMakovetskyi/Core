import { test, expect } from "@playwright/test";
import { available, quadrant, eligible } from "../src/features/operations";
import { seed } from "../src/services/seed";
import { newTask, newRing, entity } from "../src/services/model";
import { utc, local } from "../src/lib/dates";
test("overlap, deadlines, conditional reminders and time zones", () => {
  const data = seed(),
    today = "2026-03-08";
  data.settings.tz = "UTC";
  data.events = [9, 10].map((h) => ({
    ...entity("Meeting"),
    start: utc(today + "T" + String(h).padStart(2, "0") + ":00", "UTC"),
    end: utc(today + "T" + (h + 2) + ":00", "UTC"),
    task: "",
    block: false,
  }));
  expect(available(data, today)).toBe(660);
  const t = { ...newTask("Read"), important: true, deadline: "2026-03-10" };
  expect(quadrant(t, today)).toBe(0);
  expect(quadrant({ ...t, urgency: "Normal" }, today)).toBe(1);
  data.tasks = [t];
  const r = { ...newRing("Read", data.events[0].start), condition: t.id };
  expect(eligible(data, r)).toBe(true);
  data.tasks[0].done = data.events[0].end;
  expect(eligible(data, r)).toBe(false);
  expect(local(utc("2026-03-08T10:00", "America/Los_Angeles"), "UTC")).toBe(
    "2026-03-08T17:00",
  );
});
test("local automation and persisted attachments", async ({ page: p }) => {
  await p.goto("/jarvis");
  await p.getByText("Automations", { exact: true }).click();
  await p.getByRole("button", { name: "Automation", exact: true }).click();
  await p.getByLabel("Title", { exact: true }).fill("Check files");
  await p.getByRole("combobox", { name: "Action" }).selectOption("Create task");
  await p.getByLabel("Enable automation").check();
  await p.getByRole("button", { name: "Save", exact: true }).click();
  await p.locator('nav a[href="/inbox"]').click();
  await p.getByRole("button", { name: "Capture", exact: true }).click();
  await p.getByLabel("Attach files").setInputFiles({
    name: "reference.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("reference"),
  });
  await p.getByText("Save capture").click();
  await expect(p.getByText("Capture saved")).toBeVisible();
  await p.reload();
  await expect(p.getByRole("link", { name: "reference.txt" })).toHaveAttribute(
    "href",
    /base64/,
  );
  await p.locator('nav a[href="/tasks"]').click();
  await expect(p.getByText("Check files · reference.txt")).toBeVisible();
});
test("rejects invalid backup before replacing data", async ({ page: p }) => {
  await p.goto("/settings");
  await p.getByText("Backup & data").click();
  await p.getByLabel("Import or restore backup").setInputFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"version":2}'),
  });
  await expect(p.getByText(/Invalid or unsupported/)).toBeVisible();
  await p.locator('nav a[href="/knowledge"]').click();
  await expect(p.getByLabel("Note title")).toHaveValue(
    "Bolzano–Weierstrass theorem",
  );
});

test("moving a scheduled task also moves its linked block", async () => {
  const { saveTask } = await import("../src/features/operations");
  const d = seed(),
    task = d.tasks[0],
    block = d.events.find((e) => e.task === task.id)!;
  const from = local(block.start, d.settings.tz, "HH:mm");
  saveTask(d, { ...task, scheduled: "2031-02-02" });
  expect(
    local(d.events.find((e) => e.id === block.id)!.start, d.settings.tz),
  ).toBe("2031-02-02T" + from);
});
