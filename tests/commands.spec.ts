import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
test("local commands, confirmation and restoring backup", async ({
  page: p,
}) => {
  p.on("dialog", (dialog) => dialog.accept());
  await p.goto("/jarvis");
  await p
    .getByPlaceholder("Enter a local command")
    .fill("task Back up the photographs");
  await p.getByRole("button", { name: "Run", exact: true }).click();
  await p.getByText("Approve", { exact: true }).click();
  await p.locator('nav a[href="/settings"]').click();
  await p.getByText("Backup & data").click();
  const download = p.waitForEvent("download");
  await p.getByText("Export backup").click();
  const buffer = await readFile(await (await download).path());
  expect(JSON.parse(buffer.toString()).tasks[0].title).toBe(
    "Back up the photographs",
  );
  await p.getByText("Reset demonstration data").click();
  await expect(p.getByText("Demo data reset")).toBeVisible();
  await p.getByLabel("Import or restore backup").setInputFiles({
    name: "restore.json",
    mimeType: "application/json",
    buffer,
  });
  await expect(p.getByText("Workspace restored")).toBeVisible();
  await p.reload();
  await expect(p.locator("main")).toBeVisible();
  await p.keyboard.press("Control+k");
  await p.getByLabel("Command search").fill("Back up the photographs");
  await p.getByLabel("Command search").press("Enter");
  await expect(p.getByPlaceholder("Task title")).toHaveValue(
    "Back up the photographs",
  );
});
