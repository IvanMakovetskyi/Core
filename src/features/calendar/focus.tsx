import { useState } from "react";
import { useData, useStore, change } from "@/services/workspace";
import { elapsed, finish } from "../operations";
import { local, now, duration } from "@/lib/dates";
import { Card, Field, Select, Empty } from "@/components/ui";
export function Focus() {
  const d = useData(),
    timer = d.timer,
    clock = useStore((s) => s.clock),
    [minutes, M] = useState(timer?.minutes || 25),
    [task, T] = useState(timer?.task || "");
  const spent = timer ? elapsed(timer, clock) : 0,
    left = Math.max(
      0,
      Math.ceil(((timer?.minutes || minutes) * 60000 - spent) / 1000),
    );
  return (
    <div className="cols">
      <Card title="Focus timer">
        <div className="stack items-center">
          <div
            className="timer"
            style={{
              background:
                "conic-gradient(var(--accent) " +
                (100 * spent) / (minutes * 60000 || 1) +
                "%,var(--raised) 0)",
            }}
          >
            <div>
              {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
            </div>
          </div>
          {!timer && (
            <>
              <Field label="Minutes">
                <input
                  type="number"
                  value={minutes || ""}
                  onChange={(e) => M(Number(e.target.value))}
                />
              </Field>
              <Select
                label="Focus task"
                items={d.tasks.filter((t) => !t.done)}
                value={task}
                placeholder="Independent session"
                onChange={T}
              />
            </>
          )}
          <div className="row">
            <button
              className="primary"
              disabled={minutes < 1 || minutes > 720}
              onClick={() =>
                change((x) => {
                  const stamp = now();
                  x.timer = timer
                    ? {
                        ...timer,
                        run: timer.run ? null : stamp,
                        elapsed: elapsed(timer, stamp),
                      }
                    : { start: stamp, run: stamp, elapsed: 0, minutes, task };
                })
              }
            >
              {timer ? (timer.run ? "Pause" : "Resume") : "Start focus"}
            </button>
            {timer && (
              <>
                <button onClick={() => change(finish, "Session recorded")}>
                  Finish
                </button>
                <button
                  onClick={() => {
                    if (confirm("Discard this session?"))
                      change((x) => (x.timer = null));
                  }}
                >
                  Reset
                </button>
              </>
            )}
          </div>
        </div>
      </Card>
      <Card title="Session history" className="max-h-[600px] overflow-auto">
        {d.sessions.map((s) => (
          <div className="line" key={s.id}>
            <span>
              {s.title}
              <small>{local(s.start, d.settings.tz, "MMM d · HH:mm")}</small>
            </span>
            <span>
              {duration(s.minutes)}
              <small>{duration(s.planned)} planned</small>
            </span>
          </div>
        ))}
        {!d.sessions.length && <Empty />}
      </Card>
    </div>
  );
}
