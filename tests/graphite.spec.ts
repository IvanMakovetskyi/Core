import { test, expect, type Page } from "@playwright/test";
const routes = {
  dashboard: 1,
  inbox: 3,
  tasks: 4,
  reminders: 2,
  calendar: 3,
  knowledge: 2,
  graph: 2,
  drawing: 3,
  jarvis: 2,
  projects: 3,
  finance: 5,
  review: 3,
  settings: 1,
};
test.use({ timezoneId: "UTC" });
test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-22T14:20:00Z") });
});
for (const [width, height, reduced] of [
  [1440, 900, false],
  [1100, 720, false],
  [1920, 1080, false],
  [1440, 900, true],
] as const) {
  test(
    "Graphite desktop " + width + (reduced ? " reduced" : ""),
    async ({ page }) => {
      test.setTimeout(120000);
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(page.url() + " " + e.message));
      await page.setViewportSize({ width, height });
      await page.emulateMedia({
        reducedMotion: reduced ? "reduce" : "no-preference",
      });
      for (const [path, count] of Object.entries(routes)) {
        await page.goto("/" + path);
        await expect(page.locator(".app .bar .wr")).toBeEnabled();
        await expect(page.locator(".bar nav a")).toHaveCount(13);
        if (reduced) await expect(page.locator(".app")).toHaveClass(/still/);
        for (let i = 0; i < count; i++) {
          if (count > 1) {
            const tab = page.locator(".bar .mid button").nth(i);
            if (i) await tab.click();
            await expect(tab).toHaveAttribute("aria-pressed", "true");
          }
          await expect(page.locator(".pg")).not.toBeEmpty();
          await page.evaluate(() => document.fonts.ready);
          const bounds = await page
            .locator(".bar button,.bar a")
            .evaluateAll((els) =>
              els
                .filter((el) => {
                  const r = el.getBoundingClientRect();
                  return r.left < -1 || r.right > innerWidth + 1;
                })
                .map((el) => el.textContent),
            );
          expect.soft(bounds, path + "/" + i).toEqual([]);
          if (width === 1440 && !reduced) {
            await page.waitForTimeout(570);
            await page.screenshot({
              path: "test-results/graphite/" + path + "-" + (i + 1) + ".png",
            });
          }
        }
      }
      expect(errors).toEqual([]);
    },
  );
}
test("Graphite stays local across history and viewport changes", async ({
  page,
}) => {
  await page.goto("/dashboard");
  await expect(page.locator("main.OV .dial")).toBeVisible();
  const requests: string[] = [];
  page.on("request", (r) => {
    if (
      r.isNavigationRequest() ||
      r.headers().rsc ||
      new URL(r.url()).searchParams.has("_rsc") ||
      r.resourceType() === "script"
    )
      requests.push(r.url());
  });
  const ids = [
    "OV",
    "QN",
    "TK",
    "RG",
    "CA",
    "ZK",
    "KG",
    "DR",
    "AG",
    "PR",
    "MO",
    "RV",
    "SE",
  ];
  for (const [i, path] of Object.keys(routes).entries()) {
    if (i === 0) continue;
    await page.locator('.bar nav a[href="/' + path + '"]').click();
    await expect(page.locator("main." + ids[i])).not.toBeEmpty();
    await expect(page.locator(".bar nav [aria-current=page]")).toHaveAttribute(
      "href",
      "/" + path,
    );
  }
  expect(requests).toEqual([]);
  await page.goBack();
  await expect(page.locator("main.RV")).not.toBeEmpty();
  await page.goForward();
  await expect(page.locator("main.SE")).not.toBeEmpty();
  await page.locator('.bar nav a[href="/tasks"]').click();
  await expect(page.locator("main.TK")).not.toBeEmpty();
  await page.setViewportSize({ width: 840, height: 900 });
  await expect(page.locator("main.TK")).not.toBeEmpty();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator("main.TK")).not.toBeEmpty();
  await page.locator('.bar nav a[href="/settings"]').click({ button: "right" });
  await expect(page.getByText("More tools", { exact: true })).toHaveCount(0);
  await page.locator('.bar nav a[href="/settings"]').click();
  await expect(page.locator("main.SE")).not.toBeEmpty();
  await page.goBack();
  await expect(page.locator("main.TK")).not.toBeEmpty();
  await page.reload();
  await expect(page.locator("main.TK")).not.toBeEmpty();
});
test("waiting grains animate, resize and stop in reduced motion", async ({
  page,
}) => {
  await page.goto("/reminders?state=loading");
  const field = page.locator("main .cov0.loading canvas");
  await expect(field).toBeVisible();
  const pixels = () =>
    field.evaluate((canvas: HTMLCanvasElement) => {
      const { width, height } = canvas;
      const data = canvas
        .getContext("2d")!
        .getImageData(0, 0, width, height).data;
      let total = 0;
      for (let i = 3; i < data.length; i += 4) total += data[i];
      return total;
    });
  await expect.poll(pixels).toBeGreaterThan(0);
  const light = await pixels();
  await expect.poll(pixels).not.toBe(light);
  await page.setViewportSize({ width: 1160, height: 740 });
  await expect
    .poll(() =>
      field.evaluate(
        (canvas: HTMLCanvasElement) =>
          canvas.width ===
          Math.floor(canvas.clientWidth * Math.min(2, devicePixelRatio)),
      ),
    )
    .toBe(true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".app")).toHaveClass(/still/);
  const still = await pixels();
  expect(still).toBeGreaterThan(0);
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  expect(await pixels()).toBe(still);
});
test("loading, error and empty keep page navigation", async ({ page }) => {
  test.setTimeout(95000);
  for (const path of Object.keys(routes)) {
    for (const state of ["loading", "error", "empty"]) {
      if (state === "empty" && path === "settings") continue;
      await page.goto("/" + path + "?state=" + state + "&still");
      await expect(page.locator(".cov0." + state)).toBeVisible();
      await expect(page.locator(".bar .fi")).toBeEnabled();
    }
  }
});
async function write(page: Page, text: string) {
  await page
    .getByRole("button", { name: "Write", exact: true })
    .first()
    .click();
  const field = page.getByPlaceholder("Write anything");
  await field.fill(text);
  await field.press("Enter");
  await expect(field).toBeHidden();
}
test("Overview schedules, permits overlaps, undoes one change and persists", async ({
  page,
}) => {
  await page.goto("/dashboard?still");
  await write(page, "gym at 21:15 for 20m");
  const gym = page.getByLabel("Gym 21:15 to 21:35");
  await expect(gym).toBeAttached();
  await write(page, "read at 21:25 for 20m");
  const read = page.getByLabel("Read 21:25 to 21:45");
  await expect(read).toBeAttached();
  await gym.press("ArrowDown");
  await expect(page.getByLabel("Gym 21:20 to 21:40")).toBeAttached();
  await expect(read).toBeAttached();
  await page.locator(".a-un button").click();
  await expect(gym).toBeAttached();
  await page.reload();
  await expect(gym).toBeAttached();
  await expect(read).toBeAttached();
});
test("Hold to finish and Undo restore the count", async ({ page }) => {
  await page.goto("/tasks");
  const row = page.locator("button.tr").first();
  await expect(page.getByText("5 left today")).toBeVisible();
  await row.hover();
  await page.mouse.down();
  await expect(page.getByText("4 left today")).toBeVisible();
  await page.mouse.up();
  await page.locator(".a-un button").click();
  await expect(page.getByText("5 left today")).toBeVisible();
});
test("Quicknote drag to Notes and Undo", async ({ page }) => {
  await page.goto("/inbox?still");
  const card = page.locator(".un .c3").first(),
    to = page.locator('[data-drop="Note"]');
  const title = "Sketch the onboarding sequence";
  await card.dragTo(to);
  await expect(to).toContainText(title);
  await page.locator(".a-un button").click();
  await expect(card).toContainText(title);
});
test("Knowledge graph direct link, open, Escape and switch", async ({
  page,
}) => {
  await page.goto("/graph?tab=2");
  await expect(page.locator(".pr6")).toBeVisible();
  await page.locator(".bar .mid button").first().click();
  await page.locator(".gl0").first().click();
  await expect(page.locator(".rd6 h1")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".rd6 h1")).toBeHidden();
});
test("Overview row geometry, rail changes, sheet and Clear", async ({
  page,
}) => {
  await page.goto("/dashboard");
  const rows = page.locator(".o-n .tr");
  await expect(rows.first()).toBeVisible();
  const heights = () =>
    rows.evaluateAll((els) =>
      els.map((el) => Math.round(el.getBoundingClientRect().height)),
    );
  const before = await heights();
  expect(before.every((h) => Math.abs(h - 56) < 0.5)).toBe(true);
  for (const row of await rows.all()) {
    await row.hover();
    expect(await heights()).toEqual(before);
  }
  const keys = page.locator(".ky");
  for (const i of [0, 1, 0]) {
    await keys.nth(i).click();
    await expect(keys.nth(i)).toHaveAttribute("aria-pressed", "true");
  }
  await page.keyboard.press("Escape");
  await expect(keys.first()).toBeFocused();
  await page.locator(".dy9 button").first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".dy9 button").first()).toBeFocused();
  await page.getByLabel("Clear", { exact: true }).click();
  await expect(page.locator(".app")).toHaveClass(/clear/);
  await page.keyboard.press("Escape");
  await expect(page.locator(".app")).not.toHaveClass(/clear/);
});
test("Rings creates a reminder and Undo removes the point", async ({
  page,
}) => {
  await page.goto("/reminders?still");
  await page.locator(".rg7 .f7").click({ position: { x: 720, y: 100 } });
  const input = page.getByLabel("Remind me to");
  await input.fill("Water");
  await input.press("Enter");
  const point = page.locator(".pt7").filter({ hasText: "Water" });
  await expect(point).toBeVisible();
  await page.locator(".a-un button").click();
  await expect(point).toHaveCount(0);
});
test("Drawing keeps and undoes a stroke", async ({ page }) => {
  await page.goto("/drawing?still");
  const board = page.getByLabel("Drawing board"),
    paths = board.locator("[data-i]");
  await expect(board).toBeVisible();
  const count = await paths.count();
  await board.hover({ position: { x: 215, y: 188 } });
  await page.mouse.down();
  await page.mouse.move(460, 467, { steps: 10 });
  await page.mouse.up();
  await expect(paths).toHaveCount(count + 1);
  await page.getByRole("button", { name: "Undo", exact: true }).first().click();
  await expect(paths).toHaveCount(count);
});
test("Agent waits for approval before scheduling and offers Undo", async ({
  page,
}) => {
  await page.goto("/jarvis?still");
  await page.getByText("Plan the afternoon", { exact: true }).click();
  await expect(page.locator(".a-un button")).toHaveCount(0);
  await page.getByRole("button", { name: /Schedule at/ }).click();
  await expect(page.locator(".a-un")).toContainText(/ at \d\d:/);
  await page.locator(".a-un button").click();
  await expect(page.locator(".a-un")).toContainText("Undone");
});
test("Projects keyboard, Review questions and Sunday steps", async ({
  page,
}) => {
  await page.goto("/projects?still");
  await page.locator(".hit7").first().click();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".j7.op")).toContainText("Real Analysis");
  await page.keyboard.press("Escape");
  await expect(page.locator(".j7.op")).toHaveCount(0);
  await page.goto("/review?still");
  await page.getByText("Ask it", { exact: true }).click();
  await expect(page.locator(".up6 .in6")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".up6")).toHaveCount(0);
  await page.locator(".bar .mid button").nth(1).click();
  for (let i = 0; i < 4; i++)
    await page.getByText("Go on", { exact: true }).click();
  await expect(page.getByText("Begin the week")).toBeVisible();
});
test("Money respects cents and restores the balance", async ({ page }) => {
  await page.goto("/finance?still");
  const input = page.getByLabel("Add a payment"),
    balance = page.locator(".l7 h1");
  await expect(balance).toHaveText("$723.00");
  await input.fill("12.50 lunch");
  await input.press("Enter");
  await expect(balance).toHaveText("$710.50");
  await page.locator(".a-un button").click();
  await expect(balance).toHaveText("$723.00");
});
test("Settings motion words update controls and survive reload", async ({
  page,
}) => {
  await page.goto("/settings");
  await page.getByText("Words", { exact: true }).click();
  await page.locator(".tx7").getByText("full", { exact: true }).click();
  await page.getByRole("menuitem", { name: "Off" }).click();
  await expect(page.locator(".app")).toHaveClass(/still/);
  await page.reload();
  await expect(page.locator(".app")).toHaveClass(/still/);
  await expect(page.getByText("Off", { exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});
test("Overview column drag leaves the neighbouring task at its original time", async ({
  page,
}) => {
  await page.goto("/dashboard?still&view=column");
  await write(page, "read at 17:00 for 45m");
  await write(page, "call Sam at 18:00 for 20m");
  const a = page.locator(".timecard").filter({ hasText: "Read" }),
    b = page.locator(".timecard").filter({ hasText: "Call Sam" });
  await expect(a).toContainText("17:00");
  await a.scrollIntoViewIfNeeded();
  const r = (await a.boundingBox())!;
  await page.mouse.move(r.x + 40, r.y + 16);
  await page.mouse.down();
  await page.mouse.move(r.x + 40, r.y + 16 + 70, { steps: 8 });
  await page.mouse.up();
  await expect(a).toContainText("17:50");
  await expect(b).toContainText("18:00");
  await page.locator(".a-un button").click();
  await expect(a).toContainText("17:00");
});
test("Board stage drag and Shift-arrow move the same task", async ({
  page,
}) => {
  await page.goto("/tasks?tab=4&still");
  const stage = (i: number) => page.locator('[data-drop="' + i + '"]');
  const task = stage(0).locator(".k2").first();
  const id = await task.getAttribute("data-record");
  await task.dragTo(stage(2));
  const moved = stage(2).locator('[data-record="' + id + '"]');
  await expect(moved).toBeVisible();
  await moved.press("Shift+ArrowLeft");
  await expect(stage(1).locator('[data-record="' + id + '"]')).toBeVisible();
});
test("Calendar time finder books a block and Undo removes it", async ({
  page,
}) => {
  await page.goto("/calendar?still");
  await page.getByText("Find a time", { exact: true }).click();
  const panel = page.locator(".q6");
  await panel.locator("input.a-w").fill("Saxophone lesson");
  await panel.locator(".gb").last().click();
  await expect(page.getByLabel(/^Saxophone lesson/).first()).toBeAttached();
  await page.locator(".a-un button").click();
  await expect(page.getByLabel(/^Saxophone lesson/)).toHaveCount(0);
});
