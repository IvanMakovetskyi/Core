import { test, expect } from "@playwright/test";
import { routes } from "../src/components/routes";
for (const width of [1440, 390]) {
  test("responsive workspace at " + width, async ({ browser, baseURL }) => {
    test.setTimeout(75000);
    const page = await browser.newPage({
      baseURL,
      viewport: { width, height: width > 400 ? 960 : 844 },
      deviceScaleFactor: width > 400 ? 0.65 : 1,
    });
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error")
        errors.push(msg.location().url + " " + msg.text().slice(0, 250));
    });
    for (const route of routes) {
      await page.goto(route.path);
      await expect(page.locator("main h1")).toHaveText(route.name);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(400);
      expect
        .soft(
          await page.evaluate(() => document.documentElement.scrollWidth),
          route.path,
        )
        .toBeLessThanOrEqual(width + 1);
      await page.screenshot({
        path: "test-results/views/" + width + route.path + ".png",
        animations: "disabled",
      });
    }
    await page.close();
    expect(errors).toEqual([]);
  });
}
