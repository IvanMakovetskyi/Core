import { test, expect } from "@playwright/test";
test.use({
  launchOptions: {
    args: [
      "--use-fake-device-for-media-stream",
      "--use-fake-ui-for-media-stream",
    ],
  },
});
test("local microphone recording reaches Quicknote", async ({ page: p }) => {
  await p.goto("/inbox?still");
  await p.getByText("Quick add").click();
  await p.getByText("Record voice").click();
  await expect(p.getByText("Stop recording")).toBeVisible();
  await p.waitForTimeout(750);
  await p.getByText("Stop recording").click();
  await expect(p.locator(".dk textarea")).toHaveValue(/^Voice note/);
  await p.locator(".dk textarea").press("Enter");
  await p.locator(".bar .mid button").nth(1).click();
  await p
    .getByRole("button", { name: /^Voice note/ })
    .first()
    .click();
  await expect(p.locator("audio")).toHaveAttribute("src", /^data:audio\//);
  await expect
    .poll(() =>
      p.locator("audio").evaluate((el) => (el as HTMLAudioElement).readyState),
    )
    .toBeGreaterThan(0);
});
