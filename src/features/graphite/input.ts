import { day, shift, utc, local, now, offset } from "@/lib/dates";
import {
  type Data,
  entity,
  newNote,
  newTask,
  newRing,
  minuteLabel,
  type Ring,
  type Tx,
} from "@/services/model";
import { categorize, cents } from "../finance/ledger";
import { addCapture } from "../operations";
import { schedule, layout, forDate, wallMinutes } from "../calendar/planner";
export const kinds = ["Task", "Note", "Reminder", "Expense"];
export function blocks(d: Data, date: string) {
  return layout(
    forDate(schedule(d, true), date, d.settings.tz),
    date,
    d.settings.tz,
  );
}
export function gap(
  d: Data,
  date: string,
  len: number,
  from = 420,
  until = 1440,
) {
  let cursor = from;
  for (const { top, end } of blocks(d, date)) {
    if (top >= cursor + len) break;
    cursor = Math.max(cursor, end);
  }
  return cursor + len <= until ? cursor : null;
}
export function interpret(
  text: string,
  d: Data,
  force?: string,
  when?: number,
  length?: number,
  date?: string,
) {
  const tz = d.settings.tz,
    stamp = now(),
    today = day(stamp, tz),
    base = date || today;
  const time =
    text.match(
      /\b(?:at\s+)?([01]?\d|2[0-3]):([0-5]\d)(?:\s*[-–]\s*([01]?\d|2[0-3]):([0-5]\d))?\b/i,
    ) || text.match(/\bat\s+([01]?\d|2[0-3])\b/i);
  const len = text.match(
    /\b(in\s+|for\s+)?(\d+)\s*(h(?:ours?)?|m(?:in(?:utes?)?)?)\b/i,
  );
  const relative = len?.[1]?.trim() === "in",
    mins = len ? Number(len[2]) * (/^h/i.test(len[3]) ? 60 : 1) : 30;
  const amount = text.match(
    /(?:^|\bpaid\s+|\bspent\s+)([$€]?\d+(?:\.\d{1,2})?[$€]?)(?=\s|$)/i,
  );
  const kind =
    force ||
    (amount
      ? "Expense"
      : /remind|every |reminder/i.test(text) || relative
        ? "Reminder"
        : /^https?:|^idea\b|^gift idea/i.test(text)
          ? "Note"
          : time ||
              len ||
              /\b(today|tomorrow|call|buy|read|book|finish|send|plan|pay|review|order|write|gym|prepare|make|check|schedule|meet|do)\b/i.test(
                text,
              )
            ? "Task"
            : "Note");
  const at = relative ? offset(stamp, mins) : null,
    dt = at ? day(at, tz) : shift(base, /\btomorrow\b/i.test(text) ? 1 : 0),
    start = time
      ? +time[1] * 60 + Number(time[2] || 0)
      : at
        ? wallMinutes(at, tz)
        : undefined;
  const minutes =
    length ??
    (time?.[3]
      ? (+time[3] * 60 + +time[4] - start! + 1440) % 1440
      : relative
        ? 30
        : mins);
  const from = dt === today ? Math.ceil(wallMinutes(stamp, tz) / 5) * 5 : 480;
  const m =
    when ??
    start ??
    (kind === "Task" ? gap(d, dt, minutes, from) : Math.min(1439, from + 60));
  let title = text.trim();
  if (kind === "Expense")
    title = title
      .replace(amount?.[0] || "", "")
      .replace(/^(?:for )/i, "")
      .trim();
  if (kind === "Task" || kind === "Reminder")
    title = title
      .replace(time?.[0] || "", "")
      .replace(len?.[0] || "", "")
      .replace(
        /\b(?:remind me to|remind me|remind|today|tomorrow|every (?:day|week|month|weekday|sunday|monday|tuesday|wednesday|thursday|friday|saturday))\b/gi,
        "",
      )
      .replace(/\s+/g, " ")
      .trim();
  title = title.charAt(0).toUpperCase() + title.slice(1);
  const repeat: Ring["repeat"] = /every day/i.test(text)
    ? "Daily"
    : /every weekday/i.test(text)
      ? "Weekdays"
      : /every month/i.test(text)
        ? "Monthly"
        : /every /i.test(text)
          ? "Weekly"
          : "Once";
  const cost = cents(amount?.[1].replace(/[$€]/g, "") || ""),
    category = categorize(title, d);
  return {
    kind,
    title,
    minutes,
    date: dt,
    m,
    cost,
    category:
      category === "Other" && /lunch|coffee|dinner|restaurant/i.test(title)
        ? "Dining"
        : category,
    repeat,
  };
}
export type Parsed = ReturnType<typeof interpret>;
export function fileEntry(
  d: Data,
  p: Parsed,
  capture?: string,
  files: Data["files"] = [],
  raw?: string,
) {
  if (!p.title) throw Error("Give it a name");
  if (capture === "new") {
    addCapture(d, raw || p.title, files);
    capture = d.captures[0].id;
  }
  const entry = d.captures.find((c) => c.id === capture);
  let id = "";
  if (p.kind === "Expense") {
    if (!p.cost) throw Error("Write an amount first, like 12.50 lunch");
    const tx: Tx = {
      ...entity(p.title),
      amount: -p.cost,
      category: p.category,
      date: p.date,
      repeat: "None",
    };
    d.transactions.unshift(tx);
    id = tx.id;
  } else if (p.kind === "Reminder") {
    const ring = newRing(
      p.title,
      utc(p.date + "T" + minuteLabel(p.m ?? 540), d.settings.tz),
    );
    ring.repeat = p.repeat;
    d.reminders.unshift(ring);
    id = ring.id;
  } else if (p.kind === "Task") {
    const task = newTask(p.title);
    task.scheduled = p.date;
    task.estimate = p.minutes;
    task.status = "Scheduled";
    if (p.m != null) task.timePrefix = minuteLabel(p.m) + " ";
    d.tasks.unshift(task);
    id = task.id;
  } else {
    const [name, ...body] = p.title.split("\n"),
      note = newNote(name);
    note.body = body.join("\n") || (/^https?:/i.test(name) ? name : "");
    note.files = entry?.files || [];
    d.notes.unshift(note);
    id = note.id;
  }
  if (entry) {
    entry.state = "Processed";
    entry.result = p.kind + ":" + id;
    entry.updated = now();
  }
  return id;
}
export const clock = (m: number) => minuteLabel(Math.round(m));
export const whenText = (iso: string, tz: string) =>
  local(iso, tz, "EEE HH:mm");
