import { type MouseEvent } from "react";
import { type Ring, byId, put, remove } from "@/services/model";
import { change, useStore, useData } from "@/services/workspace";
import { day, local, utc, shift } from "@/lib/dates";
import { respond } from "../operations";
import {
  Line,
  Title,
  menu,
  closeSheet,
  openSheet,
} from "@/components/graphite/controls";
export function update(r: Ring, at: string, label = "Time changed") {
  change(
    (d) => put(d.reminders, { ...r, at, anchor: at, notified: false }),
    label,
  );
}
export function erase(r: Ring) {
  if (confirm("Delete " + r.title + "?")) {
    change((d) => remove(d.reminders, r.id), "Deleted " + r.title);
    closeSheet();
  }
}
export function snooze(e: MouseEvent, r: Ring) {
  const s = useStore.getState(),
    tz = s.data!.settings.tz,
    date = day(s.clock, tz);
  menu(e, [
    ["10 minutes", () => respond(r, 10)],
    ["1 hour", () => respond(r, 60)],
    ["This evening", () => update(r, utc(date + "T19:00", tz))],
    [
      "Tomorrow",
      () => update(r, utc(shift(date, 1) + "T" + local(r.at, tz, "HH:mm"), tz)),
    ],
  ]);
}
export function reminderSheet(id: string) {
  openSheet(<Reminder id={id} />);
}
function Reminder({ id }: { id: string }) {
  const d = useData(),
    r = byId(d.reminders, id);
  if (!r) return null;
  return (
    <>
      <p className="a-m">Reminder</p>
      <Title
        value={r.title}
        save={(title) =>
          change((x) => put(x.reminders, { ...r, title }), "Renamed reminder")
        }
      />
      <input
        className="a-w"
        aria-label="When"
        type="datetime-local"
        value={local(r.at, d.settings.tz)}
        onChange={(e) =>
          e.target.value && update(r, utc(e.target.value, d.settings.tz))
        }
      />
      <Line
        label="How often"
        value={r.repeat}
        items={newRingChoices.map((repeat) => [
          repeat,
          () =>
            change((x) => put(x.reminders, { ...r, repeat }), "Repeat changed"),
        ])}
      />
      <div className="a-f">
        <button
          className="a-c pr"
          onClick={() => {
            respond(r);
            closeSheet();
          }}
        >
          Done
        </button>
        <button className="a-c" onClick={(e) => snooze(e, r)}>
          Snooze
        </button>
        <button className="a-c" onClick={() => erase(r)}>
          Delete
        </button>
      </div>
      <Line
        label="Only if unfinished"
        value={byId(d.tasks, r.condition)?.title || "Any time"}
        items={[
          [
            "Any time",
            () =>
              change(
                (x) => put(x.reminders, { ...r, condition: "" }),
                "Condition cleared",
              ),
          ],
          ...d.tasks
            .filter((t) => !t.done)
            .map((t): [string, () => void] => [
              t.title,
              () =>
                change(
                  (x) => put(x.reminders, { ...r, condition: t.id }),
                  "Condition changed",
                ),
            ]),
        ]}
      />
    </>
  );
}
const newRingChoices: Ring["repeat"][] = [
  "Once",
  "Daily",
  "Weekdays",
  "Weekly",
  "Monthly",
];
