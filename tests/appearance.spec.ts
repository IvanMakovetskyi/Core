import { test, expect } from "@playwright/test";
test("switch icon libraries and fonts and create from quick actions", async ({
  page,
}) => {
  await page.goto("/settings");
  await expect(page.locator(".logo img")).toBeVisible();
  await page
    .getByRole("button", { name: "Space Grotesk", exact: false })
    .click();
  await page.getByRole("button", { name: /Lucide/ }).click();
  await expect(page.locator("nav svg.lucide").first()).toBeVisible();
  await expect(page.locator("aside .local")).toHaveText("Local workspace");
  await page.reload();
  await expect(page.locator(".shell")).toHaveAttribute(
    "data-font",
    "Space Grotesk",
  );
  await expect(page.locator(".shell")).toHaveAttribute("data-icons", "Lucide");
  await page.getByRole("button", { name: /Phosphor/ }).click();
  await expect(page.locator("nav svg.lucide")).toHaveCount(0);
  await page.getByRole("button", { name: "Quick actions" }).click();
  await page.getByRole("button", { name: "Set reminder" }).click();
  await expect(
    page.getByRole("dialog").getByText("New reminder"),
  ).toBeVisible();
});
