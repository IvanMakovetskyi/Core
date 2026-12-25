import { test, expect } from "@playwright/test";
import { backup, restore } from "./workspace-helpers";
test("older backup preferences cannot override Graphite or open alternate tools", async ({
  page,
}) => {
  const data = await backup(page);
  Object.assign(data.settings, {
    theme: "Ember",
    font: "Manrope",
    icons: "Phosphor",
  });
  await restore(page, data);
  await page.goto("/dashboard?tools=1&tab=archive");
  await expect(page.locator("main.OV .dial")).toBeVisible();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.locator(".app")).toHaveCSS("font-family", /Outfit/i);
  await expect(page.locator(".app")).toHaveCSS(
    "background-image",
    /rgb\(49, 49, 54\).*rgb\(19, 20, 22\)/,
  );
  await expect(page.locator(".bar .wr")).toHaveCSS(
    "background-color",
    "rgb(236, 230, 219)",
  );
  await expect(page.locator(".bar nav svg").first()).toHaveCSS(
    "stroke-width",
    "1.5px",
  );
  await expect(page.locator(".shell")).toHaveCount(0);
});
