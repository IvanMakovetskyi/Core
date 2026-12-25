import { test, expect } from "@playwright/test";
import { backup, restore, findRecord } from "./workspace-helpers";
test("approved local command survives backup, restore, and Find", async ({
  page,
}) => {
  await page.goto("/jarvis?still");
  const input = page.getByPlaceholder("Enter a local command");
  const title = "Back up the photographs";
  await input.fill("task " + title);
  await input.press("Enter");
  await page.getByText("Approve", { exact: true }).click();
  const data = await backup(page);
  expect(data.tasks[0].title).toBe(title);
  data.tasks[0].title = "Restored photograph task";
  await restore(page, data);
  await page.reload();
  await findRecord(page, data.tasks[0].title);
  await expect(page.getByLabel("Task title")).toHaveValue(data.tasks[0].title);
});
