import type { Data } from "./model";
type RecordId = { id: string };
type Edit = (d: Data) => void;
const same = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);
export function inverse(before: Data, after: Data): Edit | undefined {
  const steps: Edit[] = [];
  for (const key of Object.keys(after) as (keyof Data)[]) {
    const original = before[key],
      saved = after[key];
    if (same(original, saved)) continue;
    if (Array.isArray(saved) && Array.isArray(original)) {
      const old = new Map(
          original.map((row, i) => [row.id, { row, i }] as const),
        ),
        next = new Map(saved.map((row) => [row.id, row] as const));
      for (const id of new Set([...old.keys(), ...next.keys()])) {
        const a = old.get(id),
          b = next.get(id);
        if (same(a?.row, b)) continue;
        steps.push((d) => {
          const rows = d[key] as RecordId[],
            i = rows.findIndex((r) => r.id === id);
          if (!same(rows[i], b)) throw Error("This item changed again.");
          if (i >= 0) rows.splice(i, 1);
          if (a) rows.splice(a.i, 0, a.row);
        });
      }
    } else
      steps.push((d) => {
        if (!same(d[key], saved)) throw Error("This value changed again.");
        Object.assign(d, { [key]: original });
      });
  }
  return steps.length ? (d) => steps.forEach((step) => step(d)) : undefined;
}
