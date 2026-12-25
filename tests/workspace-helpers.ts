import { expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
export async function findRecord(page: Page, name: string) {
  await page.locator(".bar .fi").click();
  const field = page.getByLabel("Command search");
  await field.fill(name);
  await field.press("Enter");
  await expect(field).toBeHidden();
}
export async function backup(page: Page) {
  await page.goto("/settings?section=data&still");
  const download = page.waitForEvent("download");
  await page.getByText("Export", { exact: true }).click();
  return JSON.parse(await readFile(await (await download).path(), "utf8"));
}
export async function restore(page: Page, data: unknown) {
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByLabel("Import or restore backup").setInputFiles({
    name: "restore.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(data)),
  });
  await expect(page.getByText("Workspace restored")).toBeVisible();
}
