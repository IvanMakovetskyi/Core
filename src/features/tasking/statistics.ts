import type { Task } from "@/services/model";
import { day, range, shift } from "@/lib/dates";

export function completionDay(t: Task, tz: string) {
  if (!t.done || t.done === "undated") return "";
  return t.done.endsWith("Z") ? day(t.done, tz) : t.done;
}

export function statistics(tasks: Task[], today: string, tz: string) {
  const dated = new Map<string, Task[]>(),
    tags = new Map<string, number>();
  const week = range(shift(today, -6), 7);
  const done = tasks.filter((t) => t.done);
  for (const t of done) {
    const date = completionDay(t, tz);
    if (!date) continue;
    const list = dated.get(date) || [];
    list.push(t);
    dated.set(date, list);
    if (week.includes(date)) {
      for (const tag of new Set(t.title.match(/#[\p{L}\p{N}_/-]+/gu) || [])) {
        tags.set(tag, (tags.get(tag) || 0) + 1);
      }
    }
  }
  const count = (id: string) => dated.get(id)?.length || 0;
  let best = 0,
    current = 0,
    streak = 0,
    previous = "",
    peak = "",
    total = 0;
  for (const date of [...dated.keys()].sort()) {
    streak = previous && shift(previous, 1) === date ? streak + 1 : 1;
    if (date === today) current = streak;
    best = Math.max(streak, best);
    if (count(date) > count(peak)) peak = date;
    previous = date;
    total += count(date);
  }
  const recent = week.reduce((sum, d) => sum + count(d), 0);
  return {
    done: done.length,
    undated: done.length - total,
    dated,
    week,
    recent,
    best,
    current,
    peak,
    count,
    average: dated.size ? total / dated.size : 0,
    tags: [...tags].sort((a, b) => b[1] - a[1]),
  };
}
