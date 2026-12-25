import { useState, type MouseEvent } from "react";

import {
  ArrowUpRight,
  Check,
  Circle,
  Ellipsis,
  Play,
  Plus,
  CalendarDays,
  Clock3,
  Trash2,
} from "lucide-react";
import { useData, useToday, change } from "@/services/workspace";
import {
  byId,
  newTask,
  newNote,
  remove,
  entity,
  minuteLabel,
  taskTimes,
  type Task,
  type Data,
} from "@/services/model";
import {
  saveTask,
  toggle,
  blocked,
  minutes,
  available,
  quadrant,
  urgent,
} from "../operations";
import { dayLabel, duration, range } from "@/lib/dates";
import { Field, Grain, clamp } from "@/components/graphite/grain";
import { State } from "@/components/graphite/states";
import {
  Line,
  Hold,
  Slider,
  Title,
  Switch,
  Count,
  openSheet,
  closeSheet,
  startTimer,
  menu,
  useDesk,
  View,
  carry,
  useWeek,
  drag,
  write,
} from "@/components/graphite/controls";
import { fileEntry, interpret } from "./input";
import { savePlacement } from "../calendar/placement";
const stages = ["Backlog", "Planned", "Doing", "Waiting", "Done"],
  states: Task["status"][] = [
    "Inbox",
    "Scheduled",
    "Next",
    "Waiting",
    "Completed",
  ];
const stage = (t: Task) => Math.max(0, states.indexOf(t.status));
const project = (d: Data, t: Task) =>
  byId(d.projects, t.project)?.title || t.area;
export const taskSheet = (id: string) => openSheet(<TaskSheet id={id} />);
export function updateTask(t: Task, patch: Partial<Task>, label: string) {
  change((d) => saveTask(d, { ...t, ...patch }), label, t.id);
}
export function later(t: Task) {
  updateTask(
    t,
    { status: "Later", timePrefix: "", scheduled: "" },
    "Moved " + t.title + " to Later",
  );
  closeSheet();
}
export function deleteTask(t: Task) {
  if (confirm("Delete " + t.title + "?")) {
    change((d) => {
      remove(d.tasks, t.id);
      for (const a of d.tasks)
        a.dependencies = a.dependencies.filter((id) => id !== t.id);
      for (const a of d.events) if (a.task === t.id) a.task = "";
    }, "Deleted " + t.title);
    closeSheet();
  }
}
const shiftTask = (t: Task, start: number) =>
  savePlacement(t.id, {
    date: t.scheduled || t.deadline,
    start,
    minutes: t.estimate,
  });
