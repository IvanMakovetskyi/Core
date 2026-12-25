import { useState } from "react";
import { Check, Clock, Plus, Minus, Pencil } from "lucide-react";
import { change, useData, useStore, useToday } from "@/services/workspace";
import { type Ring, byId, newRing } from "@/services/model";
import {
  day,
  duration,
  utc,
  range,
  dayLabel,
  shift,
  offset,
} from "@/lib/dates";
import { respond, eligible } from "../operations";
import { wallMinutes } from "../calendar/planner";
import { State } from "@/components/graphite/states";
import { Field } from "@/components/graphite/grain";
import { Paper, useDesk, drag, write } from "@/components/graphite/controls";
import { angle, pointerTime, useSize, useMinute } from "./planner";
import { erase, update, snooze, reminderSheet } from "./reminder";
import { clock } from "./input";
function repeats(r: Ring, v: string, tz: string) {
  const first = day(r.anchor, tz);
  if (v < first) return false;
  return (
    r.repeat === "Daily" ||
    (r.repeat === "Weekdays" && !["Sat", "Sun"].includes(dayLabel(v, "EEE"))) ||
    (r.repeat === "Weekly" && dayLabel(v, "EEE") === dayLabel(first, "EEE")) ||
    (r.repeat === "Monthly" && v.slice(-2) === first.slice(-2))
  );
}
export default function Rings() {
  const d = useData(),
    tz = d.settings.tz,
    today = useToday(),
    now = useMinute(),
    stamp = useStore((s) => s.clock),
    { tab } = useDesk(),
    { ref, bind, w, h } = useSize(),
    [hot, hover] = useState(""),
    [time, set] = useState<number>(),
    [preview, move] = useState<number>(),
    [ghost, hint] = useState<number>(),
    [lane, expand] = useState("");
  const all = d.reminders
      .filter((r) => eligible(d, r))
      .sort((a, b) => a.at.localeCompare(b.at)),
    until = offset(stamp, 1440),
    points = all.filter((r) => r.at <= until),
    lanes = all.filter((r) => r.repeat !== "Once"),
    active = byId(points, hot) || points[0],
    dates = range(today, 28),
    R = 0.44 * Math.min(w * 0.62, h - 60),
    m = (r: Ring) =>
      hot === r.id && preview != null ? preview : wallMinutes(r.at, tz),
    pointMinutes = points.map(m);
  function at(t: number) {
    return utc(shift(today, t < now ? 1 : 0) + "T" + clock(t), tz);
  }
  function relocate(r: Ring, value: number) {
    update(r, at(value), (value < now ? "Tomorrow " : "Today ") + clock(value));
  }
  return (
    <State
      empty={tab ? !lanes.length : !points.length && time == null}
      action={() => write("", "Reminder")}
    >
      <div className={(tab ? "rp7" : "rg7") + " overlay-fill"} ref={bind}>
        {!tab ? (
          <>
            <div
              className="f7"
              onPointerMove={(e) =>
                hint(pointerTime(e, e.currentTarget.getBoundingClientRect()))
              }
              onPointerLeave={() => hint(undefined)}
              onClick={(e) => {
                if (e.currentTarget === e.target)
                  set(pointerTime(e, e.currentTarget.getBoundingClientRect()));
              }}
            >
              <Field
                n={9000}
                origin
                part={26}
                k={5}
                fixed
                generate={(i, a, b, c, w, h, t, o) => {
                  const point =
                      i % 3 === 0 && points.length
                        ? points[(i / 3) % points.length]
                        : null,
                    v = point
                      ? pointMinutes[(i / 3) % points.length] +
                        (a - 0.5) * c * (point === active ? 58 : 22)
                      : a * 1440,
                    q = v < 420 || v > 1350,
                    r =
                      R +
                      (b - 0.5) *
                        (point
                          ? (point === active ? 66 : 30) * c
                          : q
                            ? 48
                            : 15);
                  o.x = w / 2 + Math.cos(angle(v)) * r;
                  o.y = h / 2 + Math.sin(angle(v)) * r;
                  o.e = Math.abs(v - now) < 3 ? 1 : 0;
                  o.b = point ? 0.74 : q ? 0.21 : 0.6;
                }}
              />
              {points.map((r) => {
                const a = angle(m(r)),
                  left = w / 2 + Math.cos(a) * R,
                  top = h / 2 + Math.sin(a) * R;
                return (
                  <button
                    key={r.id}
                    className={
                      "pt7 " +
                      (left > w / 2 ? "r " : "l ") +
                      (r === active ? "on" : "")
                    }
                    style={{ left, top }}
                    onClick={() => reminderSheet(r.id)}
                    onPointerEnter={() => hover(r.id)}
                    onPointerLeave={() => {
                      if (preview == null) hover("");
                    }}
                    onFocus={() => hover(r.id)}
                    onKeyDown={(e) => {
                      if (e.key.startsWith("Arrow"))
                        relocate(
                          r,
                          (m(r) + (/Down|Right/.test(e.key) ? 5 : -5) + 1440) %
                            1440,
                        );
                    }}
                    onPointerDown={(e) => {
                      const rect = ref.current!.getBoundingClientRect();
                      drag(
                        e,
                        (p) => {
                          hover(r.id);
                          move(pointerTime(p, rect));
                        },
                        (p) => {
                          relocate(r, pointerTime(p, rect));
                          move(undefined);
                        },
                      );
                    }}
                  >
                    <span>
                      {r.title}
                      <small>{clock(m(r))}</small>
                    </span>
                  </button>
                );
              })}
              {ghost != null && !hot && (
                <span
                  className="gh7"
                  style={{
                    opacity: 1,
                    left: w / 2 + Math.cos(angle(ghost)) * (R - 42),
                    top: h / 2 + Math.sin(angle(ghost)) * (R - 42),
                  }}
                >
                  {clock(ghost)}
                </span>
              )}
            </div>
            {time != null ? (
              <form
                className="hub7"
                onSubmit={(e) => {
                  e.preventDefault();
                  const title = String(
                    new FormData(e.currentTarget).get("title"),
                  ).trim();
                  if (
                    title &&
                    change(
                      (x) => x.reminders.unshift(newRing(title, at(time))),
                      "Reminder set",
                    )
                  )
                    set(undefined);
                }}
              >
                <h1>Remind me to</h1>
                <b>{clock(time)}</b>
                <input
                  autoFocus
                  name="title"
                  aria-label="Remind me to"
                  onKeyDown={(e) => {
                    if (e.key === "Escape") set(undefined);
                  }}
                />
                <Paper>Set it</Paper>
              </form>
            ) : (
              active && (
                <div className="hub7">
                  <h1>{active.title}</h1>
                  <b>
                    {preview != null
                      ? clock(preview)
                      : active.at <= stamp
                        ? "Due"
                        : duration(
                            (Date.parse(active.at) - Date.parse(stamp)) / 60000,
                          )}
                  </b>
                  <span className="a-m">
                    {dayLabel(day(active.at, tz))} {clock(m(active))}
                  </span>
                  <div className="a-f">
                    <button className="a-c pr" onClick={() => respond(active)}>
                      <Check />
                      Done
                    </button>
                    <button className="a-c" onClick={(e) => snooze(e, active)}>
                      <Clock />
                      Snooze
                    </button>
                    <button
                      className="a-c"
                      onClick={() => reminderSheet(active.id)}
                    >
                      <Pencil />
                      Edit
                    </button>
                  </div>
                </div>
              )
            )}
          </>
        ) : (
          <>
            <div className="hs7">
              {[0, 7, 14, 21].map((i) => (
                <span key={i} style={{ left: ((i + 0.5) / 28) * 100 + "%" }}>
                  {i ? dayLabel(dates[i], "d MMM") : "Today"}
                </span>
              ))}
            </div>
            <div className="ln7 a-sc">
              {lanes.map((r) => {
                const days = dates
                  .map((v, i) => (repeats(r, v, tz) ? i : -1))
                  .filter((i) => i >= 0);
                return (
                  <section
                    key={r.id}
                    className={"la7 " + (r.id === lane ? "op" : "")}
                  >
                    <button onClick={() => expand(lane === r.id ? "" : r.id)}>
                      {r.title}
                      <small>
                        {r.repeat}, {clock(m(r))}
                      </small>
                    </button>
                    <div className="tr">
                      <Field
                        n={1200}
                        fixed
                        generate={(i, a, b, c, w, h, t, o) => {
                          if (!days.length) return;
                          const j = days[i % days.length];
                          o.x = ((j + 0.5 + (a - 0.5) * c) * w) / 28;
                          o.y = h / 2 + (b - 0.5) * 28 * c;
                          o.b = 0.65;
                          o.e = Number(j === 0);
                        }}
                      />
                    </div>
                    <span className="kp">{days.length} planned</span>
                    <div className="ed7" inert={lane !== r.id}>
                      <div>
                        <div className="in7">
                          <button
                            className="a-c"
                            title="Earlier"
                            onClick={() => update(r, offset(r.at, -15))}
                          >
                            <Minus />
                          </button>
                          {clock(m(r))}
                          <button
                            className="a-c"
                            title="Later"
                            onClick={() => update(r, offset(r.at, 15))}
                          >
                            <Plus />
                          </button>
                          <button
                            className="a-c"
                            onClick={() => reminderSheet(r.id)}
                          >
                            Edit
                          </button>
                          <button className="a-c" onClick={() => respond(r)}>
                            Done
                          </button>
                          <button className="a-c" onClick={() => erase(r)}>
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </section>
                );
              })}
            </div>
          </>
        )}
        <div className="tp7">
          <p className="a-m sm7">
            The next 24 hours. The dim part is quiet time.
          </p>
          <Paper onClick={() => write("", "Reminder")}>
            <Plus />
            New reminder
          </Paper>
        </div>
      </div>
    </State>
  );
}
