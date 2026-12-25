import {
  useMemo,
  useRef,
  useState,
  useContext,
  type CSSProperties,
} from "react";
import { useSearchParams } from "next/navigation";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import Link from "@/components/graphite/navigation";
import { X, Maximize, ArrowUpRight, Layers } from "lucide-react";
import { useData, useToday, notify } from "@/services/workspace";
import { dayLabel, day, duration, local, money, range } from "@/lib/dates";
import { Field, Grain, Motion, clamp } from "@/components/graphite/grain";
import { State } from "@/components/graphite/states";
import {
  openSheet,
  Switch,
  Hold,
  useDesk,
  useWeek,
  useKey,
  useLayers,
  drag,
  write,
  startTimer,
  carry,
} from "@/components/graphite/controls";
import { taskSheet, taskMenu, TaskActions } from "./tasking";
import {
  Dial,
  openBlock,
  place,
  pointerTime,
  useMinute,
  useSize,
  blockKeys,
} from "./planner";
import { clock, blocks, gap } from "./input";
import { totals } from "../finance/ledger";
import { minutes, toggle } from "../operations";
import { unslotted } from "../calendar/planner";
import { type Task } from "@/services/model";
const titles = ["Money", "Week", "Goals", "Energy", "Notes"],
  views = [
    ["Day by day", "The pace", "One limit"],
    ["Best hours", "Focus timer", "Habits"],
    ["How far", "Balance", "The year"],
    ["Today", "Sleep", "Ahead or behind"],
    ["To sort", "Subjects"],
  ],
  links = ["/finance", "/review", "/projects", "/review", "/inbox"];
