import { useRef, useState, useLayoutEffect, type ReactNode } from "react";
import { navigate } from "@/components/graphite/navigation";

import {
  Bell,
  Check,
  Wallet,
  NotebookPen,
  Search,
  SquareCheckBig,
  ArrowRight,
  Plus,
} from "lucide-react";
import { useStore, useData, change } from "@/services/workspace";
import { duration, dayLabel, money } from "@/lib/dates";
import { Field, Grain } from "@/components/graphite/grain";
import {
  Paper,
  useLayers,
  write,
  menu,
  drag,
} from "@/components/graphite/controls";
import { send } from "@/components/graphite/motion";
import { pages } from "@/components/graphite/routes";
import { fileEntry, interpret, kinds, clock } from "./input";
import { categories } from "../finance/ledger";
import { taskSheet } from "./tasking";
import { reminderSheet } from "./reminder";
export const marks = [SquareCheckBig, NotebookPen, Bell, Wallet];
function dismiss() {
  useLayers.setState({ find: false, write: undefined });
}
function Overlay({
  children,
  className,
}: {
  children: ReactNode;
  className: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const prev = document.activeElement as HTMLElement;
    ref.current
      ?.querySelector("input,textarea")
      ?.dispatchEvent(new Event("open"));
    ref.current?.querySelector<HTMLElement>("input,textarea")?.focus();
    return () => prev?.focus({ preventScroll: true });
  }, []);
  return (
    <div
      className="a-ov on"
      role="dialog"
      aria-modal
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss();
      }}
      onKeyDown={(e) => {
        if (e.key === "Tab") {
          const nodes = Array.from(
            e.currentTarget.querySelectorAll<HTMLElement>(
              "input,textarea,button:not(:disabled)",
            ),
          );
          if (e.target === nodes.at(-1) && !e.shiftKey) {
            e.preventDefault();
            nodes[0].focus();
          } else if (e.target === nodes[0] && e.shiftKey) {
            e.preventDefault();
            nodes.at(-1)?.focus();
          }
        }
      }}
    >
      <div className={className} ref={ref}>
        {children}
      </div>
    </div>
  );
}
export function Find() {
  const d = useStore((s) => s.data),
    [q, set] = useState(""),
    [i, pick] = useState(0);
  const rows: [string, string, () => void][] = [];
  rows.push(["Write", "N", () => write()]);
  for (const p of pages) rows.push([p.name, "Page", () => navigate(p.path)]);
  for (const p of pages)
    if (p.tabs.length > 1)
      p.tabs.forEach((name, index) =>
        rows.push([
          name,
          p.name,
          () => navigate(p.path + "?tab=" + (index + 1)),
        ]),
      );
  if (d) {
    for (const r of d.reminders)
      rows.push([r.title, "Reminder", () => reminderSheet(r.id)]);

    for (const t of d.tasks)
      rows.push([t.title, "Task", () => taskSheet(t.id)]);
    for (const n of d.notes)
      rows.push([n.title, "Note", () => navigate("/knowledge?id=" + n.id)]);
  }
  const list = rows
    .filter(([title]) => title.toLowerCase().includes(q.toLowerCase()))
    .slice(0, 6);
  function run(j: number) {
    if (list[j]) {
      dismiss();
      list[j][2]();
    }
  }
  return (
    <Overlay className="G05">
      <div className="fa">
        <div>
          <Search />
          <input
            placeholder="Find anything"
            aria-label="Command search"
            value={q}
            onChange={(e) => {
              set(e.target.value);
              pick(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                run(i);
              }
              if (e.key.startsWith("Arrow")) {
                e.preventDefault();
                pick(
                  (i + (e.key === "ArrowUp" ? -1 : 1) + list.length) %
                    (list.length || 1),
                );
              }
            }}
          />
          <kbd>Esc</kbd>
        </div>
        {list.map(([title, hint], j) => (
          <button
            className={"it0 " + (j === i ? "at" : "")}
            key={j}
            onMouseMove={() => pick(j)}
            onClick={() => run(j)}
          >
            <ArrowRight />
            <span className="cut">{title}</span>
            <small>{hint}</small>
          </button>
        ))}
        {!list.length && <p className="quiet">Nothing with those words</p>}
      </div>
    </Overlay>
  );
}
export function Write({
  data,
}: {
  data: NonNullable<ReturnType<typeof useLayers.getState>["write"]>;
}) {
  const d = useData(),
    [text, set] = useState(data.text),
    [kind, pick] = useState(data.kind),
    [start, time] = useState(data.start),
    [cat, category] = useState(""),
    [later, defer] = useState(false),
    p = interpret(text, d, kind, start, data.length, data.date),
    cost = p.kind === "Expense",
    timed = p.kind === "Task" || p.kind === "Reminder";
  if (later && p.kind === "Task") p.m = null;
  if (cat) p.category = cat;
  const valid = !!p.title && (!cost || !!p.cost),
    save = () => {
      const from = document.querySelector(".cap0")?.getBoundingClientRect();
      let id = "";
      if (
        valid &&
        change(
          (x) => {
            id = fileEntry(x, p);
          },
          p.title +
            (timed && p.m !== null
              ? ", " + clock(p.m) + " to " + clock(p.m + p.minutes)
              : " saved"),
        )
      ) {
        dismiss();
        if (from)
          requestAnimationFrame(() => {
            const dest =
              document.querySelector('[data-block="' + id + '"]') ||
              document.querySelector(
                '.bar a[href="/' +
                  ({
                    Task: "tasks",
                    Note: "knowledge",
                    Reminder: "reminders",
                    Expense: "finance",
                  }[p.kind] || "inbox") +
                  '"]',
              );
            if (dest) send(from, dest);
          });
      }
    };
  const ptime = p.m ?? 0;
  return (
    <Overlay className="N25">
      <div className="cap0 op">
        <div className="cw">
          <textarea
            className="ci"
            aria-label="Write"
            placeholder="Write anything"
            rows={Math.min(
              6,
              Math.max(
                1,
                Math.ceil(text.length / 32) + text.split("\n").length - 1,
              ),
            )}
            value={text}
            onChange={(e) => set(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                save();
              }
              if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                e.preventDefault();
                pick(
                  kinds[
                    (kinds.indexOf(p.kind) + (e.key === "ArrowUp" ? 3 : 1)) % 4
                  ],
                );
              }
            }}
          />
          <div style={{ position: "relative" }}>
            <Grain kind="line" style={{ height: 18 }} />
            <Field n={950} />
          </div>
          <p className="cinf">
            {text
              ? p.kind +
                " · " +
                p.title +
                (timed
                  ? " · " +
                    dayLabel(p.date) +
                    (p.m === null
                      ? " · Later"
                      : " · " +
                        clock(p.m) +
                        (p.kind === "Task"
                          ? " to " + clock(p.m + p.minutes)
                          : ""))
                  : cost
                    ? " · " + money(p.cost || 0)
                    : "")
              : ""}
          </p>
        </div>
        <div className="csd">
          <div
            className="cg"
            onPointerDown={(e) => {
              if (!timed) return;
              const r = e.currentTarget.getBoundingClientRect();
              const update = (pt: { clientX: number; clientY: number }) => {
                defer(false);
                time(
                  (Math.round(
                    ((Math.atan2(
                      pt.clientY - r.y - r.height / 2,
                      pt.clientX - r.x - r.width / 2,
                    ) /
                      Math.PI /
                      2 +
                      1.25) %
                      1) *
                      288,
                  ) *
                    5) %
                    1440,
                );
              };
              update(e);
              drag(e, update, update);
            }}
          >
            {timed && (
              <>
                <div
                  style={{
                    position: "absolute",
                    inset: "50% 0 auto",
                    translate: "0 -50%",
                    aspectRatio: 1,
                  }}
                >
                  <Grain
                    kind="ring"
                    v={ptime / 1440}
                    style={{ height: "100%" }}
                  />
                  <Field n={3600} />
                </div>
                <div className="ch1 mid0">
                  <b>{later ? "Later" : clock(ptime)}</b>
                  <span>{duration(p.minutes)}</span>
                </div>
              </>
            )}
            {cost && (
              <div className="ch1 mid0">
                <b>{money(p.cost || 0)}</b>
                <span>{p.category}</span>
              </div>
            )}
          </div>
          <div className="ch1">
            {cost ? (
              <button
                className="a-c"
                onClick={(e) =>
                  menu(
                    e,
                    categories.map((c) => [c, () => category(c)]),
                  )
                }
              >
                {p.category}
              </button>
            ) : timed ? (
              <div className="a-f">
                <input
                  type="time"
                  aria-label="Start"
                  value={clock(ptime)}
                  onChange={(e) => {
                    if (e.target.value) {
                      defer(false);
                      time(e.target.valueAsNumber / 60000);
                    }
                  }}
                />
                {p.kind === "Task" && (
                  <button
                    className="a-c"
                    aria-pressed={later}
                    onClick={() => defer(!later)}
                  >
                    No time yet
                  </button>
                )}
              </div>
            ) : null}
          </div>
        </div>
        <div className="cty">
          {kinds.map((n, i) => {
            const Icon = marks[i];
            return (
              <button
                key={n}
                aria-pressed={n === p.kind}
                onClick={() => pick(n)}
              >
                <Icon />
                {n}
              </button>
            );
          })}
        </div>
        <div className="cf">
          <button className="a-c" onClick={dismiss}>
            Close
          </button>
          <Paper disabled={!valid} onClick={save}>
            {valid ? <Check /> : <Plus />}Save
          </Paper>
        </div>
      </div>
    </Overlay>
  );
}
