import { test, expect } from "@playwright/test";
test("stroke color, note, graph and backlink", async ({ page: p }) => {
  await p.goto("/knowledge");
  await p.getByText("Edit drawing").click();
  await p.getByLabel("Stroke", { exact: true }).selectOption("0");
  await p.getByLabel("Color #e0788b").click();
  await p.getByText("Save drawing").click();
  await expect(p.locator(".drawing path").first()).toHaveAttribute(
    "stroke",
    "#e0788b",
  );
  await p.getByText("New note").click();
  await p.getByLabel("Title", { exact: true }).fill("Dynamics");
  await p.getByText("Create note").click();
  await p.getByLabel("Markdown").fill("Study **gravity**");
  await p.getByLabel("Link to note").selectOption("n15");
  await p.getByText("Link note", { exact: true }).click();
  await expect(p.getByText("Connections · 1")).toBeVisible();
  await p.locator('nav a[href="/graph"]').click();
  await p.getByText("Local", { exact: true }).click();
  await expect(p.locator(".graph g[role=button]")).toHaveCount(2);
  await p
    .getByRole("button", { name: "Bolzano–Weierstrass theorem" })
    .first()
    .click();
  await p.getByText("Open note", { exact: true }).click();
  await expect(p.getByLabel("Note title")).toHaveValue(
    "Bolzano–Weierstrass theorem",
  );
  await expect(
    p.getByRole("button", { name: "Dynamics", exact: true }).last(),
  ).toBeVisible();
});
