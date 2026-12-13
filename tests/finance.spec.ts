import { test, expect } from "@playwright/test";
import { cents } from "../src/features/finance/ledger";
test("parse exact signed cents", () => {
  expect(cents("-1,245.08")).toBe(-124508);
  expect(cents("0.001")).toBeNull();
});
test("CSV preview detects duplicates and updates expenses", async ({
  page: p,
}) => {
  await p.goto("/finance");
  await p.getByLabel("Month", { exact: true }).fill("2030-04");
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
  await expect(p.getByText("$123.45", { exact: true }).first()).toBeVisible();
  await p.getByText("Transactions", { exact: true }).first().click();
  await expect(p.getByText("Art shop")).toBeVisible();
});
