import Papa from "papaparse";
import { useState } from "react";
import { Card, Delete, Field } from "@/components/ui";
import { entity, put, remove } from "@/services/model";
import { money } from "@/lib/dates";
import { change, useData, notify } from "@/services/workspace";
import { preview, categorize } from "./ledger";
export function Importer() {
  const d = useData(),
    [csv, C] = useState<string[][]>([]),
    [map, M] = useState([0, 1, 2, -1]);
  const rows = preview(csv.slice(1), map, d),
    ready = rows.flatMap((r) => (r.tx && r.issue === "Ready" ? [r.tx] : []));
  return (
    <div className="cols">
      <Card className="stack" title="Import CSV">
        <p>
          Use a header row, YYYY-MM-DD dates and signed USD amounts. Negative
          amounts are expenses.
        </p>
        <input
          type="file"
          aria-label="CSV file"
          accept=".csv,text/csv"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            Papa.parse<string[]>(file, {
              skipEmptyLines: "greedy",
              complete: (result) => {
                const header = result.data[0];
                if (!header || header.length < 3 || result.errors.length) {
                  C([]);
                  return notify("Check CSV delimiters, quotes and headers");
                }
                M(
                  [
                    /date/i,
                    /desc|title|name|merchant/i,
                    /amount|value/i,
                    /category/i,
                  ].map((r, i) => {
                    const index = header.findIndex((s) => r.test(s));
                    return index < 0 && i < 3 ? i : index;
                  }),
                );
                C(result.data);
              },
              error: () => notify("Unable to read CSV"),
            });
          }}
        />
        {csv.length > 0 && (
          <>
            <div className="cols">
              {["Date", "Description", "Amount", "Category"].map((label, i) => (
                <Field label={label} key={label}>
                  <select
                    value={map[i]}
                    onChange={(e) =>
                      M(
                        map.map((x, j) =>
                          j === i ? Number(e.target.value) : x,
                        ),
                      )
                    }
                  >
                    {i === 3 && <option value={-1}>Apply rules</option>}
                    {csv[0].map((h, j) => (
                      <option key={j} value={j}>
                        {h}
                      </option>
                    ))}
                  </select>
                </Field>
              ))}
            </div>
            <h3>Preview · {rows.length} rows</h3>
            <div className="max-h-96 overflow-auto">
              {rows.map(({ tx, row, issue }, i) => (
                <div className="line" key={i}>
                  <span>
                    {tx ? tx.title + " · " + money(tx.amount) : row.join(" · ")}
                    <small>
                      {tx?.date} {tx?.category}
                    </small>
                  </span>
                  <span className={issue === "Ready" ? "mint" : "gold"}>
                    {issue}
                  </span>
                </div>
              ))}
            </div>
            <button
              className="primary"
              disabled={!ready.length || new Set(map).size !== 4}
              onClick={() => {
                if (
                  change(
                    (x) => x.transactions.unshift(...ready),
                    ready.length + " transactions imported",
                  )
                )
                  C([]);
              }}
            >
              Import {ready.length} transactions
            </button>
          </>
        )}
      </Card>
      <Card title="Categorization rules" className="stack">
        <p>Newest match wins when the category is blank.</p>
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget),
              title = String(f.get("match")),
              category = String(f.get("cat")).trim();
            if (
              category &&
              change((x) => x.rules.unshift({ ...entity(title), category }))
            )
              e.currentTarget.reset();
          }}
        >
          <input name="match" required placeholder="Description contains" />
          <input required name="cat" placeholder="Assign category" />
          <button>Add rule</button>
        </form>
        {d.rules.map((r) => (
          <div key={r.id} className="line">
            {r.title} → {r.category}
            <Delete
              label="Remove rule"
              onDelete={() => change((d) => remove(d.rules, r.id))}
            />
          </div>
        ))}
        <button
          onClick={() =>
            change((d) => {
              for (const t of d.transactions)
                if (t.category === "Other")
                  put(d.transactions, {
                    ...t,
                    category: categorize(t.title, d),
                  });
            }, "Reviewed uncategorized transactions")
          }
        >
          Apply rules to Other
        </button>
      </Card>
    </div>
  );
}
