import { useState } from "react";
import { Card, Modal, Field, Delete, Meter } from "@/components/ui";
import { useData, change, notify } from "@/services/workspace";
import { put, remove, entity, type Tx, type Data } from "@/services/model";
import { money, shift, dayLabel } from "@/lib/dates";
import { categories, cents, totals, categorize } from "./ledger";
const colors = [
  "#a986fa",
  "#79b5dd",
  "#dda45c",
  "#e0788b",
  "#87d7bf",
  "#bfdef2",
  "#c0abef",
];
export function Overview({ month, rows }: { month: string; rows: Tx[] }) {
  const d = useData(),
    series = Array.from({ length: 6 }, (_, i) => {
      const date = shift(month + "-01", i - 5, true);
      return {
        ...totals(
          d.transactions.filter((t) => t.date.startsWith(date.slice(0, 7))),
        ),
        label: dayLabel(date, "MMM"),
      };
    });
  const max = Math.max(1, ...series.flatMap((m) => [m.income, m.expenses])),
    total = totals(rows).expenses;
  const spending = [
    ...new Set(rows.filter((r) => r.amount < 0).map((t) => t.category)),
  ]
    .map((c) => ({
      c,
      amount: totals(rows.filter((t) => t.category === c)).expenses,
    }))
    .sort((a, b) => b.amount - a.amount);
  return (
    <div className="cols">
      <Card
        title="Monthly cash flow"
        actions={
          <small>
            <span className="violet">● Income</span>　
            <span className="blue">● Expenses</span>
          </small>
        }
      >
        <div className="flex items-end justify-around gap-2 pt-6">
          {series.map((m) => (
            <div className="grow text-center" key={m.label}>
              <div className="flex gap-1 items-end justify-center h-40">
                {[m.income, m.expenses].map((v, i) => (
                  <div
                    key={i}
                    title={money(v)}
                    className="rounded-md w-1/4"
                    style={{
                      height: (100 * v) / max + "%",
                      background: i
                        ? "var(--blue)"
                        : "linear-gradient(var(--accent),var(--deep))",
                    }}
                  />
                ))}
              </div>
              <small className="mt-2">{m.label}</small>
            </div>
          ))}
        </div>
      </Card>
      <Card title="Spending distribution">
        <div className="flex rounded-xl overflow-hidden mb-4">
          {spending.map(({ c, amount }, i) => (
            <div
              key={c}
              title={c + " " + money(amount)}
              style={{
                width: (100 * amount) / total + "%",
                height: 22,
                background: colors[i % 7],
              }}
            />
          ))}
        </div>
        {spending.map(({ c, amount }, i) => (
          <div className="between mt-2" key={c}>
            <span style={{ color: colors[i % 7] }}>●　{c}</span>
            {money(amount)}
          </div>
        ))}
        {!total && <p>No expenses this month</p>}
      </Card>
    </div>
  );
}
export function Transaction({ tx, close }: { tx: Tx; close: () => void }) {
  const d = useData();
  return (
    <Modal title="Transaction" close={close}>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget),
            get = (k: string) => String(f.get(k)).trim();
          const title = get("title"),
            amount = cents(get("amount"));
          if (!amount || amount < 0)
            return notify(
              "Enter a positive amount with up to two decimal places.",
            );
          if (
            change(
              (x) =>
                put(x.transactions, {
                  ...tx,
                  title,
                  date: get("date"),
                  amount: get("kind") === "Income" ? amount : -amount,
                  category: get("category") || categorize(title, d),
                  repeat: get("repeat") as Tx["repeat"],
                }),
              "Transaction saved",
            )
          )
            close();
        }}
      >
        <Field label="Description">
          <input name="title" required defaultValue={tx.title} />
        </Field>
        <div className="cols">
          <Field label="Amount (USD)">
            <input
              name="amount"
              inputMode="decimal"
              required
              defaultValue={
                tx.amount ? (Math.abs(tx.amount) / 100).toFixed(2) : ""
              }
            />
          </Field>
          <Field label="Type">
            <select
              name="kind"
              defaultValue={tx.amount > 0 ? "Income" : "Expense"}
            >
              <option>Expense</option>
              <option>Income</option>
            </select>
          </Field>
        </div>
        <Field label="Date">
          <input type="date" required name="date" defaultValue={tx.date} />
        </Field>
        <Field label="Category">
          <input
            list="categories"
            placeholder="Automatic"
            name="category"
            defaultValue={tx.category}
          />
        </Field>
        <datalist id="categories">
          {categories.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </datalist>
        <Field label="Recurrence">
          <select name="repeat" defaultValue={tx.repeat}>
            {["None", "Weekly", "Monthly", "Yearly"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Field>
        <small>
          Recurring entries are templates. Post the next occurrence manually.
        </small>
        <div className="row">
          {d.transactions.some((t) => t.id === tx.id) && (
            <Delete
              label="Delete transaction"
              onDelete={() => {
                change((x) => remove(x.transactions, tx.id));
                close();
              }}
            />
          )}
          <button className="primary grow">Save transaction</button>
        </div>
      </form>
    </Modal>
  );
}
export function Budgets({ rows }: { rows: Tx[] }) {
  const d = useData(),
    [edit, E] = useState<Data["budgets"][number]>();
  return (
    <Card
      title="Monthly limits"
      actions={
        <button onClick={() => E({ ...entity(""), amount: 0 })}>
          New budget
        </button>
      }
    >
      {d.budgets.map((b) => {
        const spent = totals(
          rows.filter((t) => t.category === b.title),
        ).expenses;
        return (
          <div key={b.id}>
            <div className="between">
              <button className="flat" onClick={() => E(b)}>
                {b.title}
              </button>
              <span className={spent > b.amount ? "rose" : ""}>
                {money(spent)} / {money(b.amount)}
              </span>
            </div>
            <Meter
              value={spent / b.amount}
              color={spent > b.amount ? "var(--rose)" : "var(--accent)"}
            />
          </div>
        );
      })}
      {edit && (
        <Modal title="Monthly budget" close={() => E(undefined)}>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget),
                title = String(f.get("title")).trim(),
                amount = cents(String(f.get("amount")));
              if (
                !amount ||
                amount < 0 ||
                d.budgets.some((b) => b.title === title && b.id !== edit.id)
              )
                return notify("Use a unique category and positive limit");
              if (change((x) => put(x.budgets, { ...edit, title, amount })))
                E(undefined);
            }}
          >
            <Field label="Category">
              <input required name="title" defaultValue={edit.title} />
            </Field>
            <Field label="Limit in USD">
              <input required name="amount" defaultValue={edit.amount / 100} />
            </Field>
            <div className="row">
              {edit.amount > 0 && (
                <Delete
                  onDelete={() => {
                    change((x) => remove(x.budgets, edit.id));
                    E(undefined);
                  }}
                />
              )}
              <button>Save budget</button>
            </div>
          </form>
        </Modal>
      )}
    </Card>
  );
}