export function Days() {
  const today = useToday(),
    days = useWeek(today),
    d = useData();
  return (
    <div className="dy9">
      {days.map((date) => (
        <button
          key={date}
          aria-current={date === today ? "date" : undefined}
          aria-label={dayLabel(date, "EEEE d MMMM")}
          onClick={() => openSheet(<DaySheet date={date} />)}
        >
          {dayLabel(date, "EEE")}
          <b>{Number(date.slice(-2))}</b>
          <Grain
            kind="dust"
            n={0.1 + minutes(d.tasks.filter((t) => t.scheduled === date)) / 90}
            style={{
              position: "absolute",
              bottom: 0,
              height: 6,
              left: 6,
              right: 6,
            }}
            e={date === today}
          />
        </button>
      ))}
      <Field n={900} />
    </div>
  );
}
function DaySheet({ date }: { date: string }) {
  const d = useData();
  return (
    <>
      <h2 className="a-t">{dayLabel(date, "EEEE d MMMM")}</h2>
      {d.tasks
        .filter((t) => t.scheduled === date)
        .map((t) => (
          <button key={t.id} className="a-r" onClick={() => taskSheet(t.id)}>
            {t.title}
          </button>
        ))}
      <button
        className="a-c"
        onClick={() => write("", "Task", undefined, 30, date)}
      >
        Add a task
      </button>
    </>
  );
}
function useStats() {
  const d = useData(),
    today = useToday(),
    tz = d.settings.tz,
    days = useWeek(today);
  return useMemo(() => {
    const tx = d.transactions.filter((t) =>
        t.date.startsWith(today.slice(0, 7)),
      ),
      limit = d.budgets.reduce((s, b) => s + b.amount, 0),
      spent = totals(tx).expenses;
    const dates = new Map(d.sessions.map((s) => [s, day(s.start, tz)]));
    const sessions = d.sessions
        .filter((s) => days.includes(dates.get(s)!))
        .sort((a, b) => b.minutes - a.minutes),
      goal = d.goals.toSorted((a, b) => a.target.localeCompare(b.target))[0],
      tasks = d.tasks.filter(
        (t) =>
          goal &&
          d.projects.some((p) => p.goal === goal.id && t.project === p.id),
      ),
      notes = d.captures.filter((c) => c.state === "Unprocessed");
    const values = [
      tx.length ? money(limit - spent) : "No payments",
      sessions.length
        ? local(sessions[0].start, tz, "EEE HH:mm")
        : "No sessions",
      tasks.length
        ? Math.round(
            (100 * tasks.filter((t) => t.done).length) / tasks.length,
          ) + "%"
        : goal?.title || "No goals",
      "Not measured",
      notes.length ? String(notes.length) : "Nothing new",
    ];
    const series = [
      range(today.slice(0, 8) + "01", +today.slice(-2)).map(
        (dt) =>
          totals(tx.filter((t) => t.date <= dt)).expenses /
          Math.max(limit, spent, 1),
      ),
      days.map(
        (dt) =>
          sessions
            .filter((s) => dates.get(s) === dt)
            .reduce((s, v) => s + v.minutes, 0) / 480,
      ),
      d.projects.map((p) => {
        const list = d.tasks.filter((t) => t.project === p.id);
        return list.filter((t) => t.done).length / Math.max(1, list.length);
      }),
      [],
      notes.map(() => 0.9),
    ];
    return { values, series, notes, goal, days, sessions, tx, limit, spent };
  }, [d, today, tz, days]);
}
function Mini({ index, data }: { index: number; data: number[] }) {
  const max = Math.max(0.01, ...data);
  return (
    <Field
      n={1150}
      fixed={index < 3}
      generate={(i, a, b, c, w, h, t, o) => {
        const count = Math.min(data.length, 10),
          j = Math.floor(a * count);
        if (index === 0) {
          const x = a * (data.length - 1),
            k = Math.floor(x),
            u = x - k,
            v = data[k] * (1 - u) + data[Math.min(data.length - 1, k + 1)] * u;
          o.x = a * w * 0.94;
          o.y = h * (0.93 - (v / max) * (i % 3 ? 0.86 : 0.86 * b)) + c * 2;
          o.b = i % 3 ? 0.81 : 0.23;
        } else if (index === 1) {
          const y = data[j] / max;
          o.x = b * w * 0.88;
          o.y =
            (0.89 - j * 0.083 - y * (0.1 + 0.27 * Math.sin(Math.PI * b) ** 3)) *
              h +
            4 * c;
          o.b = 0.17 + 0.65 * y;
        } else if (index === 2) {
          const filled = b < data[j];
          o.x = b * w * 0.94;
          o.y = (h * (j + 0.5)) / count + (c - 0.5) * (filled ? 5 : 1.5);
          o.b = filled ? 0.87 : 0.16;
        } else {
          const theta = (6.283 * j) / count + t * 0.04,
            rr = count > 1 ? 0.32 : 0;
          o.x =
            w * (0.48 + rr * Math.cos(theta)) +
            Math.sin(b * 6.283) * 11 * Math.sqrt(c);
          o.y =
            h * (0.48 + rr * Math.sin(theta)) +
            Math.cos(b * 6.283) * 11 * Math.sqrt(c);
          o.b = 0.36 + 0.53 * c;
        }
      }}
    />
  );
}
function Widget({
  index,
  sub,
  stats,
}: {
  index: number;
  sub: number;
  stats: ReturnType<typeof useStats>;
}) {
  const { series, notes, days, sessions, tx, limit, spent } = stats,
    d = useData(),
    today = useToday(),
    tz = d.settings.tz;
  const [cursor, set] = useState(-1);
  const hours = days.map(() => Array(24).fill(0) as number[]);
  for (const session of sessions) {
    const dayIndex = days.indexOf(day(session.start, tz));
    let start =
      Number(local(session.start, tz, "HH")) * 60 +
      Number(local(session.start, tz, "mm"));
    const end = Math.min(1440, start + session.minutes);
    while (start < end) {
      const k = Math.floor(start / 60),
        next = Math.min(end, 60 * (k + 1));
      hours[dayIndex][k] += next - start;
      start = next;
    }
  }
  const peak = Math.max(0, ...hours.flat()),
    best = hours.findIndex((row) => row.includes(peak));
  const sleep = (d.habits || [])
    .filter((h) => h.sleep != null)
    .sort((a, b) => a.id.localeCompare(b.id))
    .slice(-21);
  const habits = (d.habits || []).filter((h) => days.includes(h.id));
  const subjects = [...new Set(d.notes.flatMap((n) => n.tags))]
    .map((tag) => ({
      title: tag,
      value: d.notes.filter((n) => n.tags.includes(tag)).length,
    }))
    .sort((a, b) => b.value - a.value);
  const first = today.slice(0, 8) + "01",
    length = new Date(
      Date.UTC(+today.slice(0, 4), +today.slice(5, 7), 0),
    ).getUTCDate(),
    elapsed = +today.slice(-2);
  const balances = d.budgets.map((b) => ({
    title: b.title,
    amount: b.amount,
    spent: totals(tx.filter((t) => t.category === b.title)).expenses,
  }));
  const projects = d.projects.map((p, j) => {
    const tasks = d.tasks.filter((t) => t.project === p.id);
    return {
      title: p.title,
      progress: series[2][j],
      work: minutes(tasks.filter((t) => !t.done)),
      target: d.goals.find((g) => g.id === p.goal)?.target,
    };
  });
  const total = projects.reduce((s, p) => s + p.work, 0);
  const captures = sub
    ? subjects
    : notes.map((c) => ({ title: c.title, value: 1 }));
  const cells =
    index === 0
      ? sub === 2
        ? balances.length
        : elapsed
      : index === 1
        ? days.length
        : index === 2
          ? projects.length
          : index === 3
            ? sleep.length
            : captures.length;
  const i = clamp(cursor, 0, Math.max(0, cells - 1));
  const amount = balances[i],
    goal = projects[i];
  const forecast = (spent * length) / elapsed;
  const label =
    index === 0
      ? sub === 2
        ? amount
          ? amount.title +
            " · " +
            money(amount.spent) +
            " of " +
            money(amount.amount)
          : "No limits set"
        : cursor >= 0
          ? dayLabel(first.slice(0, 8) + String(i + 1).padStart(2, "0")) +
            " · " +
            money(
              totals(tx.filter((t) => +t.date.slice(-2) === i + 1)).expenses,
            ) +
            " spent"
          : !tx.length
            ? "No payments"
            : money(limit - spent) +
              " left. " +
              money(Math.abs(Math.round(forecast - limit))) +
              (forecast > limit
                ? " over plan at this pace."
                : " under plan at this pace.")
      : index === 1
        ? sub === 2
          ? "Habits"
          : sub === 1
            ? "Focus timer"
            : cursor >= 0
              ? dayLabel(days[i]) +
                " · " +
                duration(hours[i].reduce((a, b) => a + b, 0)) +
                " of focus"
              : peak
                ? dayLabel(days[best], "EEEE") +
                  " at " +
                  clock(60 * hours[best].indexOf(peak)) +
                  " is your best hour."
                : "No sessions this week"
        : index === 2
          ? goal
            ? cursor < 0
              ? views[2][sub]
              : goal.title +
                " · " +
                (sub === 2
                  ? goal.target
                    ? dayLabel(goal.target)
                    : "No target"
                  : sub === 1
                    ? duration(goal.work) + " left"
                    : Math.round(goal.progress * 100) + "% done")
            : "No projects"
          : index === 3
            ? sub === 1 && sleep.length
              ? dayLabel(sleep[i].id) +
                " · " +
                duration(sleep[i].sleep! * 60) +
                " of sleep"
              : "Not measured"
            : cursor >= 0 && captures[i]
              ? captures[i].title +
                (sub ? " · " + captures[i].value + " notes" : "")
              : sub
                ? subjects.length + " subjects"
                : notes.length + " notes to sort.";
  const rows = index === 2 || index === 1 || index === 4;
  const values =
    index === 2
      ? projects.map((p) =>
          sub === 1
            ? p.work / Math.max(1, total)
            : sub === 2
              ? p.target
                ? clamp(
                    (Date.parse(p.target) - Date.parse(today)) / 31536000000,
                  )
                : 0
              : p.progress,
        )
      : series[0];
  const scale = Math.max(1, limit, spent, forecast);
  const points = series[0].map((v) => (v * Math.max(1, limit, spent)) / scale);
  const visible = Math.min(12, captures.length),
    cols = Math.max(1, Math.ceil(Math.sqrt(visible * 1.3)));
  const dots = captures.slice(0, visible).map((c, j) => ({
    x: ((j % cols) + 0.5) / cols,
    y:
      (Math.floor(j / cols) + 0.5) / Math.ceil(visible / cols) +
      Math.sin(j * 3.73) * 0.066,
    r: Math.min(0.42 / cols, 0.058 + 0.014 * Math.sqrt(c.value)),
  }));
  function activate(j: number) {
    if (index === 4) {
      const c = notes[j];
      if (sub)
        openSheet(
          <>
            <h2 className="a-t">{subjects[j].title}</h2>
            {d.notes
              .filter((n) => n.tags.includes(subjects[j].title))
              .map((n) => (
                <Link className="a-r" key={n.id} href={"/knowledge?id=" + n.id}>
                  {n.title}
                </Link>
              ))}
          </>,
        );
      else if (c)
        openSheet(
          <>
            <h2 className="a-t">{c.title}</h2>
            <Link className="a-c" href="/inbox">
              Sort in Quicknote
            </Link>
          </>,
        );
    }
  }
  const missing =
    (index === 3 && (sub !== 1 || !cells)) ||
    (index === 0 && sub !== 2 && !tx.length) ||
    (index === 1 && !peak);
  return (
    <div className="stat-detail">
      <p className="a-m">{titles[index]}</p>
      <p className="a-t">{label}</p>
      {index === 1 && sub === 1 ? (
        <div className="stat-timer">
          <Grain kind="ring" v={1} />
          <Field n={4800} />
          <button className="a-c pr" onClick={() => startTimer()}>
            Start 25 minutes
          </button>
        </div>
      ) : index === 1 && sub === 2 ? (
        <div className="a-sc">
          {habits.map((h) => (
            <div className="a-r" key={h.id}>
              {dayLabel(h.id)}
              <small>{h.word || "No day word"}</small>
            </div>
          ))}
          <Link className="a-c" href="/review?tab=3">
            Open Review
          </Link>
        </div>
      ) : missing || !cells ? (
        <Link className="a-c" href={links[index]}>
          Open {["Money", "Review", "Projects", "Review", "Quicknote"][index]}
        </Link>
      ) : (
        <div
          className="stat-plot"
          role="slider"
          tabIndex={0}
          aria-label={titles[index]}
          aria-valuetext={label}
          aria-valuenow={i}
          aria-valuemax={cells - 1}
          onPointerLeave={() => set(-1)}
          onBlur={() => set(-1)}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect(),
              x = (e.clientX - rect.x) / rect.width,
              y = (e.clientY - rect.y) / rect.height;
            set(
              index === 4
                ? dots.findIndex(
                    (dot) => Math.hypot(dot.x - x, dot.y - y) < dot.r + 0.04,
                  )
                : index === 0 && sub === 2
                  ? cursor
                  : clamp(
                      Math.floor(
                        (rows ? y : x) * (index === 0 ? length : cells),
                      ),
                      0,
                      cells - 1,
                    ),
            );
          }}
          onClick={() => {
            if (cursor >= 0) activate(i);
            else if (index === 0 && sub === 2) set((i + 1) % cells);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") activate(i);
            if (e.key.startsWith("Arrow")) {
              e.preventDefault();
              set(clamp(i + (/Left|Up/.test(e.key) ? -1 : 1), 0, cells - 1));
            }
          }}
        >
          <Field
            n={7600}
            fixed={index !== 4}
            generate={(k, a, b, c, w, h, t, o) => {
              if (index === 0) {
                if (sub === 2) {
                  const f = amount.spent / Math.max(1, amount.amount),
                    q = a * 6.283 - 1.571,
                    r = Math.min(w, h) * (0.36 + 0.06 * c);
                  o.x = w / 2 + Math.cos(q) * r;
                  o.y = h / 2 + Math.sin(q) * r;
                  o.b = a < f ? 0.85 : 0.07;
                  return;
                }
                const outline = k % 5 === 0,
                  x = outline ? a : (a * elapsed) / length,
                  u = x * length,
                  j = Math.floor(u),
                  v =
                    (points[j - 1] || 0) * (1 - u + j) +
                    (points[j] || points.at(-1) || 0) * (u - j);
                o.x = w * x;
                o.y =
                  h * (0.93 - 0.86 * (outline ? (x * limit) / scale : v)) +
                  (b - 0.5) *
                    (outline ? 2 : sub === 1 && k % 4 === 1 ? 84 * c : 6);
                o.b = outline ? 0.22 : k % 4 === 1 ? 0.23 : 0.73;
                o.e = Number(!outline && a > 0.988);
              } else if (index === 1) {
                const j = k % 7,
                  u = a * 23,
                  l = Math.floor(u),
                  level =
                    (hours[j][l] * (1 - u + l) + hours[j][l + 1] * (u - l)) /
                    peak;
                o.x = w * (0.04 + 0.77 * a + j * 0.024);
                o.y = h * (0.9 - 0.099 * j - level * 0.22) + (b - 0.5) * 6;
                o.b = cursor < 0 ? 0.54 : j === i ? 1 : 0.15;
              } else if (index === 2) {
                const j = k % values.length,
                  v = values[j],
                  line = k % 11 === 0;
                o.x = w * (line ? a : a * v);
                o.y =
                  (h * (j + 0.5)) / values.length +
                  (b - 0.5) *
                    (line ? 1 : Math.min(72, (h / values.length) * 0.53) * a) *
                    c;
                o.b = line ? 0.11 : cursor < 0 || i === j ? 0.62 : 0.14;
              } else if (index === 3) {
                const j = k % sleep.length;
                o.x = (w * (j + 0.12 + 0.76 * a)) / sleep.length;
                o.y = h * (0.95 - 0.86 * clamp(sleep[j].sleep! / 12) * b);
                o.b = i === j ? 0.9 : 0.42;
              } else {
                const j = k % dots.length,
                  dot = dots[j],
                  theta = 6.283 * b + t * 0.05,
                  r = Math.min(w, h) * dot.r * Math.sqrt(c);
                o.x = w * dot.x + Math.cos(theta) * r;
                o.y = h * dot.y + Math.sin(theta) * r;
                o.b = j === i && cursor >= 0 ? 0.96 : 0.3 + 0.36 * a;
              }
            }}
          />
          {index === 2 &&
            projects.map((p, j) => (
              <Link
                className="stat-label"
                href={"/projects?p=" + j}
                key={j}
                style={{ top: ((j + 0.5) * 100) / projects.length + "%" }}
              >
                {p.title}
              </Link>
            ))}
          {!rows && cursor >= 0 && sub !== 2 && (
            <i
              className="stat-cursor"
              style={{
                left: (100 * (i + 0.5)) / (index === 0 ? length : cells) + "%",
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}
export default function Overview() {
  const d = useData(),
    today = useToday(),
    now = useMinute(),
    params = useSearchParams(),
    { clear, stats } = useDesk(),
    { ref, bind, w, h } = useSize(),
    { still } = useContext(Motion);
  const [view, choose] = useState(Number(params.get("view") === "column")),
    [key, set] = useState(
      clamp(Math.floor(Number(params.get("open"))) || 0, 0, 5) - 1,
    ),
    [sub, select] = useState(0),
    [ratio, split] = useState(0.47),
    [moving, move] = useState(false),
    [hot, hover] = useState(""),
    [tray, show] = useState(false),
    [last, keep] = useState(0),
    [lastOpened, retain] = useState(false),
    [morphing, animate] = useState(false);
  const hold = useRef<ReturnType<typeof setTimeout> | undefined>(undefined),
    peek = useRef(false),
    roll = useRef(0),
    morph = useRef<HTMLDivElement>(null),
    buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const items = blocks(d, today),
    tasks = d.tasks.filter((t) => t.scheduled === today),
    next = items
      .filter(
        (b) =>
          b.end > now &&
          !d.tasks.find((t) => t.id === b.item.id)?.done &&
          !(b.item.kind === "task" && b.item.archived),
      )
      .slice(0, 5),
    waiting = unslotted(
      d,
      today,
      items.map((b) => b.item),
    );
  const on = key >= 0 && !clear && stats,
    rw = !stats || clear ? 0 : on ? 98 : w < 1300 ? 120 : 164,
    tot = w - 48 - (rw ? rw + 12 : 0),
    pw = !on ? tot : clamp(tot * ratio, 310, tot - 414),
    wide = !on && tot > 860,
    hw = wide ? pw * 0.475 : pw,
    rq = Math.max(120, Math.min(hw - 40, h - 74, (w - 224) * 0.475 - 40)),
    column = on && pw <= 310 ? 1 : view;
  const summary = useStats(),
    { values, series } = summary,
    empty = params.get("state") === "empty" || (!items.length && !tasks.length);
  function activate(i: number) {
    if (i < 0) {
      buttons.current[key]?.focus();
      retain(!still && on);
    } else keep(i);
    set(i);
    select(0);
  }
  const { contextSafe } = useGSAP({ scope: ref });
  const switchView = (i: number) =>
    contextSafe(() => {
      if (i === view) return;
      choose(i);
      if (!still && morph.current) {
        animate(true);
        roll.current = 0;
        gsap.to(roll, {
          current: 1,
          duration: 0.95,
          ease: "power2.inOut",
          overwrite: true,
        });
        gsap.fromTo(
          morph.current,
          { opacity: 1 },
          {
            opacity: 0,
            duration: 0.24,
            delay: 0.71,
            overwrite: true,
            onComplete: () => animate(false),
          },
        );
      }
    })();
  useKey((e) => {
    if (e.altKey && +e.key > 0 && +e.key <= 5) {
      e.preventDefault();
      activate(key === +e.key - 1 ? -1 : +e.key - 1);
    }
    if (e.key === "Escape" && !useLayers.getState().sheet) {
      if (tray) show(false);
      else activate(-1);
    }
  });
  function schedule(
    t: Task,
    start: number | null = gap(d, today, t.estimate, Math.ceil(now / 5) * 5),
  ) {
    if (start == null) return notify("No gap that long");
    place(today, start, t.estimate, undefined, t.title, t.id);
    show(false);
  }
  const panel = key < 0 ? last : key;
  let until = now,
    booked = 0;
  for (const b of items) {
    booked += Math.max(0, Math.min(1380, b.end) - Math.max(b.top, until));
    until = Math.max(until, b.end);
  }
  return (
    <div className={"OV overlay-fill " + (moving ? "dg" : "")} ref={bind}>
      {w > 0 && (
        <>
          <section
            className="o-s o-p o-day"
            style={{ left: 24, width: pw }}
            aria-label="Day planner"
          >
            <State empty={empty} action={() => write("", "Task")}>
              <div
                className="o-h"
                style={
                  {
                    width: hw,
                    "--cx": hw / 2 + "px",
                    "--rq": rq + "px",
                  } as CSSProperties
                }
              >
                {column ? (
                  <div className="hs C23 a-sc" data-drop="column">
                    {Array.from({ length: 24 }, (_, i) => (
                      <div
                        key={i}
                        className="hourRow"
                        onClick={() => write("", "Task", i * 60, 30, today)}
                      >
                        {clock(i * 60)}
                      </div>
                    ))}
                    {items.map((b) => (
                      <button
                        key={b.item.id}
                        className="timecard"
                        data-block={b.item.id}
                        style={{
                          top: b.top * 1.4,
                          height: Math.max(20, (b.end - b.top) * 1.4),
                          left:
                            "calc(72px + (100% - 84px) * " +
                            b.lane / b.group.count +
                            ")",
                          width: "calc((100% - 88px) / " + b.group.count + ")",
                        }}
                        onClick={() => openBlock(b)}
                        onKeyDown={(e) => blockKeys(e, b, today, true)}
                        onPointerDown={(e) => {
                          const el = e.currentTarget,
                            resize =
                              e.clientY > el.getBoundingClientRect().bottom - 9;
                          const original = el.style.cssText;
                          const delta = (p: PointerEvent) => {
                            const step =
                              p.shiftKey || Math.abs(p.clientX - e.clientX) > 70
                                ? 1
                                : 5;
                            return (
                              Math.round((p.clientY - e.clientY) / 1.4 / step) *
                              step
                            );
                          };
                          drag(
                            e,
                            (p) => {
                              el.style[resize ? "height" : "top"] =
                                (resize
                                  ? b.end - b.top + delta(p)
                                  : b.top + delta(p)) *
                                  1.4 +
                                "px";
                            },
                            (p) => {
                              el.style.cssText = original;
                              place(
                                today,
                                clamp(b.top + (resize ? 0 : delta(p)), 0, 1439),
                                Math.max(
                                  10,
                                  b.end - b.top + (resize ? delta(p) : 0),
                                ),
                                b,
                              );
                            },
                            () => {
                              el.style.cssText = original;
                            },
                          );
                        }}
                      >
                        {clock(b.top)} {b.item.title}
                      </button>
                    ))}
                    <i
                      className="nowLine"
                      style={{ top: now * 1.4 }}
                      ref={(el) => {
                        if (el && el.parentElement && !el.dataset.ready) {
                          el.dataset.ready = "1";
                          el.parentElement.scrollTop = Math.max(
                            0,
                            now * 1.4 - 140,
                          );
                        }
                      }}
                    />
                  </div>
                ) : (
                  <div className="hs R22">
                    <Dial date={today} items={items} hot={hot} hover={hover} />
                  </div>
                )}
                <div
                  ref={morph}
                  style={{
                    position: "absolute",
                    inset: 0,
                    pointerEvents: "none",
                    opacity: 0,
                  }}
                >
                  {morphing && !still && items.length > 0 && (
                    <Field
                      n={3400}
                      k={22}
                      generate={(i, a, b, c, w, h, t, o) => {
                        const item = items[i % items.length],
                          m = item.top + (item.end - item.top) * a,
                          th = (m * Math.PI) / 720 - Math.PI / 2,
                          r = rq * (0.37 + 0.055 * b),
                          q = column ? roll.current : 1 - roll.current;
                        o.x =
                          (w / 2 + Math.cos(th) * r) * (1 - q) +
                          (72 + b * (w - 92)) * q;
                        o.y =
                          (h / 2 + Math.sin(th) * r) * (1 - q) +
                          ((m - now) * 1.4 + 206) * q;
                        o.b = 0.6;
                      }}
                    />
                  )}
                </div>
              </div>
              <div className="o-v">
                <Switch
                  items={["Circle", "Column"]}
                  index={column}
                  onChange={switchView}
                />
              </div>
              <div className="o-l">
                <button className="a-c" onClick={() => show(!tray)}>
                  <Layers />
                  Later <small>{waiting.length}</small>
                </button>
                {tray && (
                  <div className="tray a-sm a-sc">
                    {!waiting.length && "Nothing more today"}
                    {waiting.map((t) => (
                      <button
                        className="a-r a-dr"
                        key={t.id}
                        onClick={() => schedule(t)}
                        onPointerDown={(e) =>
                          carry(e, (target, p) => {
                            const el = document.querySelector(
                              '[data-drop="' + target + '"]',
                            )!;
                            schedule(
                              t,
                              target === "dial"
                                ? pointerTime(p, el.getBoundingClientRect())
                                : Math.round(
                                    (p.clientY -
                                      el.getBoundingClientRect().top +
                                      el.scrollTop) /
                                      7,
                                  ) * 5,
                            );
                          })
                        }
                      >
                        {t.title}
                        <small>{duration(t.estimate)}</small>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div
                className={"o-n " + (wide ? "" : "off")}
                style={{ left: hw + 8, width: pw * 0.525 - 34 }}
                inert={!wide}
              >
                <h2 className="a-t">
                  Next{" "}
                  <span className="a-m">
                    {duration(Math.max(0, 1380 - now - booked))} still open
                  </span>
                </h2>
                <div className="T21">
                  <div className="tk">
                    {!next.length && (
                      <div className="quiet">Nothing more today</div>
                    )}
                    {next.map((b) => {
                      const id = b.item.id,
                        t = d.tasks.find((t) => t.id === id),
                        len = b.end - b.top;
                      return (
                        <div
                          className="tr"
                          data-record={id}
                          key={id}
                          onPointerEnter={() => hover(id)}
                          onPointerLeave={() => hover("")}
                          onFocus={() => hover(id)}
                          onBlur={() => hover("")}
                          onContextMenu={(e) => t && taskMenu(e, t)}
                        >
                          <Hold
                            className="tb0"
                            onOpen={() => openBlock(b)}
                            onFinish={() => (t ? toggle(t) : openBlock(b))}
                          >
                            <em />
                            <span className="tt">{b.item.title}</span>
                          </Hold>
                          <Grain className="bx" v={clamp(len / 90)} />
                          <span className="tw">
                            {b.top <= now ? "now" : clock(b.top)}
                          </span>
                          <span className="td">{duration(len)}</span>
                          {t ? (
                            <TaskActions task={t} />
                          ) : (
                            <span className="ta">
                              <button
                                title="Change time"
                                onClick={() => openBlock(b)}
                              >
                                Edit
                              </button>
                            </span>
                          )}
                          <div className="tm0">
                            <dl>
                              <div />
                              <div />
                              <div>
                                <dd>{t?.area || b.item.kind}</dd>
                              </div>
                              <div>
                                <dd>
                                  {clock(b.top)} to {clock(b.end)}
                                </dd>
                              </div>
                            </dl>
                          </div>
                        </div>
                      );
                    })}
                    <div className="te0">
                      <span>
                        <b>{tasks.filter((t) => t.done).length}</b> finished
                      </span>
                    </div>
                    <Field n={2600} />
                  </div>
                </div>
              </div>
            </State>
          </section>
          <section
            className={"o-s o-p o-w " + (on ? "on" : "")}
            style={{
              left: 24 + pw + (on ? 14 : 0),
              width: on ? tot - pw - 14 : 0,
            }}
            inert={!on}
            onTransitionEnd={(event) => {
              if (event.target === event.currentTarget && !on) retain(false);
            }}
          >
            <div
              className="iw"
              style={{
                width: on ? tot - pw - 14 : Math.max(414, tot * 0.53 - 14),
              }}
            >
              <header>
                <h2 className="a-t">{titles[panel]}</h2>
                <Switch items={views[panel]} index={sub} onChange={select} />
                <span className="a-g" />
                <button
                  className="a-c ic"
                  title="Expand"
                  onClick={() => split(pw <= 310 ? 0.47 : 0)}
                >
                  <Maximize />
                </button>
                <Link className="a-c ic" title="Open page" href={links[panel]}>
                  <ArrowUpRight />
                </Link>
                <button
                  className="a-c ic"
                  title="Close"
                  onClick={() => activate(-1)}
                >
                  <X />
                </button>
              </header>
              <div className="hw">
                {(on || lastOpened) && (
                  <Widget index={panel} sub={sub} stats={summary} />
                )}
              </div>
            </div>
          </section>
          <div
            role="separator"
            aria-label="Share the space"
            aria-orientation="vertical"
            aria-valuenow={Math.round((pw / tot) * 100)}
            className="o-d"
            tabIndex={on ? 0 : -1}
            style={{
              left: pw + 24,
              opacity: on ? 1 : 0,
              pointerEvents: on ? "auto" : "none",
            }}
            onDoubleClick={() => split(0.47)}
            onKeyDown={(e) => {
              if (e.key.startsWith("Arrow"))
                split(clamp(pw / tot + (e.key === "ArrowLeft" ? -0.05 : 0.05)));
            }}
            onPointerDown={(e) =>
              drag(
                e,
                (p) => {
                  move(true);
                  split(p.clientX < 354 ? 0 : (p.clientX - 24) / tot);
                },
                (p) => {
                  move(false);
                  if (p.clientX > tot - 236) {
                    activate(-1);
                    split(0.47);
                  }
                },
              )
            }
          />
          <div
            className={"o-s o-k " + (on ? "sm" : "")}
            style={
              {
                left: rw ? w - 24 - rw : w + 12,
                width: rw || 120,
                opacity: rw ? 1 : 0,
                "--dy": (h - 64) / 10 - 36 + "px",
                "--ns": 0.66,
                "--zw": (w < 1300 ? 100 : 144) + "px",
              } as CSSProperties
            }
            inert={!rw}
          >
            <div className="K21">
              <div className="five">
                {titles.map((name, i) => (
                  <button
                    className="ky slab"
                    ref={(el) => {
                      buttons.current[i] = el;
                    }}
                    key={name}
                    aria-pressed={key === i}
                    onClick={() => {
                      if (!peek.current) activate(i === key ? -1 : i);
                      peek.current = false;
                    }}
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      peek.current = false;
                      hold.current = setTimeout(() => {
                        peek.current = true;
                        activate(i);
                      }, 420);
                    }}
                    onPointerUp={() => {
                      clearTimeout(hold.current);
                      if (peek.current) activate(-1);
                    }}
                    onPointerCancel={() => {
                      clearTimeout(hold.current);
                      if (peek.current) activate(-1);
                    }}
                  >
                    <span className="s">{name}</span>
                    <span
                      className="n cut"
                      style={
                        values[i].length > 10 ? { fontSize: 17 } : undefined
                      }
                    >
                      {empty
                        ? [
                            "No payments",
                            "No sessions",
                            "No goals",
                            "Not measured",
                            "Nothing new",
                          ][i]
                        : values[i]}
                    </span>
                    <span className="z">
                      {!empty && series[i].length > 0 && (
                        <>
                          <Mini index={i} data={series[i]} />
                        </>
                      )}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
