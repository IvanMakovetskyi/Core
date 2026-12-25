import { test, expect } from "@playwright/test";
import { cents } from "../src/features/finance/ledger";
test("parse exact signed cents", () => {
  expect(cents("-1,245.08")).toBe(-124508);
  expect(cents("0.001")).toBeNull();
});
test("CSV preview detects duplicates and updates expenses", async ({
  page: p,
}) => {
  await p.clock.install({ time: new Date("2030-04-10T12:00:00Z") });
  await p.goto("/finance?tab=3&still");
  await p.getByText("Import CSV", { exact: true }).click();
  await p.getByLabel("CSV file").setInputFiles({
    name: "expenses.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      "Amount,Description,Date\n-123.45,Art shop,2030-04-10\n-123.45,Art shop,2030-04-10",
    ),
  });
  await expect(p.getByText("Duplicate")).toBeVisible();
  await p.getByText("Import 1 transactions").click();
  await p.getByRole("dialog").getByLabel("Close").click();
  await expect(p.locator('input[value="Art shop"]').first()).toBeVisible();
  await p.reload();
  await expect(p.locator('input[value="Art shop"]')).toHaveCount(1);
});
