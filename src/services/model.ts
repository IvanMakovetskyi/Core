import { z } from "zod";
import { now, day, shift, utc } from "@/lib/dates";
const str = z.string(),
  num = z.number(),
  bool = z.boolean(),
  date = z.iso.date(),
  time = z.iso.datetime(),
  ids = z.array(str);
const base = z.object({
  id: str.regex(/^[a-zA-Z0-9_-]+$/),
  created: time,
  updated: time,
  title: str.trim().min(1),
});
export const REVIEW_START = "2026-10-01";
export const areas = [
  "Craft",
  "Mind",
  "Body",
  "Money",
  "Home",
  "People",
] as const;
export const disciplines = [
  "Programming",
  "UI/UX Design",
  "Mathematics",
  "Philosophy",
  "Psychology",
  "Chess",
  "Literature",
  "Astronomy",
];
export const states = [
  "Inbox",
  "Next",
  "Scheduled",
  "Waiting",
  "Later",
  "Completed",
] as const;
const clockPart = "(?:[01]?\\d|2[0-3]):[0-5]\\d";
const prefix = new RegExp(
  "^(" + clockPart + ")(?:[ \\t]*[-–—][ \\t]*(" + clockPart + "))?[ \\t]+",
);
export const taskSchema = base.extend({
  area: z.enum(areas),
  status: z.enum(states),
  project: str,
  important: bool,
  urgency: z.enum(["Auto", "Urgent", "Normal"]),
  estimate: z.int().min(1).max(1440),
  scheduled: z.union([date, z.literal("")]),
  deadline: z.union([date, z.literal("")]),
  dependencies: ids,
  notes: ids,
  details: str,
  waiting: str,
  subtasks: z.array(z.object({ title: str, done: bool })),
  done: z.union([time, date, z.literal("undated")]).nullable(),
  category: str.optional(),
  column: str.optional(),
  sourcePath: str.optional(),
  timePrefix: str.refine((s) => !s || s.match(prefix)?.[0] === s).optional(),
  startsAt: time.nullable().optional(),
  endsAt: time.nullable().optional(),
});
export const noteSchema = base.extend({
  collection: str,
  body: str,
  tags: ids,
  source: str,
  properties: str,
  links: ids,
  files: ids,
  drawing: z.array(
    z.object({ path: str, color: str.regex(/^#[a-f0-9]{6}$/i) }),
  ),
  interval: num,
  due: z.union([date, z.literal("")]),
});
export const txSchema = base.extend({
  date,
  amount: z.int(),
  category: str,
  repeat: z.enum(["None", "Weekly", "Monthly", "Yearly"]),
});
const attachment = base.extend({
  data: str.regex(/^data:[a-z0-9.+/;=_-]*;base64,[a-z0-9+/]*={0,2}$/i),
  type: str,
});
const reminder = base.extend({
  at: time,
  anchor: time,
  repeat: z.enum(["Once", "Daily", "Weekly", "Monthly", "Weekdays"]),
  condition: str,
  done: bool,
  notified: bool,
});
const log = base.extend({ detail: str });
const habitSchema = z.object({
  id: date,
  morning: bool.nullable(),
  silence: bool.nullable(),
  walking: bool.nullable(),
  desire: bool.nullable(),
  teeth: bool.nullable(),
  shower: bool.nullable(),
  sleep: num.nullable(),
  perception: num.nullable(),
  productivity: num.nullable(),
  mafia: num.nullable(),
  wake: str,
  bedtime: str,
  word: str,
  events: ids,
});
export type Habit = z.infer<typeof habitSchema>;
export const schema = z
  .object({
    habits: habitSchema.array().optional(),
    version: z.literal(1),
    tasks: taskSchema.array(),
    notes: noteSchema.array(),
    transactions: txSchema.array(),
    projects: base.extend({ goal: str }).array(),
    goals: base
      .extend({ target: z.union([date, z.literal("")]), why: str })
      .array(),
    captures: base
      .extend({
        kind: str,
        source: str,
        state: z.enum(["Unprocessed", "Processed", "Archived"]),
        files: ids,
        result: str,
      })
      .array(),
    files: attachment.array(),
    reminders: reminder.array(),
    history: log.array(),
    events: base
      .extend({ start: time, end: time, block: bool, task: str })
      .refine((e) => e.end > e.start)
      .array(),
    sessions: base
      .extend({ start: time, minutes: num, planned: num, task: str })
      .array(),
    timer: z
      .object({
        start: time,
        run: time.nullable(),
        elapsed: num,
        minutes: num.positive(),
        task: str,
      })
      .nullable(),
    budgets: base.extend({ amount: z.int().positive() }).array(),
    rules: base.extend({ category: str }).array(),
    decisions: base
      .extend({ reason: str, alternatives: str, outcome: str })
      .array(),
    reviews: base.extend({ text: str, planned: num }).array(),
    messages: log.array(),
    memory: log.array(),
    activity: log.array(),
    pending: log.array(),
    automations: base
      .extend({
        trigger: z.enum(["Task completed", "New capture", "Focus finished"]),
        condition: str,
        action: z.enum(["Create task", "Create reminder", "Log only"]),
        enabled: bool,
      })
      .array(),
    settings: z.object({
      name: str.min(1),
      tz: str.refine((v) => {
        try {
          new Intl.DateTimeFormat("en", { timeZone: v });
          return true;
        } catch {
          return false;
        }
      }),
      motion: bool,
      theme: str,
      font: z.enum(["Outfit", "Space Grotesk", "Manrope"]).optional(),
      icons: z.enum(["Lucide", "Phosphor"]).optional(),
      notify: bool,
      mic: bool,
      model: str,
      vault: str,
      calendar: str,
      telegram: str,
      write: z.enum(["Ask", "Allow", "Deny"]),
      read: bool,
    }),
  })
  .transform((data) => {
    for (const t of data.tasks) placeTask(t, data.settings.tz);
    return data;
  });
export type Data = z.infer<typeof schema>;
export type Task = z.infer<typeof taskSchema>;
export function taskTimes(t: Task) {
  const m = t.timePrefix?.match(prefix);
  if (!m) return [];
  const start = m[1].padStart(5, "0");
  if (m[2]) return [start, m[2].padStart(5, "0")];
  const end =
    (Number(start.slice(0, 2)) * 60 + Number(start.slice(3)) + t.estimate) %
    1440;
  return [
    start,
    String(Math.floor(end / 60)).padStart(2, "0") +
      ":" +
      String(end % 60).padStart(2, "0"),
  ];
}
export function taskDay(t: Task, tz: string) {
  return (
    t.scheduled ||
    (t.done && t.done !== "undated"
      ? t.done.endsWith("Z")
        ? day(t.done, tz)
        : t.done
      : "") ||
    t.deadline
  );
}
const intervalCache = new Map<string, [string, string]>();
export function placeTask(t: Task, tz: string) {
  const match = t.title.match(prefix);
  if (match && t.title.slice(match[0].length).trim()) {
    t.timePrefix = match[0];
    t.title = t.title.slice(match[0].length).trim();
  }
  const [start, end] = taskTimes(t);
  if (!start) {
    if (t.startsAt || t.endsAt) t.startsAt = t.endsAt = null;
    return;
  }
  const minutes = (v: string) =>
    Number(v.slice(0, 2)) * 60 + Number(v.slice(3));
  const overnight = end <= start;
  t.estimate = minutes(end) - minutes(start) + (overnight ? 1440 : 0);
  const date = taskDay(t, tz);
  if (!date) {
    t.startsAt = t.endsAt = null;
    return;
  }
  const key = [tz, date, start, end].join("/");
  if (intervalCache.size > 4000) intervalCache.clear();
  if (!intervalCache.has(key))
    intervalCache.set(key, [
      utc(date + "T" + start, tz),
      utc((overnight ? shift(date, 1) : date) + "T" + end, tz),
    ]);
  [t.startsAt, t.endsAt] = intervalCache.get(key)!;
}
// Planner edits operate on floating local minutes, then resolve UTC at the boundary.
export type Placement = { date: string; start: number; minutes: number };
export function minuteLabel(minutes: number) {
  const m = ((minutes % 1440) + 1440) % 1440;
  return (
    String(Math.floor(m / 60)).padStart(2, "0") +
    ":" +
    String(m % 60).padStart(2, "0")
  );
}
export function rescheduleTask(
  data: Data,
  id: string,
  { date, start, minutes }: Placement,
) {
  const task = byId(data.tasks, id);
  if (!task || task.done) throw Error("This task is no longer open.");
  if (
    !Number.isInteger(start) ||
    start < 0 ||
    start >= 1440 ||
    !Number.isInteger(minutes) ||
    minutes < 1 ||
    minutes > 1440 ||
    !date
  )
    throw Error("Choose a valid task interval.");
  const updated = {
    ...task,
    scheduled: date,
    status: "Scheduled" as const,
    timePrefix: minuteLabel(start) + " - " + minuteLabel(start + minutes) + " ",
  };
  placeTask(updated, data.settings.tz);
  if (
    !updated.startsAt ||
    !updated.endsAt ||
    updated.endsAt <= updated.startsAt
  )
    throw Error("This interval doesn't exist in the selected time zone.");
  for (const event of data.events) {
    if (
      event.task === task.id &&
      event.start === task.startsAt &&
      event.end === task.endsAt
    )
      put(data.events, {
        ...event,
        start: updated.startsAt,
        end: updated.endsAt,
      });
  }
  put(data.tasks, updated);
}

export type Note = Data["notes"][number];
export type Ring = Data["reminders"][number];
export type Tx = Data["transactions"][number];
export const entity = (title: string, stamp = now()) => ({
  title: title.trim(),
  id: crypto.randomUUID() as string,
  created: stamp,
  updated: stamp,
});
export function newTask(title: string): Task {
  return {
    ...entity(title),
    area: "Craft",
    status: "Inbox",
    project: "",
    important: false,
    urgency: "Auto",
    estimate: 30,
    scheduled: "",
    deadline: "",
    dependencies: [],
    notes: [],
    details: "",
    waiting: "",
    subtasks: [],
    done: null,
  };
}
export function newNote(title: string): Note {
  return {
    ...entity(title),
    collection: disciplines[0],
    body: "",
    source: "",
    properties: "",
    tags: [],
    links: [],
    files: [],
    drawing: [],
    interval: 0,
    due: "",
  };
}
export function newRing(title: string, at: string): Ring {
  return {
    ...entity(title),
    at,
    anchor: at,
    repeat: "Once",
    condition: "",
    done: false,
    notified: false,
  };
}
export function put<T extends { id: string; updated: string }>(
  rows: T[],
  record: T,
) {
  const i = rows.findIndex((r) => r.id === record.id);
  const value = { ...record, updated: now() };
  if (i < 0) rows.unshift(value);
  else rows[i] = value;
}
export function remove(rows: { id: string }[], id: string) {
  const i = rows.findIndex((r) => r.id === id);
  if (i >= 0) rows.splice(i, 1);
}
export const byId = <T extends { id: string }>(list: T[], id: string) =>
  list.find((r) => r.id === id);
export const matches = (s: string, q: string) =>
  s.toLowerCase().includes(q.trim().toLowerCase());
