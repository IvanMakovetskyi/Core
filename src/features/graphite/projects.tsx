import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Circle, Plus, Play, X } from "lucide-react";
import { change, useData, useToday } from "@/services/workspace";
import { entity, newTask, put, byId, type Data } from "@/services/model";
import { shift, dayLabel, duration } from "@/lib/dates";
import { toggle } from "../operations";
import { State } from "@/components/graphite/states";
import { Field, Grain, clamp } from "@/components/graphite/grain";
import {
  View,
  Count,
  useKey,
  useDesk,
  Switch,
  Hold,
  startTimer,
  Title,
  openSheet,
  closeSheet,
  Line,
  Paper,
  drag,
} from "@/components/graphite/controls";
import { taskSheet } from "./tasking";
type Goal = Data["goals"][number];
function editor(goal: boolean, item?: Goal) {
  openSheet(
    <form
      className="a-sc"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget),
          title = String(f.get("title")).trim();
        if (!title) return;
        change(
          (x) => {
            if (goal)
              put(x.goals, {
                ...(item || entity(title)),
                title,
                target: String(f.get("date")),
                why: String(f.get("why")),
              });
            else x.projects.push({ ...entity(title), goal: "" });
          },
          item ? "Goal updated" : "Created " + title,
        );
        closeSheet();
      }}
    >
      <h2 className="a-t">{goal ? "Goal" : "Start a project"}</h2>
      <input
        className="a-w"
        name="title"
        placeholder="Name"
        required
        defaultValue={item?.title}
      />
      {goal && (
        <>
          <input
            type="date"
            name="date"
            aria-label="Target"
            className="a-w"
            defaultValue={item?.target}
          />
          <textarea
            name="why"
            className="a-w"
            placeholder="Why?"
            defaultValue={item?.why}
          />
        </>
      )}
      <Paper>Save</Paper>
    </form>,
  );
}
export default function Projects() {
  const d = useData(),
    { go, tab } = useDesk(),
    today = useToday(),
    params = useSearchParams(),
    [index, pick] = useState(params.has("p") ? Number(params.get("p")) : -1),
    [span, scale] = useState(2),
    [id, select] = useState("");
  const rows = d.projects.map((p) => {
    const list = d.tasks.filter((t) => t.project === p.id),
      next = list.find((t) => !t.done),
      goal = byId(d.goals, p.goal),
      progress = list.length
        ? list.filter((t) => t.done).length / list.length
        : 0;
    return { p, list, next, goal, progress };
  });
  const goal = byId(d.goals, id) || d.goals[0],
    size = [3, 6, 12][span],
    first =
      today.slice(0, 5) +
      String(1 + Math.floor((+today.slice(5, 7) - 1) / size) * size).padStart(
        2,
        "0",
      ) +
      "-01",
    end = shift(first, size, true),
    pct = (v: string) =>
      clamp(
        (Date.parse(v) - Date.parse(first)) /
          (Date.parse(end) - Date.parse(first)),
      );
  useKey((e) => {
    if (tab) return;
    if (e.key === "Escape") pick(-1);
    if (e.key === "ArrowRight" || e.key === "ArrowLeft")
      pick(
        clamp(index + (e.key === "ArrowRight" ? 1 : -1), 0, rows.length - 1),
      );
  });
  return (
    <State
      empty={tab === 2 ? !d.goals.length : !rows.length && !d.goals.length}
      action={() => editor(tab === 2)}
    >
      {!tab ? (
        <View>
          <div className={"w7 " + (index >= 0 ? "on" : "")}>
            {rows.map(({ p, list, next, goal, progress }, i) => (
              <section className={"j7 " + (i === index ? "op" : "")} key={p.id}>
                <Grain kind="vess" v={progress} n={2} />
                <button className="hit7" onClick={() => pick(i)}>
                  <span className="big7">
                    <b>{p.title}</b>
                    <span>{goal?.title}</span>
                    <span>{next ? "Next: " + next.title : ""}</span>
                  </span>
                  <span className="pc7">
                    {!!list.length && (
                      <b>
                        <Count value={Math.round(progress * 100)} />%
                      </b>
                    )}
                    {goal?.target && dayLabel(goal.target)}
                  </span>
                  <span className="nr7">
                    <span>{p.title}</span>
                  </span>
                </button>
                {i === index && (
                  <div className="in7">
                    <header>
                      <Title
                        className="a-h a-g"
                        value={p.title}
                        save={(title) =>
                          change(
                            (x) => put(x.projects, { ...p, title }),
                            "Project renamed",
                          )
                        }
                      />
                      {next && (
                        <button
                          className="a-c pr"
                          onClick={() => startTimer(next.id)}
                        >
                          <Play />
                          Start the next step
                        </button>
                      )}
                      <button
                        className="a-c ic"
                        title="Close"
                        onClick={() => pick(-1)}
                      >
                        <X />
                      </button>
                    </header>
                    <div className="a-sc">
                      {list.map((t) => (
                        <Hold
                          key={t.id}
                          className="a-r"
                          style={{ position: "relative", overflow: "hidden" }}
                          onFinish={() => toggle(t)}
                          onOpen={() => taskSheet(t.id)}
                        >
                          {t.done ? <Check /> : <Circle />}
                          <span>{t.title}</span>
                          <small>{duration(t.estimate)}</small>
                        </Hold>
                      ))}
                      <input
                        className="a-w"
                        placeholder="Add a step"
                        onKeyDown={(e) => {
                          if (
                            e.key === "Enter" &&
                            e.currentTarget.value.trim()
                          ) {
                            const t = newTask(e.currentTarget.value);
                            change(
                              (x) => x.tasks.push({ ...t, project: p.id }),
                              "Step added",
                            );
                            e.currentTarget.value = "";
                          }
                        }}
                      />
                    </div>
                    <div className="fc7">
                      <Line
                        label="Goal"
                        value={goal?.title || "Choose"}
                        items={d.goals.map((g) => [
                          g.title,
                          () =>
                            change(
                              (x) => put(x.projects, { ...p, goal: g.id }),
                              "Goal linked",
                            ),
                        ])}
                      />
                      <div className="srv7">
                        Progress
                        <b>
                          {list.length ? (
                            <>
                              <Count value={Math.round(progress * 100)} />%
                            </>
                          ) : (
                            "No tasks"
                          )}
                        </b>
                        <Grain v={progress} />
                      </div>
                      <div className="a-sc">
                        <p>Notes</p>
                        {d.notes
                          .filter((n) =>
                            list.some((t) => t.notes.includes(n.id)),
                          )
                          .map((n) => (
                            <a
                              key={n.id}
                              className="a-r"
                              href={"/knowledge?id=" + n.id}
                            >
                              {n.title}
                            </a>
                          ))}
                        <p>
                          Time ·{" "}
                          {duration(
                            d.sessions
                              .filter((s) => list.some((t) => t.id === s.task))
                              .reduce((n, s) => n + s.minutes, 0),
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </section>
            ))}
            <Field n={6700} />
          </div>
          <button
            className="a-c ic"
            style={{ position: "absolute", right: 42, bottom: 40, zIndex: 4 }}
            title="Start a project"
            onClick={() => editor(false)}
          >
            <Plus />
          </button>
        </View>
      ) : tab === 1 ? (
        <View
          mid={
            <Switch
              items={["Three months", "Half a year", "Year"]}
              index={span}
              onChange={scale}
            />
          }
        >
          <div className="tm2">
            {Array.from({ length: size }, (_, i) => (
              <span
                className="mt2"
                key={i}
                style={{ left: (100 * i) / size + "%" }}
              >
                {dayLabel(shift(first, i, true), "MMM")}
              </span>
            ))}
            <i className="nw2" style={{ left: 100 * pct(today) + "%" }} />
            {[
              ...rows,
              ...d.goals.map((goal) => ({ p: goal, goal, progress: 0 })),
            ].map(({ p, goal, progress }, i) => (
              <div
                className="ln2"
                key={p.id}
                style={{
                  top: 10 + (i * 84) / (rows.length + d.goals.length) + "%",
                  height: 80 / (rows.length + d.goals.length) + "%",
                }}
              >
                <b
                  className="cut"
                  style={{ width: 175 }}
                  onClick={() => {
                    if (i < rows.length) {
                      pick(i);
                      go(0);
                    } else editor(true, goal);
                  }}
                >
                  {p.title}
                </b>
                <div className="bd2" style={{ right: 0 }}>
                  <Grain v={progress} />
                  {goal?.target &&
                    goal.target >= first &&
                    goal.target < end && (
                      <button
                        className="fg2"
                        style={{ left: pct(goal.target) * 100 + "%" }}
                        onClick={() => editor(true, goal)}
                        onKeyDown={(e) => {
                          if (e.key.startsWith("Arrow"))
                            change(
                              (x) =>
                                put(x.goals, {
                                  ...goal,
                                  target: shift(
                                    goal.target,
                                    (e.shiftKey ? 7 : 1) *
                                      (e.key === "ArrowLeft" ? -1 : 1),
                                  ),
                                }),
                              "Goal moved",
                            );
                        }}
                        onPointerDown={(e) => {
                          const el = e.currentTarget,
                            r = el.parentElement!.getBoundingClientRect();
                          drag(
                            e,
                            (p) =>
                              (el.style.left =
                                clamp((p.clientX - r.x) / r.width) * 100 + "%"),
                            (p) =>
                              change(
                                (x) =>
                                  put(x.goals, {
                                    ...goal,
                                    target: shift(
                                      first,
                                      Math.round(
                                        (clamp((p.clientX - r.x) / r.width) *
                                          (Date.parse(end) -
                                            Date.parse(first))) /
                                          86400000,
                                      ),
                                    ),
                                  }),
                                "Goal moved",
                              ),
                          );
                        }}
                      >
                        <span>{dayLabel(goal.target, "d MMM")}</span>
                      </button>
                    )}
                </div>
              </div>
            ))}
            <Field />
          </div>
        </View>
      ) : (
        <View>
          <div className="w4">
            {["This year", "This quarter", "This month", "This week"].map(
              (name, i) => (
                <div className="cl4" key={name}>
                  <h2>{name}</h2>
                  <div className="st4 a-sc">
                    {d.goals
                      .filter(
                        (g) =>
                          (!g.target
                            ? 0
                            : g.target <= shift(today, 7)
                              ? 3
                              : g.target <= shift(today, 1, true)
                                ? 2
                                : g.target <= shift(today, 3, true)
                                  ? 1
                                  : 0) === i,
                      )
                      .map((g) => (
                        <button
                          className={"g4b " + (goal === g ? "sl4" : "")}
                          key={g.id}
                          onClick={() => select(g.id)}
                        >
                          <b>{g.title}</b>
                          <small>{g.target && dayLabel(g.target)}</small>
                        </button>
                      ))}
                  </div>
                </div>
              ),
            )}
          </div>
          <section className="ft4 a-sm">
            <div className="a-g">
              <h1 className="a-t">{goal?.title}</h1>
              <p>{goal?.why}</p>
            </div>
            <button className="a-c" onClick={() => editor(true, goal)}>
              Update
            </button>
            <button className="a-c pr" onClick={() => editor(true)}>
              New goal
            </button>
          </section>
        </View>
      )}
    </State>
  );
}
