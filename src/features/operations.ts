import { day, shift, now, offset, local, utc } from "@/lib/dates";
import {
  byId,
  entity,
  newRing,
  newTask,
  put,
  type Data,
  type Task,
  type Ring,
} from "@/services/model";
import { change } from "@/services/workspace";
import { timedTasks } from "./calendar/planner";
import { create } from "zustand";
type Editor = {
  kind: "task" | "event" | "reminder" | "capture";
  id?: string;
  date?: string;
  area?: string;
};
export const useEditor = create<{ editor?: Editor }>(() => ({}));
export const openEditor = (
  kind: Editor["kind"],
  id?: string,
  date?: string,
  area?: string,
) => useEditor.setState({ editor: { kind, id, date, area } });
export const closeEditor = () => useEditor.setState({ editor: undefined });
export const blocked = (d: Data, t: Task) =>
  t.dependencies.some((id) => d.tasks.some((a) => a.id === id && !a.done));
export const urgent = (t: Task, today: string) =>
  t.urgency === "Urgent" ||
  (t.urgency === "Auto" && !!t.deadline && t.deadline <= shift(today, 2));
export const quadrant = (t: Task, today: string) =>
  (t.important ? 0 : 2) + (urgent(t, today) ? 0 : 1);
export const planned = (d: Data, date: string) =>
  d.tasks.filter((t) => t.scheduled === date);
export const minutes = (list: Task[]) =>
  list.reduce((a, t) => a + t.estimate, 0);
export const focused = (d: Data, date: string) =>
  d.sessions.reduce(
    (n, s) => n + (day(s.start, d.settings.tz) === date ? s.minutes : 0),
    0,
  );
export function available(d: Data, date: string) {
  const start = Date.parse(utc(date + "T08:00", d.settings.tz)),
    end = start + 840 * 60000;
  let cursor = start,
    busy = 0;
  for (const e of [...d.events, ...timedTasks(d)].sort((a, b) =>
    a.start.localeCompare(b.start),
  )) {
    const a = Math.max(cursor, Date.parse(e.start)),
      b = Math.min(end, Date.parse(e.end));
    if (b > a) {
      busy += b - a;
      cursor = b;
    }
  }
  return 840 - busy / 60000;
}
export function priorities(d: Data, today: string) {
  return d.tasks
    .filter(
      (t) =>
        !t.done &&
        !blocked(d, t) &&
        !["Waiting", "Later"].includes(t.status) &&
        ((t.scheduled && t.scheduled <= today) ||
          (t.deadline && t.deadline <= today)),
    )
    .sort(
      (a, b) =>
        quadrant(a, today) - quadrant(b, today) ||
        (a.deadline || "z").localeCompare(b.deadline || "z"),
    );
}
export function automate(
  d: Data,
  trigger: Data["automations"][number]["trigger"],
  title: string,
) {
  for (const a of d.automations.filter(
    (r) =>
      r.enabled &&
      r.trigger === trigger &&
      title.toLowerCase().includes(r.condition.toLowerCase()),
  )) {
    if (a.action === "Create task")
      d.tasks.unshift(newTask(a.title + " · " + title));
    if (a.action === "Create reminder")
      d.reminders.unshift(newRing(a.title + " · " + title, offset(now(), 60)));
    d.activity.unshift({
      ...entity("Automation · " + a.title),
      detail: trigger + " · " + title + " → " + a.action,
    });
  }
}
export function saveTask(d: Data, t: Task) {
  const done = t.status === "Completed",
    stamp = done ? t.done || now() : null;
  if (done && !byId(d.tasks, t.id)?.done)
    automate(d, "Task completed", t.title);
  const previous = byId(d.tasks, t.id);
  if (previous && t.scheduled !== previous.scheduled && previous.scheduled) {
    for (const event of d.events.filter((e) => e.task === previous.id)) {
      if (!t.scheduled) {
        event.task = "";
        continue;
      }
      const tz = d.settings.tz;
      if (day(event.start, tz) !== previous.scheduled) continue;
      const start = utc(
        t.scheduled + "T" + local(event.start, tz, "HH:mm"),
        tz,
      );
      put(d.events, {
        ...event,
        start,
        end: offset(
          start,
          (Date.parse(event.end) - Date.parse(event.start)) / 60000,
        ),
      });
    }
  }
  put(d.tasks, { ...t, done: stamp });
}
export const toggle = (t: Task) =>
  change(
    (d) => saveTask(d, { ...t, status: t.done ? "Next" : "Completed" }),
    t.done ? "Task reopened" : "Task completed",
  );
export function addCapture(d: Data, title: string, files: Data["files"] = []) {
  d.files.push(...files);
  const kind = files.length
    ? files[0].type.startsWith("audio")
      ? "Voice"
      : files[0].type.startsWith("image")
        ? "Image"
        : "File"
    : /^https?:\/\//i.test(title)
      ? "Link"
      : "Text";
  d.captures.unshift({
    ...entity(title),
    kind,
    source: "Local",
    state: "Unprocessed",
    files: files.map((f) => f.id),
    result: "",
  });
  automate(d, "New capture", title);
}
export const eligible = (d: Data, r: Ring) =>
  !r.done &&
  (!r.condition || d.tasks.some((t) => t.id === r.condition && !t.done));
export function respond(r: Ring, snooze = 0) {
  change(
    (d) => {
      let at = r.at,
        anchor = r.anchor;
      const tz = d.settings.tz;
      if (snooze) at = offset(r.at > now() ? r.at : now(), snooze);
      else if (r.repeat !== "Once") {
        const base = day(anchor, tz),
          hour = local(anchor, tz, "HH:mm");
        let n = 0;
        do {
          const date = shift(
            base,
            ++n * (r.repeat === "Weekly" ? 7 : 1),
            r.repeat === "Monthly",
          );
          anchor = utc(date + "T" + hour, tz);
        } while (
          anchor <= now() ||
          (r.repeat === "Weekdays" &&
            ["Sat", "Sun"].includes(local(anchor, tz, "EEE")))
        );
        at = anchor;
      }
      const done = !snooze && r.repeat === "Once";
      put(d.reminders, { ...r, at, anchor, done, notified: false });
      d.history.unshift({
        ...entity(r.title),
        detail: snooze ? "Snoozed " + snooze + " min" : "Acknowledged",
      });
    },
    snooze ? "Reminder snoozed" : "Acknowledged",
  );
}
export const elapsed = (timer: NonNullable<Data["timer"]>, clock: string) =>
  Math.max(
    0,
    timer.elapsed + (timer.run ? Date.parse(clock) - Date.parse(timer.run) : 0),
  );
export function finish(d: Data) {
  const t = d.timer;
  if (!t) return;
  const minutes = Math.min(t.minutes, elapsed(t, now()) / 60000);
  if (minutes > 0) {
    const title = byId(d.tasks, t.task)?.title || "Focus session";
    d.sessions.unshift({
      ...entity(title),
      start: t.start,
      minutes,
      planned: t.minutes,
      task: t.task,
    });
    automate(d, "Focus finished", title);
  }
  d.timer = null;
}
