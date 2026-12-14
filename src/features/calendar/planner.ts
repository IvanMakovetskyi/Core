import { day, local, offset, utc, shift } from "@/lib/dates";
import type { Data } from "@/services/model";

export function timedTasks(d: Data, history = false) {
  return d.tasks.flatMap((t) => {
    if ((!history && t.done) || !t.startsAt || !t.endsAt) return [];
    return [
      {
        id: t.id,
        title: t.title,
        start: t.startsAt,
        end: t.endsAt,
        kind: "task" as const,
        color: t.done ? "muted" : "mint",
        archived: !!t.done,
      },
    ];
  });
}

export function schedule(d: Data, history = false) {
  const tasks = timedTasks(d, history);
  const events = d.events
    .filter(
      (e) =>
        !tasks.some(
          (t) => t.id === e.task && t.start === e.start && t.end === e.end,
        ),
    )
    .map((e) => ({
      ...e,
      kind: "event" as const,
      color: e.block ? "violet" : "blue",
    }));
  const reminders = d.reminders
    .filter((r) => !r.done)
    .map((r) => ({
      ...r,
      kind: "reminder" as const,
      start: r.at,
      end: offset(r.at, 30),
      color: "gold",
    }));
  return [...events, ...reminders, ...tasks].sort((a, b) =>
    a.start.localeCompare(b.start),
  );
}
export type Slot = ReturnType<typeof schedule>[number];
export function forDate(items: Slot[], date: string, tz: string) {
  const start = utc(date + "T00:00", tz),
    end = utc(shift(date, 1) + "T00:00", tz);
  return items.filter(
    (i) =>
      i.start < end &&
      (i.kind === "reminder" ? i.start >= start : i.end > start),
  );
}
export function unslotted(d: Data, date: string, items: Slot[]) {
  const placed = new Set(
    items.flatMap((i) =>
      i.kind === "event" ? [i.task] : i.kind === "task" ? [i.id] : [],
    ),
  );
  return d.tasks.filter(
    (t) => !t.done && (t.scheduled || t.deadline) === date && !placed.has(t.id),
  );
}

export function wallMinutes(iso: string, tz: string) {
  const [h, m] = local(iso, tz, "HH:mm").split(":").map(Number);
  return h * 60 + m;
}
export function label(i: Slot, date: string, tz: string) {
  const first =
    day(i.start, tz) === date ? local(i.start, tz, "HH:mm") : "00:00";
  if (i.kind !== "task") return first;
  return (
    first +
    "–" +
    (day(i.end, tz) === date ? local(i.end, tz, "HH:mm") : "24:00")
  );
}

// All overlapping slots in a group share a stable width, including chained overlaps.
export function layout(items: Slot[], date: string, tz: string) {
  const lanes: number[] = [];
  let group = { count: 0 };
  return items.map((item) => {
    const top = day(item.start, tz) === date ? wallMinutes(item.start, tz) : 0;
    const end = day(item.end, tz) === date ? wallMinutes(item.end, tz) : 1440;
    if (lanes.every((v) => v <= top)) {
      lanes.length = 0;
      group = { count: 0 };
    }
    let lane = lanes.findIndex((v) => v <= top);
    if (lane < 0) lane = lanes.length;
    lanes[lane] = Math.max(top + 30, end);
    group.count = lanes.length;
    return { item, top, end, lane, group };
  });
}
