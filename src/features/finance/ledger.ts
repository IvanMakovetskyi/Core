import { entity, matches, type Data, type Tx } from "@/services/model";
import { z } from "zod";
export const categories = [
  "Housing",
  "Groceries",
  "Transport",
  "Dining",
  "Books",
  "Utilities",
  "Subscriptions",
  "Health",
  "Shopping",
  "Salary",
  "Freelance",
  "Other",
];
export function cents(value: string) {
  const raw = value.trim().replace(/^([+-]?)\$/, "$1");
  if (!/^[+-]?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(raw)) return null;
  const [major, minor = ""] = raw.replace(/[,+-]/g, "").split(".");
  const amount = Number(major + minor.padEnd(2, "0"));
  return amount && Number.isSafeInteger(amount)
    ? amount * (raw.startsWith("-") ? -1 : 1)
    : null;
}
export function totals(rows: Tx[]) {
  const income = rows
      .filter((t) => t.amount > 0)
      .reduce((n, t) => n + t.amount, 0),
    expenses = rows
      .filter((t) => t.amount < 0)
      .reduce((n, t) => n - t.amount, 0);
  return { income, expenses, net: income - expenses };
}
export function categorize(title: string, d: Data) {
  return d.rules.find((r) => matches(title, r.title))?.category || "Other";
}
export const fingerprint = (t: Tx) =>
  JSON.stringify([t.date, t.title.trim().toLowerCase(), t.amount]);
export function preview(rows: string[][], mapping: number[], d: Data) {
  const seen = new Set(d.transactions.map(fingerprint));
  return rows.map((row) => {
    const [date, title, value, category] = mapping.map(
      (i) => row[i]?.trim() || "",
    );
    const amount = cents(value);
    if (!title || !amount || !z.iso.date().safeParse(date).success)
      return { row, issue: "Invalid", tx: null };
    const tx: Tx = {
      ...entity(title),
      amount,
      date,
      category: category || categorize(title, d),
      repeat: "None",
    };
    const key = fingerprint(tx),
      issue = seen.has(key) ? "Duplicate" : "Ready";
    seen.add(key);
    return { row, issue, tx };
  });
}
