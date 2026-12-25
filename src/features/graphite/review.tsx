import { useMemo, useState } from "react";
import {
  ChevronUp,
  Maximize,
  ArrowRight,
  ArrowLeft,
  MessageCircle,
} from "lucide-react";
import { create } from "zustand";
import { useToday, useData, notify, change } from "@/services/workspace";
import { newNote, entity } from "@/services/model";
import { minutes, saveTask } from "../operations";
import {
  day,
  dayLabel,
  duration,
  money,
  shift,
  range,
  local,
} from "@/lib/dates";
import type { Data } from "@/services/model";
import {
  startTimer,
  View,
  Switch,
  useKey,
  menu,
  carry,
  useDesk,
  useWeek,
  Paper,
} from "@/components/graphite/controls";
import { Field, Grain, clamp } from "@/components/graphite/grain";
import { State } from "@/components/graphite/states";
const labels = ["Focus", "Finished tasks", "Sleep", "Spent", "New notes"],
  compare = ["Last week", "Usual week"],
  steps = ["Look", "Close", "Keep", "Choose", "Plan"];
const useDraft = create<{
  stage: number;
  note: string;
  choices: string[];
  plan: Record<string, string>;
}>(() => ({ stage: 0, note: "", choices: [], plan: {} }));
const names = [
  [
    "Hours of the week",
    "Pace of the month",
    "One day",
    "Focus by hour",
    "The year so far",
  ],
  ["Sleep", "Bedtime", "Wake up", "Walking", "Focus"],
  ["Spending", "Limits", "Income", "Payments", "Balance"],
  ["New notes", "Reading list", "Captures", "Finished tasks", "Focus"],
];
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
// Index each record once. Pointer movement only changes the highlighted day.
function reviewIndex(d: Data) {
  const tz = d.settings.tz;
  const daily = new Map<string, number[]>();
  function row(date: string) {
    let totals = daily.get(date);
    if (!totals) {
      totals = labels.map(() => 0);
      daily.set(date, totals);
    }
    return totals;
  }
  const sessions = d.sessions.map(({ start, minutes }) => {
    const stamp = local(start, tz),
      date = stamp.slice(0, 10);
    row(date)[0] += minutes;
    return { date, hour: Number(stamp.slice(11, 13)), minutes };
  });
  for (const t of d.tasks)
    if (t.done) row(t.done.endsWith("Z") ? day(t.done, tz) : t.done)[1]++;
  for (const h of d.habits ?? []) row(h.id)[2] = (h.sleep || 0) * 60;
  const ledger = new Map<
    string,
    { income: number; net: number; count: number }
  >();
  for (const t of d.transactions) {
    const entry = ledger.get(t.date) ?? { income: 0, net: 0, count: 0 };
    if (t.amount < 0) row(t.date)[3] -= t.amount;
    else entry.income += t.amount;
    entry.net += t.amount;
    entry.count++;
    ledger.set(t.date, entry);
  }
  const due = new Map<string, number>(),
    captures = new Map<string, number>();
  for (const n of d.notes) {
    row(day(n.created, tz))[4]++;
    if (n.due) due.set(n.due, (due.get(n.due) ?? 0) + 1);
  }
  for (const c of d.captures) {
    const date = day(c.created, tz);
    captures.set(date, (captures.get(date) ?? 0) + 1);
  }
  return {
    value: (i: number, date: string) => daily.get(date)?.[i] ?? 0,
    sessions,
    ledger,
    due,
    captures,
  };
}
export default function Review() {
  const { tab, go } = useDesk(),
    d = useData(),
    today = useToday(),
    days = useWeek(today),
    { value, sessions, ledger, due, captures } = useMemo(
      () => reviewIndex(d),
      [d],
    ),
    [measure, set] = useState(0),
    [usual, mode] = useState(0),
    [ask, open] = useState(false),
    [period, span] = useState(4),
    [axis, by] = useState("hour"),
    [hot, hover] = useState(-1),
    [group, select] = useState(0),
    [big, enlarge] = useState(-1),
    { stage, note, choices, plan } = useDraft(),
    update = useDraft.setState;
  const tasks = d.tasks.filter((t) => !t.done),
    week = days.map((v) => shift(v, 7));
  const metrics = labels.map((label, i) => {
    const now = days.map((v) => value(i, v)),
      last = days.map(
        (v) =>
          sum(
            Array.from({ length: usual ? 8 : 1 }, (_, k) =>
              value(i, shift(v, -7 * (k + 1))),
            ),
          ) / (usual ? 8 : 1),
      ),
      a = sum(now),
      b = sum(last);
    return {
      label,
      now,
      last,
      a,
      b,
      format: (v: number) =>
        i === 0 || i === 2
          ? duration(v)
          : i === 3
            ? money(Math.round(v))
            : String(Math.round(v * 10) / 10),
    };
  });
  const m = metrics[measure],
    max = Math.max(...m.now, ...m.last, 1),
    diff = m.now.map((v, i) => Math.abs(v - m.last[i])),
    best = diff.indexOf(Math.max(...diff));
  function finish() {
    if (stage < 4) {
      update({ stage: stage + 1 });
      return;
    }
    if (
      change((x) => {
        for (const t of tasks) {
          const dest = plan[t.id];
          if (!dest) continue;
          const scheduled = dest === "Later" || dest === "Let go" ? "" : dest;
          saveTask(x, {
            ...t,
            scheduled,
            status: scheduled ? "Scheduled" : "Later",
            timePrefix: scheduled ? t.timePrefix : "",
          });
        }
        if (note.trim())
          x.notes.unshift({
            ...newNote("Week of " + dayLabel(days[0])),
            body: note,
          });
        x.reviews.unshift({
          ...entity("Week of " + days[0]),
          text: note,
          planned: choices.length,
        });
      }, "Review saved. See you on Sunday.")
    ) {
      update({ stage: 0, note: "", plan: {}, choices: [] });
      go(0);
    }
  }
  useKey((e) => {
    if (e.key === "Escape") {
      open(false);
      enlarge(-1);
    }
    if (tab === 1 && e.key === "Enter" && e.target === document.body) finish();
  });
  const assign = (id: string, v: string) =>
    update({ plan: { ...plan, [id]: v } });
  const hours = useMemo(() => {
    const bins = Array<number>(24).fill(0),
      cutoff = shift(today, 1 - period * 7);
    for (const s of sessions) if (s.date >= cutoff) bins[s.hour] += s.minutes;
    return bins;
  }, [today, period, sessions]);
  const answers =
    axis === "hour"
      ? hours
      : range(shift(today, 1 - period * 7), period * 7).map((v) =>
          value(measure, v),
        );
  const month = range(today.slice(0, 8) + "01", +today.slice(-2)),
    moneyDays = month.map((v) => value(3, v));
  const wall = [
    [
      m.now,
      moneyDays,
      days.map((v) => value(0, v)),
      hours,
      month.map((v) => value(1, v)),
    ],
    [
      metrics[2].now,
      days.map(
        (v) =>
          Number(d.habits?.find((h) => h.id === v)?.bedtime?.split(":")[0]) ||
          0,
      ),
      days.map(
        (v) =>
          Number(d.habits?.find((h) => h.id === v)?.wake?.split(":")[0]) || 0,
      ),
      days.map((v) => Number(!!d.habits?.find((h) => h.id === v)?.walking)),
      metrics[0].now,
    ],
    [
      moneyDays,
      d.budgets.map((v) => v.amount),
      days.map((v) => ledger.get(v)?.income ?? 0),
      days.map((v) => ledger.get(v)?.count ?? 0),
      days.map((v) => Math.abs(ledger.get(v)?.net ?? 0)),
    ],
    [
      metrics[4].now,
      days.map((v) => due.get(v) ?? 0),
      days.map((v) => captures.get(v) ?? 0),
      metrics[1].now,
      metrics[0].now,
    ],
  ][group];
  return (
    <State
      empty={!tab && !metrics.some((v) => v.a || v.b)}
      action={() => (tab === 0 ? startTimer() : go(1))}
    >
      {!tab ? (
        <View>
          <div className={ask ? "up6" : ""}>
            <div className="a6">
              <View
                num={2}
                mid={<Switch items={compare} index={usual} onChange={mode} />}
              >
                <div className="ls3">
                  {metrics.map(({ label, a, b, format }, i) => (
                    <button
                      className="q3"
                      key={label}
                      aria-pressed={measure === i}
                      onClick={() => set(i)}
                    >
                      <b>{label}</b>
                      <em>
                        {b && a
                          ? (a > b ? "+" : "") +
                            Math.round((a / b - 1) * 100) +
                            "%"
                          : ""}
                      </em>
                      <span style={{ gridColumn: "1/3" }}>
                        {a ? format(a) : "Not measured"}
                        {b ? ", before " + format(b) : ""}
                      </span>
                      <Grain v={a / Math.max(a, b, 1)} />
                    </button>
                  ))}
                  <Field n={2500} />
                </div>
                <div className="hd3b">
                  <div>
                    <h1 className="a-h">{m.label}</h1>
                    <p>
                      {m.b && m.a
                        ? "The biggest change was " +
                          dayLabel(days[best], "EEEE") +
                          "."
                        : "Not enough data to compare."}
                    </p>
                  </div>
                </div>
                <div
                  className="mr3b"
                  role="slider"
                  tabIndex={0}
                  aria-label={m.label}
                  aria-valuenow={hot + 1}
                  onPointerMove={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    hover(
                      clamp(
                        Math.floor(((e.clientX - r.left) * 7) / r.width),
                        0,
                        6,
                      ),
                    );
                  }}
                  onPointerLeave={() => hover(-1)}
                  onKeyDown={(e) =>
                    hover(clamp(hot + (e.key === "ArrowLeft" ? -1 : 1), 0, 6))
                  }
                >
                  <span className="sd3b">This week</span>
                  <span className="sd3b" style={{ bottom: 0 }}>
                    {compare[usual]}
                  </span>
                  <Field
                    n={8600}
                    origin
                    part={26}
                    fixed
                    generate={(i, a, b, c, w, h, t, o) => {
                      const k = i % 7,
                        up = i % 2 === 0;
                      o.x = (w * (k + 0.12 + a * 0.76)) / 7;
                      o.y =
                        h *
                        (0.5 +
                          (((up ? -1 : 1) * b * (up ? m.now : m.last)[k]) /
                            max) *
                            0.43);
                      o.b = k === hot ? 0.96 : up ? 0.68 : 0.35;
                    }}
                  />
                  {hot >= 0 && (
                    <div
                      className="rd3c"
                      style={{
                        opacity: 1,
                        left: (100 * (hot + 0.5)) / 7 + "%",
                        top: "48%",
                      }}
                    >
                      {m.format(m.now[hot])}, before {m.format(m.last[hot])}
                    </div>
                  )}
                </div>
                <div className="dx3">
                  {days.map((v) => (
                    <span key={v}>{dayLabel(v, "EEE")}</span>
                  ))}
                </div>
              </View>
            </div>
            <section className="b6">
              <button onClick={() => open(!ask)}>
                <MessageCircle />
                <b>Ask it</b>
                <span>
                  How does {labels[measure].toLowerCase()} change by {axis} over{" "}
                  {period} weeks?
                </span>
                <ChevronUp />
              </button>
              <div className="in6" style={{ padding: 34 }}>
                {ask && (
                  <>
                    <div className="a-t">
                      How does{" "}
                      <button
                        className="a-lk"
                        onClick={(e) =>
                          menu(
                            e,
                            labels.map((l, i) => [
                              l,
                              () => {
                                set(i);
                                if (i) by("day");
                              },
                            ]),
                          )
                        }
                      >
                        {labels[measure]}
                      </button>{" "}
                      change by{" "}
                      <button
                        className="a-lk"
                        onClick={(e) =>
                          menu(
                            e,
                            (measure ? ["day"] : ["hour", "day"]).map((v) => [
                              v,
                              () => by(v),
                            ]),
                          )
                        }
                      >
                        {axis}
                      </button>{" "}
                      over{" "}
                      <button
                        className="a-lk"
                        onClick={(e) =>
                          menu(
                            e,
                            [1, 2, 4, 8].map((v) => [
                              v + " weeks",
                              () => span(v),
                            ]),
                          )
                        }
                      >
                        {period} weeks
                      </button>
                      ?
                    </div>
                    <Grain
                      kind="bars"
                      style={{ height: "70%" }}
                      p={answers.map((v) => v / Math.max(1, ...answers))}
                    />
                    <Field n={8200} />
                    <p>
                      Highest {axis} · {m.format(Math.max(...answers))}
                    </p>
                  </>
                )}
              </div>
            </section>
          </div>
        </View>
      ) : tab === 1 ? (
        <View num={3} mid={<span className="a-m">About eight minutes</span>}>
          <div className="pr5b">
            {steps.map((s, i) => (
              <button
                key={s}
                aria-current={stage === i ? true : undefined}
                onClick={() => update({ stage: i })}
              >
                {s}
                <Grain v={i <= stage ? 1 : 0} />
              </button>
            ))}
            <Field n={1700} />
          </div>
          <div className="st5b">
            <div key={stage}>
              {stage === 0 ? (
                <>
                  <h1 className="a-h">This was your week</h1>
                  <p>
                    {duration(metrics[0].a)} of focus, {metrics[1].a} tasks,{" "}
                    {money(metrics[3].a)} spent.
                  </p>
                  <Grain
                    className="wg5"
                    kind="bars"
                    p={metrics[0].now.map(
                      (v) => v / Math.max(...metrics[0].now, 1),
                    )}
                  />
                  <Field n={6000} />
                </>
              ) : stage === 1 ? (
                <>
                  <h1 className="a-h">What stayed open</h1>
                  <div className="op5 a-sc">
                    {tasks.map((t) => (
                      <div className="a-r" key={t.id}>
                        <span
                          style={
                            plan[t.id] === "Let go"
                              ? { opacity: 0.4, textDecoration: "line-through" }
                              : {}
                          }
                        >
                          {t.title}
                        </span>
                        <div className="a-f">
                          {["Next week", "Later", "Let go"].map((s, i) => (
                            <button
                              className="a-c"
                              key={s}
                              aria-pressed={plan[t.id] === (i ? s : week[0])}
                              onClick={() => assign(t.id, i ? s : week[0])}
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : stage === 2 ? (
                <>
                  <h1 className="a-h">One thing worth keeping</h1>
                  <textarea
                    className="a-w"
                    value={note}
                    placeholder="Write a note"
                    onChange={(e) => update({ note: e.target.value })}
                  />
                </>
              ) : stage === 3 ? (
                <>
                  <h1 className="a-h">Choose three things</h1>
                  <div className="ch5b a-sc">
                    {tasks
                      .filter((t) => plan[t.id] !== "Let go")
                      .map((t) => (
                        <button
                          key={t.id}
                          aria-pressed={choices.includes(t.id)}
                          onClick={() =>
                            choices.includes(t.id)
                              ? update({
                                  choices: choices.filter((v) => v !== t.id),
                                })
                              : choices.length === 3
                                ? notify(
                                    "Three is enough. Take one away first.",
                                  )
                                : update({ choices: [...choices, t.id] })
                          }
                        >
                          {t.title}
                        </button>
                      ))}
                  </div>
                </>
              ) : (
                <div className="wk0">
                  <div className="tr0">
                    {tasks
                      .filter((t) => choices.includes(t.id))
                      .map((t) => (
                        <button
                          className="pl0"
                          key={t.id}
                          onPointerDown={(e) =>
                            carry(e, (v) => assign(t.id, v))
                          }
                          onClick={(e) =>
                            menu(
                              e,
                              week.map((v) => [
                                dayLabel(v),
                                () => assign(t.id, v),
                              ]),
                            )
                          }
                        >
                          {t.title}
                        </button>
                      ))}
                    <button
                      className="a-c"
                      onClick={() => {
                        const sorted = week.toSorted(
                          (a, b) =>
                            minutes(tasks.filter((t) => t.scheduled === a)) -
                            minutes(tasks.filter((t) => t.scheduled === b)),
                        );
                        update({
                          plan: {
                            ...plan,
                            ...Object.fromEntries(
                              choices.map((id, i) => [id, sorted[i]]),
                            ),
                          },
                        });
                      }}
                    >
                      Find the empty days
                    </button>
                    <button
                      className="a-c"
                      onClick={() => update({ plan: {} })}
                    >
                      Start over
                    </button>
                  </div>
                  <div className="dy0">
                    {week.map((v) => (
                      <div key={v} data-drop={v} className="dz0">
                        {dayLabel(v, "EEE d")}
                        {tasks
                          .filter((t) => (plan[t.id] || t.scheduled) === v)
                          .map((t) => (
                            <p key={t.id}>{t.title}</p>
                          ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="nv5">
            <button
              className="a-c"
              disabled={!stage}
              onClick={() => update({ stage: stage - 1 })}
            >
              <ArrowLeft />
              Back
            </button>
            <Paper onClick={finish}>
              {stage === 4 ? "Begin the week" : "Go on"}
              <ArrowRight />
            </Paper>
          </div>
        </View>
      ) : (
        <View
          num={4}
          mid={
            <Switch
              items={["Time", "Energy", "Money", "Mind"]}
              index={group}
              onChange={select}
            />
          }
        >
          <div className={"w2 " + (big >= 0 ? "big2" : "")}>
            {names[group].map((name, i) => (
              <section
                key={name}
                className={"b2w " + (big === i ? "up2w" : "")}
              >
                <button onClick={() => enlarge(big === i ? -1 : i)}>
                  {name}
                  <Maximize />
                </button>
                <div className="bx2">
                  {sum(wall[i]) ? (
                    <>
                      <Grain
                        kind={i === 1 ? "path" : i === 2 ? "ring" : "bars"}
                        v={i === 2 ? clamp(sum(wall[i]) / 1440) : 1}
                        style={{ height: "92%" }}
                        p={wall[i].map((v) => v / Math.max(...wall[i], 1))}
                      />
                      <Field n={i ? 2400 : 5100} />
                    </>
                  ) : (
                    "Not measured"
                  )}
                </div>
              </section>
            ))}
          </div>
        </View>
      )}
    </State>
  );
}
