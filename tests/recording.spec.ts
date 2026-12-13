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
  await p.goto("/jarvis");
  await p.getByText("Record voice").click();
  await expect(p.getByText("Stop recording")).toBeVisible();
  await p.waitForTimeout(750);
  await p.getByText("Stop recording").click();
  await expect(p.getByText("Recording saved to Quicknote")).toBeVisible();
  await p.locator('nav a[href="/inbox"]').click();
  await expect(p.locator("audio")).toHaveAttribute("src", /^data:audio\//);
  await expect
    .poll(() =>
      p.locator("audio").evaluate((el) => (el as HTMLAudioElement).readyState),
    )
    .toBeGreaterThan(0);
});
