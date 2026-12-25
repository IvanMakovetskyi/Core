import { useState, useRef, useContext } from "react";
import { navigate } from "@/components/graphite/navigation";

import {
  History,
  Mic,
  Plus,
  Play,
  SquareCheckBig,
  CalendarDays,
  Wallet,
  BookOpen,
} from "lucide-react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { useData, change, notify, useToday } from "@/services/workspace";
import { clock, gap, blocks } from "./input";
import { useMinute } from "./planner";
import { unslotted } from "../calendar/planner";
import { blocked } from "../operations";
import { local } from "@/lib/dates";
import {
  entity,
  put,
  remove,
  rescheduleTask,
  type Data,
} from "@/services/model";
import { run, parse } from "../jarvis/tools";
import {
  Field,
  Grain,
  Motion,
  type Generator,
} from "@/components/graphite/grain";
import {
  openSheet,
  Title,
  menu,
  useDesk,
  View,
} from "@/components/graphite/controls";
import { State } from "@/components/graphite/states";
// All grains on an orbit share its rotation, inclination and radius.
function orbits(en: number): Generator {
  const rings = Array.from({ length: 9 }, () => ({
    radius: 0,
    tilt: 0,
    cos: 0,
    sin: 0,
    phase: 0,
  }));
  let amplitude = 0;
  return (i, u, b, c, w, h, t, o) => {
    if (i === 0) {
      const size = Math.min(h * 0.19, 170);
      const level = 0.5 + 0.5 * Math.sin(t * 5.1) * Math.sin(t * 2.3 + 1);
      amplitude = en * size * 0.2 * (0.4 + level);
      for (const [k, ring] of rings.entries()) {
        ring.radius =
          size * (0.42 + k * 0.075) * (1 + en * 0.1 * Math.sin(t * 2 + k));
        ring.tilt = 0.5 + 0.42 * Math.sin(k * 1.7 + t * 0.12);
        ring.phase = t * (0.05 + k * 0.012) * (k % 2 ? 1 : -1);
        const q = k * 0.7 + t * 0.05;
        ring.cos = Math.cos(q);
        ring.sin = Math.sin(q);
      }
    }
    const k = i % 9,
      ring = rings[k],
      a = u * Math.PI * 2,
      sp = a + ring.phase;
    const radius =
      ring.radius + amplitude * Math.sin(a * (3 + (k % 4)) + t * (2 + k * 0.4));
    const x = Math.cos(sp) * radius,
      y = Math.sin(sp) * radius * ring.tilt;
    o.x = w / 2 + x * ring.cos - y * ring.sin + (b - 0.5) * 5;
    o.y = h * 0.235 + x * ring.sin + y * ring.cos + (c - 0.5) * 5;
    o.b = 0.35 + 0.35 * Math.sin(sp * 2 + k) + en * 0.3;
  };
}
export default function Agent() {
  const d = useData(),
    today = useToday(),
    now = useMinute(),
    [plan, propose] = useState<{
      id: string;
      start: number;
      date: string;
      minutes: number;
    }>(),
    { tab } = useDesk(),
    [text, set] = useState(""),
    [scope, hide] = useState<string[]>([]),
    [index, pick] = useState(0),
    [answer, show] = useState(""),
    [step, test] = useState(-1),
    ref = useRef<HTMLDivElement>(null),
    input = useRef<HTMLInputElement>(null),
    still = useContext(Motion).still;
  const a = d.automations[index] || d.automations[0],
    pending = d.pending[0],
    last = d.messages.at(-1),
    read = d.settings.read;
  const candidate =
      plan &&
      d.tasks.find(
        (t) => t.id === plan.id && !t.done && t.estimate === plan.minutes,
      ),
    canPlan =
      read &&
      !scope.includes("Tasks") &&
      !scope.includes("Calendar") &&
      d.settings.write !== "Deny";
  const used =
      answer ||
      (read && !scope.length && last?.detail) ||
      "What would you like to do?",
    history = () =>
      openSheet(
        <>
          <h2 className="a-t">What it did</h2>
          {d.activity.map((v) => (
            <div key={v.id}>
              <p className="a-m">
                {local(v.created, d.settings.tz, "d MMM HH:mm")} · {v.title}
              </p>
              <p>{v.detail}</p>
            </div>
          ))}
        </>,
      );
  const { contextSafe } = useGSAP(
    () => {
      if (!still && ref.current?.querySelector(".sy"))
        gsap.from(".sy span", {
          opacity: 0,
          y: 6,
          stagger: 0.042,
          duration: 0.25,
          ease: "answer",
        });
    },
    { scope: ref, dependencies: [used, still, tab], revertOnUpdate: true },
  );
  function ask(command: string) {
    if (!command.trim()) return;
    const area = /money|eating/i.test(command)
      ? "Money"
      : /notes/i.test(command)
        ? "Notes"
        : /calendar/i.test(command)
          ? "Calendar"
          : "Tasks";
    if (
      (scope.includes(area) || !read) &&
      parse(command)?.tool.permission !== "write"
    )
      return show("I cannot see your " + area.toLowerCase() + " right now.");
    propose(undefined);
    if (command === "Plan the afternoon") {
      if (!canPlan)
        return show(
          "Planning needs access to Tasks and Calendar and permission to suggest changes.",
        );
      if (pending) return show("Review the pending change first.");
      const choices = unslotted(
        d,
        today,
        blocks(d, today).map((b) => b.item),
      ).filter((t) => !blocked(d, t));
      for (const t of choices) {
        const start = gap(
          d,
          today,
          t.estimate,
          Math.max(720, Math.ceil(now / 5) * 5),
          1080,
        );
        if (start !== null) {
          propose({ id: t.id, date: today, start, minutes: t.estimate });
          show("There’s room for " + t.title + " this afternoon.");
          return;
        }
      }
      show(
        choices.length
          ? "No open time fits the remaining tasks before 18:00."
          : "No tasks left to schedule this afternoon.",
      );
      return;
    }
    if (command === "How is eating out going?") {
      show(
        d.transactions.filter(
          (t) =>
            t.category === "Dining" && t.date.startsWith(today.slice(0, 7)),
        ).length + " Dining payments this month.",
      );
      return;
    }
    if (
      parse(command)?.tool.permission === "write" &&
      d.settings.write === "Allow"
    ) {
      change((x) =>
        x.pending.unshift({ ...entity(parse(command)!.name), detail: command }),
      );
      show("Make this change?");
    } else {
      run(command, navigate);
      show("");
    }
    set("");
  }
  function update(patch: Partial<Data["automations"][number]>) {
    change((x) => put(x.automations, { ...a, ...patch }), "Automation changed");
  }
  function add() {
    change(
      (x) =>
        x.automations.unshift({
          ...entity("New automation"),
          enabled: false,
          trigger: "New capture",
          condition: "",
          action: "Log only",
        }),
      "Automation added",
    );
    pick(0);
  }
  const runs = d.activity
    .filter((v) => a && v.title === "Automation · " + a.title)
    .slice(0, 14);
  const start = contextSafe(() => {
    const tl = gsap.timeline();
    for (let i = 0; i < 3; i++)
      tl.call(() => test(i)).to({}, { duration: 0.62 });
    tl.call(() => {
      test(-1);
      notify("Test complete. Nothing changed.");
    });
  });
  return (
    <State
      empty={(tab && !d.automations.length) || false}
      action={tab ? add : () => input.current?.focus()}
    >
      <div ref={ref} className="overlay-fill">
        {!tab ? (
          <View
            left={
              <>
                <span className="a-m">It can see</span>
                {["Tasks", "Calendar", "Money", "Notes"].map((n, i) => (
                  <button
                    className="a-c"
                    key={n}
                    data-see=""
                    aria-pressed={read && !scope.includes(n)}
                    onClick={() =>
                      read
                        ? hide(
                            scope.includes(n)
                              ? scope.filter((v) => v !== n)
                              : [...scope, n],
                          )
                        : notify("Reading is off in Settings")
                    }
                  >
                    {
                      [
                        <SquareCheckBig key="t" />,
                        <CalendarDays key="c" />,
                        <Wallet key="m" />,
                        <BookOpen key="n" />,
                      ][i]
                    }{" "}
                    {n}
                  </button>
                ))}
              </>
            }
            right={
              <>
                <span className="a-m">Local commands, no model connected</span>
                <button
                  className="a-c ic"
                  title="What it did"
                  onClick={history}
                >
                  <History />
                </button>
              </>
            }
          >
            <div className="f1">
              <Field
                n={9000}
                origin
                part={40}
                k={5}
                generate={orbits(text ? 0.55 : 0.12)}
              />
            </div>
            <div className="an1">
              <p className="sy">
                {used.split(" ").map((s, i) => (
                  <span
                    key={i}
                    style={{ display: "inline-block", whiteSpace: "pre-wrap" }}
                  >
                    {s + " "}
                  </span>
                ))}
              </p>
              {candidate && plan && canPlan && (
                <>
                  <div className="cd0">
                    <s>No time</s> → {clock(plan.start)} to{" "}
                    {clock(plan.start + plan.minutes)}
                  </div>
                  <div className="a-f">
                    <button
                      className="a-c pr"
                      onClick={() => {
                        const ok = change(
                          (x) => {
                            if (
                              !x.settings.read ||
                              x.settings.write === "Deny" ||
                              plan.date !== today ||
                              plan.start < now ||
                              !unslotted(
                                x,
                                today,
                                blocks(x, today).map((b) => b.item),
                              ).some((t) => t.id === candidate.id) ||
                              gap(
                                x,
                                today,
                                plan.minutes,
                                plan.start,
                                plan.start + plan.minutes,
                              ) !== plan.start
                            )
                              throw Error("The plan changed. Ask again.");
                            rescheduleTask(x, candidate.id, {
                              date: today,
                              start: plan.start,
                              minutes: plan.minutes,
                            });
                            x.activity.unshift({
                              ...entity("Plan the afternoon"),
                              detail:
                                candidate.title + " at " + clock(plan.start),
                            });
                          },
                          candidate.title + " at " + clock(plan.start),
                          candidate.id,
                        );
                        propose(undefined);
                        show(
                          ok
                            ? "Added to today’s calendar."
                            : "The plan changed. Ask again.",
                        );
                      }}
                    >
                      Schedule at {clock(plan.start)}
                    </button>
                    <button
                      className="a-c"
                      onClick={() => {
                        propose(undefined);
                        show("Nothing changed.");
                      }}
                    >
                      Not now
                    </button>
                  </div>
                  <p className="a-m">Used today’s tasks and calendar</p>
                </>
              )}
              {pending && (
                <>
                  <div className="cd0">{pending.detail}</div>
                  <div className="a-f">
                    <button
                      className="a-c pr"
                      onClick={() => {
                        run(pending.detail, navigate, pending.id);
                        show("");
                      }}
                    >
                      Approve
                    </button>
                    <button
                      className="a-c"
                      onClick={() => {
                        change(
                          (x) => remove(x.pending, pending.id),
                          "Dismissed",
                        );
                        show("Nothing changed.");
                      }}
                    >
                      Not now
                    </button>
                  </div>
                </>
              )}
            </div>
            {!pending && !plan && !answer && !last && (
              <div className="qs1">
                {[
                  "Plan the afternoon",
                  "How is eating out going?",
                  "Briefing",
                  "Search notes design",
                ].map((q) => (
                  <button key={q} className="a-c" onClick={() => ask(q)}>
                    {q}
                  </button>
                ))}
              </div>
            )}
            <form
              className="in1"
              onSubmit={(e) => {
                e.preventDefault();
                ask(text);
              }}
            >
              <input
                ref={input}
                className="a-w"
                placeholder="Enter a local command"
                value={text}
                onChange={(e) => set(e.target.value)}
              />
              <button
                className="mc1"
                title={text ? "Run" : "Microphone not connected"}
                onClick={() => !text && notify("Microphone not connected")}
              >
                {text ? <Play /> : <Mic />}
              </button>
            </form>
          </View>
        ) : a ? (
          <View
            mid={
              <span className="a-m">Test a rule without making changes</span>
            }
            right={
              <button className="a-c" onClick={history}>
                <History />
                History
              </button>
            }
          >
            <div className="ls5 a-sc">
              {d.automations.map((v, i) => (
                <button
                  className={"au5 " + (!v.enabled ? "of" : "")}
                  key={v.id}
                  aria-pressed={a === v}
                  onClick={() => pick(i)}
                >
                  <b>{v.title}</b>
                  <span>{v.trigger}</span>
                  <Grain v={v.enabled ? 1 : 0} />
                </button>
              ))}
              <span className="a-g" />
              <button className="a-c" onClick={add}>
                <Plus />
                New automation
              </button>
              <Field n={1500} />
            </div>
            <section className="fl5">
              {["When", "Only if", "Do"].map((s, i) => (
                <button
                  key={s}
                  className={"nd5 " + (step === i ? "go" : "")}
                  style={{ top: "50%", left: 16 + i * 34 + "%" }}
                  onClick={(e) => {
                    if (i === 1) {
                      const condition = prompt("Text contains", a.condition);
                      if (condition !== null) update({ condition });
                      return;
                    }
                    menu(
                      e,
                      i === 0
                        ? (
                            [
                              "New capture",
                              "Focus finished",
                              "Task completed",
                            ] as const
                          ).map((trigger) => [
                            trigger,
                            () => update({ trigger }),
                          ])
                        : (
                            [
                              "Log only",
                              "Create task",
                              "Create reminder",
                            ] as const
                          ).map((action) => [action, () => update({ action })]),
                    );
                  }}
                >
                  <small>{s}</small>
                  <b>{[a.trigger, a.condition || "Any text", a.action][i]}</b>
                </button>
              ))}
              <Field
                n={2000}
                generate={(i, a, b, c, w, h, t, o) => {
                  o.x = w * (0.16 + 0.68 * ((a + t * 0.1) % 1));
                  o.y = h / 2 + (b - 0.5) * 6;
                  o.b = 0.7;
                }}
              />
            </section>
            <section className="rn5 a-sm">
              <div className="a-f">
                <Title
                  className="a-t a-g"
                  value={a.title}
                  save={(title) => update({ title })}
                />
                <button
                  className="a-c"
                  onClick={() => start()}
                  disabled={step >= 0}
                >
                  Test
                </button>
                <button
                  className="a-c"
                  onClick={() => update({ enabled: !a.enabled })}
                >
                  {a.enabled ? "Let it rest" : "Wake it"}
                </button>
              </div>
              <Grain className="br5" kind="bars" p={runs.map(() => 1)} />
              <p className="a-m">
                {runs.length} recorded runs.{" "}
                {step >= 0
                  ? [a.trigger, a.condition || "Any text", a.action][step]
                  : a.enabled
                    ? "Running"
                    : "Resting"}
              </p>
              <Field n={1200} />
            </section>
          </View>
        ) : null}
      </div>
    </State>
  );
}
