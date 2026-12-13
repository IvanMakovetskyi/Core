"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Page, Tabs, Add, Card, Select, Empty } from "@/components/ui";
import { entity, matches, type Tx } from "@/services/model";
import { useData, useToday } from "@/services/workspace";
import { money, shift } from "@/lib/dates";
import { Importer } from "@/features/finance/import";
import { totals } from "@/features/finance/ledger";
import { Overview, Transaction, Budgets } from "@/features/finance/overview";
export default function Finance() {
  const requested = useSearchParams().get("month") || "",
    d = useData(),
    today = useToday(),
    [month, M] = useState(
      /^\d{4}-(0[1-9]|1[0-2])$/.test(requested) ? requested : today.slice(0, 7),
    ),
    [tab, T] = useState("Overview"),
    [tx, E] = useState<Tx>(),
    [q, Q] = useState(""),
    [cat, C] = useState(""),
    [kind, K] = useState("");
  const filter = (month: string) =>
      d.transactions.filter((t) => t.date.startsWith(month)),
    rows = filter(month),
    current = totals(rows),
    prev = totals(filter(shift(month + "-01", -1, true).slice(0, 7)));
  const repeat = tab === "Recurring",
    list = (repeat ? d.transactions.filter((t) => t.repeat !== "None") : rows)
      .filter(
        (t) =>
          matches(t.title, q) &&
          (!cat || cat === t.category) &&
          (!kind || kind === (t.amount > 0 ? "Income" : "Expenses")),
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  function nextDate(t: Tx) {
    let date = t.date,
      i = 0;
    do {
      date = shift(
        t.date,
        ++i * (t.repeat === "Weekly" ? 7 : t.repeat === "Monthly" ? 1 : 12),
        t.repeat !== "Weekly",
      );
    } while (
      d.transactions.some(
        (a) => a.date === date && a.title === t.title && a.amount === t.amount,
      )
    );
    return date;
  }
  return (
    <Page
      title="Money Flow"
      meta="USD · Personal ledger · Banks disconnected"
      actions={
        <>
          <input
            type="month"
            aria-label="Month"
            value={month}
            onChange={(e) => {
              if (e.target.value) M(e.target.value);
            }}
          />
          <button onClick={() => T("Import & rules")}>Import CSV</button>
          <Add
            onClick={() =>
              E({
                ...entity(""),
                amount: 0,
                category: "",
                date: today.startsWith(month) ? today : month + "-01",
                repeat: "None",
              })
            }
          >
            Transaction
          </Add>
        </>
      }
    >
      <Tabs
        items={[
          "Overview",
          "Transactions",
          "Budgets",
          "Recurring",
          "Import & rules",
        ]}
        value={tab}
        onChange={T}
      />
      <div className="trio">
        {(["income", "expenses", "net"] as const).map((k, i) => (
          <Card key={k}>
            <p>{["Monthly income", "Expenses", "Net cash flow"][i]}</p>
            <div className={"metric " + ["blue", "gold", "violet"][i]}>
              {money(current[k])}
            </div>
            <small>{money(current[k] - prev[k])} vs previous month</small>
          </Card>
        ))}
      </div>
      {tab === "Overview" && <Overview rows={rows} month={month} />}
      {tab === "Budgets" ? (
        <Budgets rows={rows} />
      ) : tab === "Import & rules" ? (
        <Importer />
      ) : (
        <Card
          title={repeat ? "Recurring templates" : "Transactions"}
          actions={
            <div className="row">
              <input
                placeholder="Filter transactions"
                value={q}
                onChange={(e) => Q(e.target.value)}
              />
              <Select
                label="Category"
                placeholder="All categories"
                value={cat}
                items={[...new Set(d.transactions.map((t) => t.category))]}
                onChange={C}
              />
              <Select
                label="Type"
                placeholder="All types"
                value={kind}
                items={["Income", "Expenses"]}
                onChange={K}
              />
            </div>
          }
        >
          {list.map((t) => (
            <div className="line" key={t.id}>
              <button
                className="flat grow justify-start text-left"
                onClick={() => E(t)}
              >
                <span>
                  {t.title}
                  <small>
                    {t.date} · {t.category} {repeat ? " · " + t.repeat : ""}
                  </small>
                </span>
              </button>
              <strong className={t.amount < 0 ? "" : "mint"}>
                {money(t.amount)}
              </strong>
              {repeat && (
                <button
                  onClick={() =>
                    E({
                      ...t,
                      ...entity(t.title),
                      repeat: "None",
                      date: nextDate(t),
                    })
                  }
                >
                  Post next
                </button>
              )}
            </div>
          ))}
          {!list.length && <Empty>No transactions match</Empty>}
        </Card>
      )}
      {tx && <Transaction tx={tx} close={() => E(undefined)} />}
    </Page>
  );
}
