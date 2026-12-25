import { useState, type PointerEvent } from "react";
import { Plus, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useData, useToday, notify } from "@/services/workspace";
import { useDisplay } from "@/services/display";
import { dayLabel, duration, range, shift } from "@/lib/dates";
import { Field, Grain, clamp } from "@/components/graphite/grain";
import { State } from "@/components/graphite/states";
import {
  View,
  Paper,
  Slider,
  Toggle,
  openSheet,
  useKey,
  carry,
  drag,
  useWeek,
  useDesk,
} from "@/components/graphite/controls";
import { unslotted } from "../calendar/planner";
import { blocks, clock } from "./input";
import {
  Dial,
  type Block,
  place,
  blockKeys,
  openBlock,
  useMinute,
  EventSheet,
} from "./planner";
type Preview = { date: string; start: number; len: number };
const pos = (m: number) => (m - 420) / 9.6 + "%",
  height = (m: number) => m / 9.6 + "%";
export default function Calendar() {
  const { tab, go } = useDesk(),
    today = useToday(),
    [date, pick] = useState(today),
    days = useWeek(date),
    d = useData(),
    now = useMinute(),
    [finder, show] = useState(false),
    [durationM, set] = useState(60),
    [name, title] = useState(""),
    [start, from] = useState(480),
    [end, to] = useState(1200),
    [weekend, allow] = useState(false),
    [protect, keep] = useState(true),
    [chosen, select] = useState(0),
    best = useDisplay((s) => s.prefs.best) * 60,
    [preview, ghost] = useState<Preview>(),
    [hot, hover] = useState("");
  const month = date.slice(0, 8) + "01",
    first = useWeek(month)[0],
    dates = range(first, shift(first, 35) < shift(month, 1, true) ? 42 : 35);
  const cache = new Map<string, Block[]>(),
    items = (v: string) => {
      if (!cache.has(v)) cache.set(v, blocks(d, v));
      return cache.get(v)!;
    },
    load = (v: string) => items(v).reduce((a, b) => a + b.end - b.top, 0);
  function slots(v: string, len: number, filtered = false) {
    const list = items(v).map((b) => [b.top, b.end]);
    if (filtered && protect) list.push([best, best + 120]);
    let m = Math.max(
      filtered ? start : 420,
      v === today ? Math.ceil(now / 15) * 15 : 0,
    );
    const until = filtered ? end : 1380,
      gaps: number[][] = [];
    for (const [a, b] of [
      ...list.sort((a, b) => a[0] - b[0]),
      [until, until],
    ]) {
      if (Math.min(a, until) - m >= len) gaps.push([m, Math.min(a, until)]);
      m = Math.max(m, b);
    }
    return gaps;
  }
  function answers(len: number, filtered = true) {
    return (tab === 2 ? [date] : days)
      .flatMap((v) =>
        v < today ||
        (filtered && !weekend && ["Sat", "Sun"].includes(dayLabel(v, "EEE")))
          ? []
          : slots(v, len, filtered).map(([a, b]) => ({
              date: v,
              start: clamp(990, a, b - len),
              len,
            })),
      )
      .sort(
        (a, b) =>
          (Math.abs(a.start - 990) - Math.abs(b.start - 990)) * 10 +
            load(a.date) -
            load(b.date) || a.date.localeCompare(b.date),
      )
      .slice(0, 4);
  }
  const results = finder ? answers(durationM) : [],
    choice = results[chosen] || results[0];
  const waiting = unslotted(
    d,
    date,
    items(date).map((b) => b.item),
  );
  useKey((e) => {
    if (e.key === "Escape") show(false);
    if (tab === 1 && e.key.startsWith("Arrow")) {
      const n =
        e.key === "ArrowRight"
          ? 1
          : e.key === "ArrowLeft"
            ? -1
            : e.key === "ArrowUp"
              ? -7
              : 7;
      pick(shift(date, n));
    }
  });
  function book(q?: Preview, id?: string, edit = false) {
    if (!q) return notify("No gap that long");
    const saved = place(
      q.date,
      q.start,
      q.len,
      undefined,
      name.trim() || "New block",
      id,
    );
    if (saved) {
      pick(q.date);
      show(false);
      title("");
      if (edit && !id) openSheet(<EventSheet id={saved} />);
    }
  }
  function startDrag(
    e: PointerEvent,
    v: string,
    b?: Block,
    len = 30,
    id?: string,
  ) {
    if (e.button) return;
    const origin = e.currentTarget.closest<HTMLElement>("[data-day]"),
      resize = (e.target as HTMLElement).classList.contains("rs0"),
      offset =
        b && origin
          ? ((e.clientY - origin.getBoundingClientRect().top) /
              origin.clientHeight) *
              960 +
            420 -
            b.top
          : 0;
    function read(p: globalThis.PointerEvent) {
      const target = document
          .elementFromPoint(p.clientX, p.clientY)
          ?.closest<HTMLElement>("[data-date]"),
        el =
          target?.querySelector<HTMLElement>("[data-day]") ||
          target?.closest<HTMLElement>("[data-day]");
      if (!el) return;
      const r = el.getBoundingClientRect(),
        step = p.shiftKey ? 1 : 15,
        minutes = (y: number) => 420 + ((y - r.y) / r.height) * 960;
      const m = clamp(
        Math.round((minutes(p.clientY) - (resize ? 0 : offset)) / step) * step,
        420,
        1379,
      );
      if (b && resize)
        return { date: v, start: b.top, len: Math.max(15, m - b.top) };
      if (!b && origin) {
        const a = Math.round(minutes(e.clientY) / step) * step;
        return {
          date: v,
          start: Math.min(m, a),
          len: Math.max(15, Math.abs(m - a)),
        };
      }
      return { date: el.dataset.day!, start: m, len: b ? b.end - b.top : len };
    }
    drag(
      e,
      (p) => ghost(read(p)),
      (p) => {
        ghost(undefined);
        const q = read(p);
        if (!q) return;
        if (b) place(q.date, q.start, q.len, b);
        else book(q, id, !!origin);
      },
      () => ghost(undefined),
    );
  }
  const hours = Array.from({ length: 8 }, (_, i) => (
    <span className="hr1" key={i} style={{ top: pos(480 + i * 120) }}>
      {clock(480 + i * 120)}
    </span>
  ));
  function column(v: string, full: boolean) {
    return (
      <div
        className={tab === 2 ? "cl" : ""}
        data-day={v}
        data-date={v}
        onPointerDown={(e) => {
          if (e.target === e.currentTarget) startDrag(e, v);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget)
            book(
              {
                date: v,
                start:
                  420 +
                  Math.floor(
                    ((e.clientY - e.currentTarget.getBoundingClientRect().top) /
                      e.currentTarget.clientHeight) *
                      64,
                  ) *
                    15,
                len: 30,
              },
              undefined,
              true,
            );
        }}
      >
        {items(v)
          .filter((b) => b.end > 420 && b.top < 1380)
          .map((b) => {
            const len = Math.min(1380, b.end) - Math.max(420, b.top),
              id = b.item.id;
            return (
              <button
                aria-label={b.item.title + " " + clock(b.top)}
                tabIndex={full ? 0 : -1}
                key={id}
                className={[
                  "e0",
                  b.item.kind === "event" && b.item.block
                    ? "block"
                    : b.item.kind,
                  len < 55 ? "xs" : "",
                  b.group.count > 1 ? "cf" : "",
                  v === today && b.top <= now && b.end > now ? "nw" : "",
                  hot === id ? "hv" : "",
                ].join(" ")}
                style={{
                  top: pos(Math.max(420, b.top)),
                  height: height(len),
                  left: "calc(" + (b.lane / b.group.count) * 100 + "% + 4px)",
                  right:
                    "calc(" +
                    (1 - (b.lane + 1) / b.group.count) * 100 +
                    "% + 4px)",
                }}
                onPointerEnter={() => hover(id)}
                onPointerLeave={() => hover("")}
                onPointerDown={(e) => startDrag(e, v, b)}
                onKeyDown={(e) => blockKeys(e, b, v)}
                onClick={() => openBlock(b)}
              >
                {full && (
                  <>
                    {b.item.title}
                    <small>{clock(b.top)}</small>
                    <i className="rs0" />
                  </>
                )}
              </button>
            );
          })}
        {v === today && now >= 420 && now < 1380 && (
          <i className="nl0" style={{ top: pos(now) }} />
        )}
        {preview &&
          slots(v, preview.len).map(([a, b]) => (
            <div
              className="fr7"
              key={a}
              style={{ top: pos(a), height: height(b - a) }}
            >
              <Grain kind="dust" />
            </div>
          ))}
        {preview?.date === v && (
          <div
            className="sn7"
            style={{ top: pos(preview.start), height: height(preview.len) }}
          >
            {clock(preview.start)}
          </div>
        )}
        {results.map(
          (a, i) =>
            a.date === v && (
              <button
                key={i}
                className={"op6 " + (a === choice ? "on" : "")}
                style={{ top: pos(a.start), height: height(a.len) }}
                onClick={() => {
                  pick(v);
                  select(i);
                }}
              >
                <Grain kind="dust" />
                <span>{i + 1}</span>
              </button>
            ),
        )}
      </div>
    );
  }
  const step = (n: number) => pick(shift(date, tab ? n : 7 * n, tab === 1));
  const nav = (
    <div className="a-f">
      <button className="a-c ic" aria-label="Previous" onClick={() => step(-1)}>
        <ChevronLeft />
      </button>
      <span className={tab === 2 ? "a-t" : "a-l"}>
        {tab === 1
          ? dayLabel(date, "MMMM yyyy")
          : tab === 2
            ? dayLabel(date, "EEEE, d MMMM")
            : dayLabel(days[0], "d") + " to " + dayLabel(days[6], "d MMMM")}
      </span>
      <button className="a-c ic" title="Next" onClick={() => step(1)}>
        <ChevronRight />
      </button>
    </div>
  );
  const line = (
    <div className="pk7">
      <span className="a-m">Carry a length into the week</span>
      {[15, 30, 60, 90, 120].map((n) => (
        <button
          className="pu7 a-dr"
          key={n}
          onPointerDown={(e) => startDrag(e, date, undefined, n)}
          onClick={() => book(answers(n, false)[0], undefined, true)}
        >
          {duration(n)}
        </button>
      ))}
      <i className="sp7" />
      {waiting.slice(0, 3).map((t) => (
        <button
          className="pu7 tk a-dr"
          key={t.id}
          onPointerDown={(e) => startDrag(e, date, undefined, t.estimate, t.id)}
          onClick={() => book(answers(t.estimate, false)[0], t.id)}
        >
          <span>{t.title}</span>
          <small>{duration(t.estimate)}</small>
        </button>
      ))}
    </div>
  );
  return (
    <State
      empty={!d.events.length && !d.tasks.length && !d.reminders.length}
      action={() => book({ date, start: 600, len: 60 }, undefined, true)}
    >
      <View
        mid={tab === 2 ? null : nav}
        left={tab === 2 ? nav : null}
        right={
          !tab ? (
            <Paper onClick={() => show(!finder)}>
              <Search />
              {finder ? "Close" : "Find a time"}
            </Paper>
          ) : null
        }
      >
        {!tab ? (
          <div className={finder ? "fd" : ""}>
            <div className="w2">
              {days.map((v) => (
                <section
                  data-date={v}
                  key={v}
                  className={
                    "dy2 " +
                    (date === v ? "op " : "") +
                    (v === today ? "td" : "")
                  }
                >
                  <button className="hb2" onClick={() => pick(v)}>
                    {dayLabel(v, "EEE")}
                    <b>{+v.slice(-2)}</b>
                  </button>
                  <div className="hrs2">{hours}</div>
                  {column(v, date === v)}
                  <aside className="sd2">
                    <h1 className="a-h">
                      {v === today ? "Today" : dayLabel(v, "EEEE")}
                    </h1>
                    <p>
                      {duration(load(v))} planned
                      {slots(v, 15).length
                        ? ", free from " + clock(slots(v, 15)[0][0])
                        : ""}
                      .
                    </p>
                    <p className="a-m">Outside calendar not connected</p>
                    <span className="a-g" />
                  </aside>
                </section>
              ))}
              <Field n={4600} />
            </div>
            <aside className="q6 a-sl a-sc" inert={!finder}>
              <input
                className="a-w"
                placeholder="What needs time?"
                value={name}
                onChange={(e) => title(e.target.value)}
              />
              <div className="ln">
                {[30, 60, 90, 120].map((n) => (
                  <button
                    key={n}
                    className="a-c"
                    aria-pressed={durationM === n}
                    onClick={() => set(n)}
                  >
                    {duration(n)}
                  </button>
                ))}
              </div>
              <h2 className="a-m">
                Between {clock(start)} and {clock(end)}
              </h2>
              <Slider
                min={420}
                max={end - 60}
                step={15}
                label="From"
                value={start}
                onChange={from}
              />
              <Slider
                min={start + 60}
                max={1380}
                step={15}
                label="Until"
                value={end}
                onChange={to}
              />
              <div>
                <Toggle value={protect} onChange={keep}>
                  Keep my best hours
                  <small>
                    {clock(best)} to {clock(best + 120)} stays free
                  </small>
                </Toggle>
                <Toggle value={weekend} onChange={allow}>
                  Weekend too
                </Toggle>
              </div>
              <div className="rk a-g">
                {results.length
                  ? results.map((q, i) => (
                      <button
                        className="a-r"
                        key={i}
                        aria-pressed={choice === q}
                        onClick={() => {
                          pick(q.date);
                          select(i);
                        }}
                      >
                        <em>{i + 1}</em>
                        {dayLabel(q.date, "EEE")} {clock(q.start)} to{" "}
                        {clock(q.start + q.len)}
                      </button>
                    ))
                  : "No gap that long"}
              </div>
              <Paper disabled={!choice} onClick={() => book(choice)}>
                Book it
              </Paper>
            </aside>
            {line}
          </div>
        ) : tab === 1 ? (
          <>
            <div className="mo3">
              <div className="wd3">
                {days.map((v) => (
                  <span key={v}>{dayLabel(v, "EEE")}</span>
                ))}
              </div>
              <div className="gd3">
                {dates.map((v) => (
                  <button
                    className={
                      "x3 " +
                      (v === today
                        ? "td"
                        : v.slice(0, 7) !== date.slice(0, 7)
                          ? "o"
                          : "")
                    }
                    data-drop={v}
                    key={v}
                    aria-pressed={v === date}
                    onClick={() => pick(v)}
                    onDoubleClick={() => {
                      pick(v);
                      go(2);
                    }}
                  >
                    {+v.slice(-2)}
                    <Grain kind="vess" v={clamp(load(v) / 480)} />
                    <small>
                      {d.tasks.find((t) => t.deadline === v && !t.done)?.title}
                    </small>
                  </button>
                ))}
              </div>
              <Field n={6900} />
            </div>
            <aside className="sd3 a-sl">
              <h1 className="a-h">
                {date === today ? "Today" : dayLabel(date, "EEEE")}
              </h1>
              <p>
                {dayLabel(date, "d MMMM")}, {duration(load(date))} planned
              </p>
              <div className="a-g a-sc">
                {!items(date).length &&
                  "Nothing planned. A good day to leave alone."}
                {items(date).map((b) => (
                  <button
                    key={b.item.id}
                    className="a-r a-dr"
                    onClick={() => openBlock(b)}
                    onPointerDown={(e) =>
                      carry(e, (v) => place(v, b.top, b.end - b.top, b))
                    }
                    onKeyDown={(e) => blockKeys(e, b, date)}
                  >
                    <small>{clock(b.top)}</small>
                    <span>{b.item.title}</span>
                    <small>{duration(b.end - b.top)}</small>
                  </button>
                ))}
              </div>
              <div className="a-f">
                <button
                  className="gb"
                  onClick={() =>
                    book({ date, start: 600, len: 60 }, undefined, true)
                  }
                >
                  <Plus />
                  Add
                </button>
                <button className="a-c" onClick={() => go(2)}>
                  Open the day
                </button>
              </div>
            </aside>
          </>
        ) : (
          <>
            <div className="hrs">{hours}</div>
            {column(date, true)}
            <div className="dl">
              <Dial
                date={date}
                items={items(date)}
                hot={hot}
                hover={hover}
                calendar
              />
            </div>
            {line}
          </>
        )}
      </View>
    </State>
  );
}
