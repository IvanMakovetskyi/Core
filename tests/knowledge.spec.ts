import { test, expect } from "@playwright/test";
import { findRecord } from "./workspace-helpers";
test("note body, title and attachment survive Find and link to the graph", async ({
  page,
}) => {
  await page.goto("/knowledge?still");
  const note = page.locator(".p7").last();
  const title = note.locator(".title");
  const name = "Violin practice routine";
  await title.fill(name);
  await title.press("Enter");
  await note.getByText("Write", { exact: true }).click();
  await note.getByLabel("Note body").fill("Review the bridge");
  await note.getByText("Read", { exact: true }).click();
  const file = note.getByLabel("Attach file");
  await file.setInputFiles({
    name: "practice.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("scales"),
  });
  const attachment = note
    .locator(".attachment a")
    .filter({ hasText: "practice.txt" });
  await expect(attachment).toBeVisible();
  await page.reload();
  await findRecord(page, name);
  await expect(title).toHaveValue(name);
  await expect(note).toContainText("Review the bridge");
  await expect(attachment).toHaveAttribute("href", /base64,c2NhbGVz/);
  await page.locator(".mp6").click();
  await expect(page).toHaveURL(/\/graph\?note=.+/);
  await expect(page.locator("main.KG")).toBeVisible();
});
