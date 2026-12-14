import { useState } from "react";
import { useData, change } from "@/services/workspace";
import {
  byId,
  entity,
  newRing,
  put,
  remove,
  type Ring,
} from "@/services/model";
import { now, offset, local, utc, day } from "@/lib/dates";
import { Field, Modal, Delete } from "@/components/ui";
import { closeEditor } from "../operations";
export function ScheduleEditor({
  kind,
  id,
  date,
}: {
  kind: "event" | "reminder";
  id?: string;
  date?: string;
}) {
  const d = useData(),
    tz = d.settings.tz,
    event = kind === "event",
    e = byId(d.events, id || ""),
    r = byId(d.reminders, id || ""),
    record = e || r;
  const initial =
    e?.start ||
    r?.at ||
    (date
      ? utc(date.includes("T") ? date : date + "T09:00", tz)
      : offset(now(), 60));
  const [error, E] = useState(""),
    [start, S] = useState(local(initial, tz)),
    [end, F] = useState(local(e?.end || offset(initial, 60), tz));
  return (
    <Modal title={(record ? "Edit " : "New ") + kind} close={closeEditor}>
      <form
        className="stack"
        onSubmit={(ev) => {
          ev.preventDefault();
          const data = new FormData(ev.currentTarget),
            read = (k: string) => String(data.get(k) || "");
          const title = read("title").trim(),
            at = utc(start, tz),
            task = read("task");
          if (!title) return E("Enter a title.");
          if (event && utc(end, tz) <= at)
            return E("End must be later than start.");
          if (
            change((x) => {
              if (event) {
                put(x.events, {
                  ...(e || entity(title)),
                  title,
                  start: at,
                  end: utc(end, tz),
                  task,
                  block: !!read("block"),
                });
                const t = byId(x.tasks, task);
                if (t && !t.done)
                  put(x.tasks, {
                    ...t,
                    scheduled: day(at, tz),
                    status: "Scheduled",
                  });
              } else
                put(x.reminders, {
                  ...(r || newRing(title, at)),
                  title,
                  at,
                  anchor: at,
                  condition: task,
                  repeat: read("repeat") as Ring["repeat"],
                  done: false,
                  notified: false,
                });
            }, "Saved " + kind)
          )
            closeEditor();
        }}
      >
        <Field label="Title">
          <input name="title" required defaultValue={record?.title} />
        </Field>
        <Field label={event ? "Start" : "Remind at"}>
          <input
            type="datetime-local"
            required
            value={start}
            onChange={(e) => {
              const v = e.target.value;
              S(v);
              if (v && event) F(local(offset(utc(v, tz), 60), tz));
            }}
          />
        </Field>
        {event ? (
          <>
            <Field label="End">
              <input
                type="datetime-local"
                required
                value={end}
                onChange={(e) => F(e.target.value)}
              />
            </Field>
            <label className="row">
              <input name="block" type="checkbox" defaultChecked={e?.block} />
              Time block
            </label>
          </>
        ) : (
          <Field label="Repeat">
            <select name="repeat" defaultValue={r?.repeat}>
              {["Once", "Daily", "Weekdays", "Weekly", "Monthly"].map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </Field>
        )}
        <Field
          label={event ? "Schedule task" : "Only if this task is still open"}
        >
          <select name="task" defaultValue={e?.task || r?.condition}>
            <option value="">None</option>
            {d.tasks
              .filter(
                (t) => !t.done || t.id === e?.task || t.id === r?.condition,
              )
              .map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
          </select>
        </Field>
        <small>
          {tz} ·{" "}
          {event
            ? "Google Calendar disconnected"
            : "In-app alerts require an open tab. Check Integrations for Telegram delivery."}
        </small>
        {error && <span className="rose">{error}</span>}
        <div className="row">
          {record && (
            <Delete
              label={"Delete " + kind}
              onDelete={() => {
                change(
                  (x) => remove(event ? x.events : x.reminders, record.id),
                  "Deleted",
                );
                closeEditor();
              }}
            />
          )}
          <button className="primary grow">Save {kind}</button>
        </div>
      </form>
    </Modal>
  );
}