export function taskMenu(e: MouseEvent, t: Task) {
  menu(e, [
    ["Open", () => taskSheet(t.id)],
    ...(t.startsAt
      ? [
          [
            "Ten minutes later",
            () => shiftTask(t, (timeOf(t) + 10) % 1440),
          ] as [string, () => void],
        ]
      : []),
    ["To Later", () => later(t)],
    ["Delete", () => deleteTask(t)],
  ]);
}
function timeOf(t: Task) {
  const [h, m] = (taskTimes(t)[0] || "00:00").split(":");
  return +h * 60 + +m;
}
function TaskSheet({ id }: { id: string }) {
  const d = useData(),
    today = useToday(),
    t = byId(d.tasks, id);
  if (!t) return null;
  const save = (patch: Partial<Task>, label = "Task updated") =>
      updateTask(t, patch, label),
    used = d.sessions
      .filter((s) => s.task === id)
      .reduce((n, s) => n + s.minutes, 0);
  return (
    <>
      <p className="a-m">{project(d, t)}</p>
      <Title
        value={t.title}
        label="Task title"
        save={(title) => save({ title }, "Task renamed")}
      />
      <div className="a-f">
        <button className="a-c pr" onClick={() => startTimer(id)}>
          <Play />
          Focus
        </button>
        <button
          className="a-c"
          onClick={() => {
            toggle(t);
            closeSheet();
          }}
        >
          <Check />
          {t.done ? "Reopen" : "Done"}
        </button>
        <button className="a-c" onClick={() => later(t)}>
          Later
        </button>
        <button
          className="a-c ic"
          aria-label="More"
          onClick={(e) =>
            menu(e, [
              [
                "Make a copy",
                () =>
                  change(
                    (x) =>
                      x.tasks.unshift({
                        ...t,
                        ...entity(t.title + " copy"),
                        sourcePath: undefined,
                      }),
                    "Task copied",
                  ),
              ],
              [
                "Turn into a note",
                () =>
                  change(
                    (x) =>
                      x.notes.unshift({ ...newNote(t.title), body: t.details }),
                    "Note created",
                  ),
              ],

              ["Delete", () => deleteTask(t)],
            ])
          }
        >
          <Ellipsis />
        </button>
      </div>
      <div className="lns">
        <Line
          label="When"
          value={t.scheduled ? dayLabel(t.scheduled) : "No day yet"}
          items={range(today, 14).map((date) => [
            dayLabel(date),
            () => save({ scheduled: date }, dayLabel(date)),
          ])}
        />
        {!t.done && (
          <label className="ln0">
            <span>Start</span>
            <input
              type="time"
              aria-label="Start"
              value={taskTimes(t)[0] || ""}
              onChange={(e) => {
                const v = e.target.value;
                if (v)
                  savePlacement(id, {
                    date: t.scheduled || today,
                    start: e.target.valueAsNumber / 60000,
                    minutes: t.estimate,
                  });
                else save({ timePrefix: "" });
              }}
            />
          </label>
        )}
        <Line
          label="Stage"
          value={stages[stage(t)]}
          items={stages.map((s, i) => [
            s,
            () => save({ status: states[i] }, s),
          ])}
        />
        <Line
          label="Project"
          value={project(d, t)}
          items={[
            ["None", () => save({ project: "" })],
            ...d.projects.map(
              (p) =>
                [p.title, () => save({ project: p.id })] as [
                  string,
                  () => void,
                ],
            ),
          ]}
        />
      </div>
      <div className="a-f">
        <span className="a-g">Length</span>
        {duration(t.estimate)}
      </div>
      <Slider
        label="Length"
        min={5}
        max={240}
        step={5}
        value={t.estimate}
        onChange={(estimate) =>
          save(
            {
              estimate,
              timePrefix: t.timePrefix ? minuteLabel(timeOf(t)) + " " : "",
            },
            "Length changed",
          )
        }
      />
      <p className="a-m">{duration(used)} used so far</p>
      <Line
        label="Waits for"
        value={
          t.dependencies.map((k) => byId(d.tasks, k)?.title).join(", ") ||
          "Nothing"
        }
        items={[
          ["Nothing", () => save({ dependencies: [] })],
          ...d.tasks
            .filter((a) => a !== t && !a.done)
            .map(
              (a) =>
                [a.title, () => save({ dependencies: [a.id] })] as [
                  string,
                  () => void,
                ],
            ),
        ]}
      />
      <label className="ln0">
        Deadline
        <input
          type="date"
          value={t.deadline}
          onChange={(e) => save({ deadline: e.target.value })}
        />
      </label>
      <textarea
        className="a-w"
        aria-label="Task details"
        placeholder="Details"
        rows={3}
        key={t.details}
        defaultValue={t.details}
        onBlur={(e) => {
          if (t.details !== e.target.value) save({ details: e.target.value });
        }}
      />
      <h3>Parts</h3>
      <div>
        {t.subtasks.map((s, i) => (
          <button
            key={i}
            className="a-r"
            aria-pressed={s.done}
            onClick={() =>
              save({
                subtasks: t.subtasks.map((a, j) =>
                  j === i ? { ...a, done: !a.done } : a,
                ),
              })
            }
          >
            {s.done ? <Check /> : <Circle />}
            {s.title}
          </button>
        ))}
      </div>
      <input
        className="a-w"
        placeholder="Add a part"
        onKeyDown={(e) => {
          const title = e.currentTarget.value.trim();
          if (e.key === "Enter" && title) {
            save({ subtasks: [...t.subtasks, { title, done: false }] });
            e.currentTarget.value = "";
          }
        }}
      />
      <div className="a-f">
        <button className="a-c" onClick={() => deleteTask(t)}>
          <Trash2 />
          Delete
        </button>
      </div>
    </>
  );
}
export function TaskActions({ task: t }: { task: Task }) {
  return (
    <span className="ta">
      <button title="Change time" onClick={() => taskSheet(t.id)}>
        <Clock3 />
      </button>
      <button title="Later" onClick={() => later(t)}>
        <CalendarDays />
      </button>
      <button title="Delete" onClick={() => deleteTask(t)}>
        <Trash2 />
      </button>
    </span>
  );
}
export default function Tasking() {
  const d = useData(),
    today = useToday(),
    days = useWeek(today),
    { tab, go } = useDesk(),
    [filter, set] = useState(0),
    [id, pick] = useState(""),
    [hover, over] = useState(""),
    [adding, add] = useState(-1);
  const projects = ["All", ...d.projects.map((p) => p.title)],
    list = d.tasks.filter(
      (t) =>
        !(tab === 1 || tab === 3) ||
        !filter ||
        t.project === d.projects[filter - 1]?.id,
    );
  const open = list.filter((t) => !t.done),
    rows = list
      .filter((t) => t.scheduled === today)
      .sort((a, b) => Number(!!a.done) - Number(!!b.done)),
    remaining = rows.filter((t) => !t.done);
  const score = (t: Task) =>
      Number(t.important) * 1.15 +
      Number(urgent(t, today)) -
      Number(blocked(d, t)),
    ranked = open.toSorted((a, b) => score(b) - score(a)),
    best = byId(ranked, id) || ranked[0],
    shelf = open.filter((t) => !t.scheduled);
  const load = (date: string) =>
    minutes(open.filter((t) => t.scheduled === date));
  const mid = (
    <Switch items={projects} index={filter} onChange={set} label="Project" />
  );
  function dayMove(t: Task, date: string) {
    updateTask(
      t,
      { scheduled: date, status: date ? "Scheduled" : "Inbox" },
      date ? dayLabel(date) : "Back on shelf",
    );
  }
  function card(t: Task, board = false) {
    const choices = board ? stages : [...days, "Shelf"],
      i = board ? stage(t) : t.scheduled ? days.indexOf(t.scheduled) : 7;
    const move = (j: number) =>
      board
        ? updateTask(
            t,
            { status: states[j] },
            t.title + " moved to " + stages[j],
          )
        : dayMove(t, days[j] || "");
    const used = d.sessions
      .filter((s) => s.task === t.id)
      .reduce((sum, s) => sum + s.minutes, 0);
    return (
      <button
        data-record={t.id}
        className={(board ? "k2" : "k4") + " a-dr"}
        key={t.id}
        onClick={() => taskSheet(t.id)}
        onPointerDown={(e) => carry(e, (target) => move(+target), over)}
        onKeyDown={(e) => {
          if (e.shiftKey && e.key.startsWith("Arrow")) {
            e.preventDefault();
            move(
              clamp(
                i + (/Left|Up/.test(e.key) ? -1 : 1),
                0,
                choices.length - 1,
              ),
            );
          }
        }}
        onContextMenu={(e) =>
          menu(
            e,
            choices.map((v, j) => [
              "Move to " + (board || j === 7 ? v : dayLabel(v)),
              () => move(j),
            ]),
          )
        }
      >
        {t.title}
        {board ? (
          <>
            {!!used && <Grain v={clamp(used / t.estimate)} />}
            <p>
              <span>{project(d, t)}</span>
              <span>
                {t.done && used
                  ? "took " + duration(used)
                  : blocked(d, t) || stage(t) === 3
                    ? "waits"
                    : duration(t.estimate)}
              </span>
            </p>
          </>
        ) : (
          <small>{duration(t.estimate)}</small>
        )}
      </button>
    );
  }
  function position(t: Task, small = false) {
    const q = quadrant(t, today),
      others = ranked.filter((a) => quadrant(a, today) === q),
      j = others.indexOf(t),
      cols = Math.ceil(Math.sqrt(others.length)),
      rowCount = Math.ceil(others.length / cols);
    return {
      left: (q % 2 ? 0 : 50) + (((j % cols) + 0.5) * 50) / cols + "%",
      top:
        (q > 1 ? 50 : 0) +
        (small ? 5 : 7) +
        ((Math.floor(j / cols) + 0.5) * (small ? 40 : 36)) / rowCount +
        "%",
    };
  }
  const weigh = (t: Task, q: number) =>
    updateTask(
      t,
      { important: q < 2, urgency: q % 2 ? "Normal" : "Urgent" },
      "Priority changed",
    );
  const free = Math.max(
    0,
    available(d, today) - minutes(remaining.filter((t) => !t.startsAt)),
  );
  return (
    <State
      empty={![rows.length, open.length, open.length, list.length][tab]}
      action={() => write("", "Task")}
    >
      {tab === 0 ? (
        <View>
          <div className="o">
            <section className="td a-sl">
              <h1 className="a-h">
                <Count value={remaining.length} /> left today
              </h1>
              <p>
                {duration(minutes(remaining))} of work, and {duration(free)}{" "}
                free until the evening.
              </p>
              <div className="a-g a-sc tl">
                {rows.map((t) => (
                  <Hold
                    data-record={t.id}
                    className={"tr " + (t.done ? "fi" : "")}
                    key={t.id}
                    onOpen={() => taskSheet(t.id)}
                    onFinish={() => toggle(t)}
                    onContextMenu={(e) => taskMenu(e, t)}
                  >
                    {t.done ? <Check /> : <Circle />}
                    <span>
                      {t.title}
                      <small>
                        {project(d, t)}
                        {blocked(d, t) ? ", waits" : ""}
                        {t.subtasks.length
                          ? ", " +
                            t.subtasks.filter((s) => s.done).length +
                            " of " +
                            t.subtasks.length +
                            " parts"
                          : ""}
                      </small>
                    </span>
                    <Grain v={clamp(t.estimate / 120)} />
                    <em>{duration(t.estimate)}</em>
                  </Hold>
                ))}
              </div>
              <input
                className="a-w"
                placeholder="Add to today: call the bank 10m"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && e.currentTarget.value.trim()) {
                    const p = interpret(e.currentTarget.value, d, "Task");
                    if (!/\bat\b|:/.test(e.currentTarget.value)) p.m = null;
                    if (change((x) => fileEntry(x, p), "Added " + p.title))
                      e.currentTarget.value = "";
                  }
                }}
              />
              <Field n={2100} />
            </section>
            <section className="bx a-sl">
              <header>
                This week
                <button title="Week" onClick={() => go(2)}>
                  <ArrowUpRight />
                </button>
              </header>
              <div className="wk">
                {days.map((date) => (
                  <button
                    key={date}
                    onClick={() => go(2)}
                    className={date === today ? "nw" : ""}
                  >
                    {dayLabel(date, "EEE")}
                    <Grain kind="vess" v={clamp(load(date) / 480)} />
                    <b>{duration(load(date))}</b>
                  </button>
                ))}
              </div>
              <Field n={3500} />
            </section>
            <section className="bx a-sl">
              <header>
                What matters most
                <button title="Priorities" onClick={() => go(1)}>
                  <ArrowUpRight />
                </button>
              </header>
              <div className="pl">
                <i
                  className="cr"
                  style={{ top: "50%", width: "100%", height: 1 }}
                />
                <i
                  className="cr"
                  style={{ left: "50%", height: "100%", width: 1 }}
                />
                {ranked.map((t) => (
                  <button
                    key={t.id}
                    className={
                      (urgent(t, today) ? "l " : "") + (t === best ? "tp" : "")
                    }
                    style={position(t, true)}
                    onClick={() => {
                      pick(t.id);
                      go(1);
                    }}
                  >
                    <Grain kind="blob" style={{ height: 44 }} />
                    <span>{t.title}</span>
                  </button>
                ))}
              </div>
              <Field n={2300} />
            </section>
            <section className="stg a-sl">
              {stages.map((s, i) => {
                const tasks = list.filter((t) => stage(t) === i);
                return (
                  <button key={s} onClick={() => go(3)}>
                    {s}
                    <b>{tasks.length}</b>
                    <Grain kind="dust" v={clamp(minutes(tasks) / 480)} />
                  </button>
                );
              })}
              <Field n={1800} />
            </section>
          </div>
        </View>
      ) : tab === 1 && best ? (
        <View mid={mid}>
          <div className="pl3">
            {["Do now", "Plan it", "Hand over", "Let go"].map((label, i) => (
              <span
                className="q3"
                key={label}
                style={{
                  [i % 2 ? "left" : "right"]: 0,
                  [i < 2 ? "top" : "bottom"]: 0,
                }}
              >
                {label}
              </span>
            ))}
            <Grain className="hz3" kind="line" />
            <i className="vz3" style={{ background: "#ffffff16", width: 1 }} />
            {ranked.map((t) => (
              <button
                key={t.id}
                className={"d3 a-dr " + (best === t ? "on" : "")}
                style={position(t)}
                onClick={() => pick(t.id)}
                onDoubleClick={() => taskSheet(t.id)}
                onKeyDown={(e) => {
                  if (e.key.startsWith("Arrow")) {
                    const q = quadrant(t, today);
                    weigh(
                      t,
                      e.key === "ArrowLeft"
                        ? q | 1
                        : e.key === "ArrowRight"
                          ? q & 2
                          : e.key === "ArrowUp"
                            ? q & 1
                            : q | 2,
                    );
                  }
                }}
                onContextMenu={(e) =>
                  menu(
                    e,
                    ["Do now", "Plan it", "Hand over", "Let go"].map((n, i) => [
                      n,
                      () => weigh(t, i),
                    ]),
                  )
                }
                onPointerDown={(e) => {
                  const el = e.currentTarget,
                    r = el.parentElement!.getBoundingClientRect();
                  drag(
                    e,
                    (p) => {
                      el.style.left = p.clientX - r.x + "px";
                      el.style.top = p.clientY - r.y + "px";
                    },
                    (p) => {
                      Object.assign(el.style, position(t));
                      weigh(
                        t,
                        Number(p.clientX < r.x + r.width / 2) +
                          2 * Number(p.clientY > r.y + r.height / 2),
                      );
                      pick(t.id);
                    },
                  );
                }}
              >
                {t.title}
                <Grain kind="blob" style={{ width: 120, height: 120 }} />
              </button>
            ))}
            <Field n={4400} style={{ zIndex: 0 }} />
          </div>
          <span className="ax3" style={{ left: 64, bottom: 20 }}>
            Can wait
          </span>
          <span className="ax3" style={{ right: 392, bottom: 20 }}>
            Urgent
          </span>
          <aside className="sd3 a-sl">
            <p className="a-m">Best next</p>
            <button className="a-t" onClick={() => taskSheet(best.id)}>
              {best.title}
            </button>
            <div className="a-g a-sc">
              {ranked
                .filter((t) => t !== best)
                .slice(0, 6)
                .map((t) => (
                  <button className="a-r" key={t.id} onClick={() => pick(t.id)}>
                    <span>{t.title}</span>
                    <small>{duration(t.estimate)}</small>
                  </button>
                ))}
            </div>
            <p className="a-m">
              {best.title}{" "}
              {blocked(d, best)
                ? "waits for another task"
                : best.important
                  ? "is important"
                  : "is open"}
              {urgent(best, today) ? " and urgent" : ""}.
            </p>
            <div className="a-f">
              <button className="a-c pr" onClick={() => startTimer(best.id)}>
                Start it
              </button>
              <button
                className="a-c"
                onClick={(e) =>
                  menu(
                    e,
                    days.map((date) => [
                      dayLabel(date),
                      () => dayMove(best, date),
                    ]),
                  )
                }
              >
                Put on a day
              </button>
            </div>
          </aside>
        </View>
      ) : tab === 2 ? (
        <View
          left={
            <span className="a-m">
              {duration(days.reduce((n, date) => n + load(date), 0))} planned
              this week.
            </span>
          }
        >
          <div className="w4">
            {days.map((date, i) => (
              <section
                className={
                  "dd4 a-sk " +
                  (date === today ? "td " : "") +
                  (load(date) > 360 ? "fu" : "")
                }
                key={date}
                data-drop={i}
              >
                <header>
                  {date === today ? "Today" : dayLabel(date, "EEE")}
                  <small>{duration(load(date))}</small>
                </header>
                <Grain
                  kind="vess"
                  v={clamp(load(date) / 480 + (hover === String(i) ? 0.1 : 0))}
                />
                <span className="cp4" style={{ top: "30%" }} />
                <div className="cs4 a-sc">
                  {open.filter((t) => t.scheduled === date).map((t) => card(t))}
                </div>
              </section>
            ))}
            <Field n={6800} />
          </div>
          <section className="sh4 a-sl a-sc" data-drop="7">
            <header>
              <span className="a-t">No day yet</span>
              <span className="a-g" />
              <button
                className="a-c"
                disabled={!shelf.length}
                onClick={() =>
                  change((x) => {
                    const loads = days.map(load);
                    for (const t of shelf) {
                      const options = days.filter(
                        (date) =>
                          date >= today && (!t.deadline || date <= t.deadline),
                      );
                      if (!options.length) continue;
                      const date = options.sort(
                        (a, b) =>
                          loads[days.indexOf(a)] - loads[days.indexOf(b)],
                      )[0];
                      loads[days.indexOf(date)] += t.estimate;
                      saveTask(x, {
                        ...t,
                        scheduled: date,
                        status: "Scheduled",
                      });
                    }
                  }, "Spread tasks across the week")
                }
              >
                Spread them out
              </button>
            </header>
            <div className="cs4">
              {shelf.length
                ? shelf.map((t) => card(t))
                : "Everything has a day."}
            </div>
          </section>
        </View>
      ) : (
        <View mid={mid}>
          <div className="w2">
            {stages.map((s, i) => {
              const tasks = list.filter((t) => stage(t) === i);
              return (
                <section className="co2" key={s} data-drop={i}>
                  <header>
                    {s}
                    <small>{duration(minutes(tasks))}</small>
                  </header>
                  <Grain kind="dust" v={clamp(minutes(tasks) / 600)} />
                  <div className="cs2 a-sc">
                    {tasks.map((t) => card(t, true))}
                    {adding === i ? (
                      <input
                        className="a-w"
                        placeholder="What needs doing?"
                        autoFocus
                        onBlur={() => add(-1)}
                        onKeyDown={(e) => {
                          if (e.key === "Escape") add(-1);
                          if (
                            e.key === "Enter" &&
                            e.currentTarget.value.trim()
                          ) {
                            const t = newTask(e.currentTarget.value);
                            t.status = states[i];
                            t.project = d.projects[filter - 1]?.id || "";
                            change((x) => saveTask(x, t), "Task added");
                            e.currentTarget.value = "";
                          }
                        }}
                      />
                    ) : (
                      <button className="ad2" onClick={() => add(i)}>
                        <Plus />
                        Add
                      </button>
                    )}
                  </div>
                </section>
              );
            })}
            <Field n={3400} />
          </div>
        </View>
      )}
    </State>
  );
}
