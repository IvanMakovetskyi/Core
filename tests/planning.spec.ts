import { expect, test } from "@playwright/test";
test("calendar slot creates a visible block, edit and delete", async ({
  page: p,
}) => {
  p.on("dialog", (d) => d.accept());
  await p.goto("/calendar");
  await p.getByText("Day", { exact: true }).click();
  await p.locator(".hour").nth(11).click();
  await expect(p.getByLabel("Start", { exact: true })).toHaveValue(/T11:00/);
  await p.getByLabel("Title").fill("Review portfolio");
  await p.getByLabel("Time block").check();
  await p.getByText("Save event").click();
  const event = p.locator(".hours").getByText(/Review portfolio/);
  await event.click();
  await p.getByLabel("Title").fill("Portfolio revision");
  await p.getByText("Save event").click();
  await p
    .locator(".hours")
    .getByText(/Portfolio revision/)
    .click();
  await p.getByLabel("Delete event").click();
  await expect(
    p.locator(".hours").getByText(/Portfolio revision/),
  ).not.toBeAttached();
});
test("recall grading advances, links to current focus work", async ({
  page: p,
}) => {
  await p.goto("/");
  await p.getByText("Recall notes").click();
  await p.getByText("Reveal note").click();
  await p.getByText(/Good · 3d/).click();
  await expect(p.getByText(/4 due for recall/)).toBeVisible();
  await p.locator('nav a[href="/dashboard"]').click();
  await p.getByText("Start focus").click();
  await expect(p.getByText("Focus timer")).toBeVisible();
});
test("repeating reminder advances with acknowledgment", async ({ page: p }) => {
  await p.goto("/reminders");
  await p.getByRole("button", { name: "Recurring", exact: true }).click();
  const row = p.locator(".line").filter({ hasText: "Take vitamins" });
  const label = await row.locator("small").first().innerText();
  await row.getByLabel("Acknowledge").click();
  await expect(row.locator("small").first()).not.toHaveText(label);
  await p.getByText("History", { exact: true }).click();
  await expect(
    p.locator(".line").filter({ hasText: "Take vitamins" }).first(),
  ).toContainText("Acknowledged");
});
