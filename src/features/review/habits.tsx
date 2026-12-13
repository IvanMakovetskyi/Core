import { useState } from "react";
import { Activity, Moon, CalendarDays } from "lucide-react";
import { Card, Empty, Meter, Select } from "@/components/ui";
import { useData } from "@/services/workspace";
import { dayLabel, shift } from "@/lib/dates";
import type { Habit } from "@/services/model";

const labels = {
  morning: "Morning routine",
  silence: "Silence",
  walking: "Walking",
  desire: "Desire",
  teeth: "Brushing teeth",
  shower: "Shower",
};
const measures = {
  sleep: "Sleep hours",
  perception: "Self-perception",
  productivity: "Productivity",
  mafia: "Mafia",
};
type Measure = keyof typeof measures;

function Trend({
  rows,
  metric,
  choose,
  selected,
}: {
  rows: Habit[];
  metric: Measure;
  choose: (v: string) => void;
  selected: string;
}) {
  const points = rows.flatMap((r) =>
    r[metric] === null ? [] : [{ id: r.id, y: r[metric] }],
  );
  const avg = points.reduce((s, p) => s + p.y, 0) / points.length;
  const max =
    metric === "perception" ? 100 : Math.max(1, ...points.map((p) => p.y));
  const start = Date.parse(rows[0].id),
    span = Date.parse(rows.at(-1)!.id) - start;
  const x = (id: string) =>
    span ? 10 + (480 * (Date.parse(id) - start)) / span : 250;
  const y = (v: number) => 140 - (130 * v) / max;
  const color = metric === "sleep" ? "var(--blue)" : "var(--accent)";
  return (
    <Card
      title={measures[metric]}
      icon={metric === "sleep" ? Moon : Activity}
      actions={<small>{points.length} entries</small>}
    >
      {points.length ? (
        <>
          <div className="row">
            <strong className="metric" style={{ color }}>
              {avg.toFixed(1)}
            </strong>
            <small>
              average · {Math.min(...points.map((p) => p.y))} to {maxOf(points)}
            </small>
          </div>
          <svg
            className="trend"
            viewBox="0 0 500 152"
            role="img"
            aria-label={measures[metric] + " over time"}
          >
            {[0, 0.25, 0.5, 0.75, 1].map((n) => (
              <path
                key={n}
                d={"M10 " + y(n * max) + " h480"}
                stroke="var(--border)"
              />
            ))}
            <path
              d={points
                .map(
                  (p, i) =>
                    (i && shift(points[i - 1].id, 1) === p.id ? "L" : "M") +
                    x(p.id) +
                    " " +
                    y(p.y),
                )
                .join(" ")}
              fill="none"
              stroke={color}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {points.map((p) => (
              <circle
                key={p.id}
                cx={x(p.id)}
                cy={y(p.y)}
                r={p.id === selected ? 5 : 3}
                fill={p.id === selected ? "var(--gold)" : color}
                onClick={() => choose(p.id)}
              >
                <title>{p.id + " · " + p.y}</title>
              </circle>
            ))}
          </svg>
          <div className="between">
            <small>{dayLabel(rows[0].id, "MMM d")}</small>
            <small>{dayLabel(rows.at(-1)!.id, "MMM d, yyyy")}</small>
          </div>
        </>
      ) : (
        <Empty>No readings in this period</Empty>
      )}
    </Card>
  );
}

function maxOf(points: { y: number }[]) {
  return Math.max(...points.map((p) => p.y));
}

export function Habits() {
  const data = useData(),
    [month, set] = useState(""),
    [selected, choose] = useState("");
  const all = [...(data.habits || [])].sort((a, b) => a.id.localeCompare(b.id));
  const rows = all.filter((r) => r.id.startsWith(month));
  const active = rows.find((r) => r.id === selected) || rows.at(-1);
  if (!active)
    return (
      <Card title="Daily habits">
        <Empty>
          Import habits from Settings → Integrations to see your diary trends.
        </Empty>
      </Card>
    );
  return (
    <>
      <div className="between">
        <div>
          <h2>{rows.length} diary days</h2>
          <small>
            Only recorded values count. Breaks in the line indicate missing
            days.
          </small>
        </div>
        <Select
          label="Diary period"
          value={month}
          onChange={(m) => {
            set(m);
            choose("");
          }}
          placeholder="All months"
          items={[...new Set(all.map((r) => r.id.slice(0, 7)))]
            .reverse()
            .map((id) => ({ id, title: dayLabel(id + "-01", "MMMM yyyy") }))}
        />
      </div>
      <div className="cols">
        {(["perception", "sleep"] as const).map((key) => (
          <Trend
            key={key}
            rows={rows}
            metric={key}
            selected={active.id}
            choose={choose}
          />
        ))}
      </div>
      <div className="cols">
        <Card
          title="Habit consistency"
          className="stack"
          actions={<small>Yes / recorded</small>}
        >
          {(Object.keys(labels) as (keyof typeof labels)[]).map((key) => {
            const yes = rows.filter((r) => r[key]).length,
              total = rows.filter((r) => r[key] !== null).length;
            return (
              <div key={key}>
                <div className="between">
                  <span>{labels[key]}</span>
                  <small>
                    {total
                      ? yes +
                        " / " +
                        total +
                        " · " +
                        Math.round((yes * 100) / total) +
                        "%"
                      : "No entries"}
                  </small>
                </div>
                <Meter
                  value={total ? yes / total : 0}
                  color={key === "desire" ? "var(--gold)" : "var(--mint)"}
                />
              </div>
            );
          })}
        </Card>
        <Card
          title="Daily record"
          icon={CalendarDays}
          className="stack"
          actions={
            <Select
              label="Diary day"
              items={rows.map((r) => r.id).reverse()}
              value={active.id}
              onChange={choose}
            />
          }
        >
          {active.word && <h2 className="violet">{active.word}</h2>}
          <div className="between">
            <span>Fell asleep · {active.bedtime || "—"}</span>
            <span>Woke up · {active.wake || "—"}</span>
          </div>
          <div className="cols">
            {(Object.keys(measures) as Measure[]).map((k) => (
              <div key={k}>
                <small>{measures[k]}</small>
                <strong>{active[k] ?? "—"}</strong>
              </div>
            ))}
          </div>
          <div className="row">
            {(Object.keys(labels) as (keyof typeof labels)[]).map((k) => (
              <span
                key={k}
                className={
                  "chip " +
                  (active[k] === null ? "muted" : active[k] ? "mint" : "rose")
                }
              >
                {labels[k]} ·{" "}
                {active[k] === null ? "—" : active[k] ? "Yes" : "No"}
              </span>
            ))}
          </div>
          {!!active.events.length && <p>{active.events.join(" · ")}</p>}
        </Card>
      </div>
      <div className="cols">
        {(["productivity", "mafia"] as const).map(
          (key) =>
            rows.some((r) => r[key] !== null) && (
              <Trend
                key={key}
                rows={rows}
                metric={key}
                selected={active.id}
                choose={choose}
              />
            ),
        )}
      </div>
    </>
  );
}
