import { useState } from "react";
import { Activity, Moon, CalendarDays } from "@/components/icons";
import { Card, Empty, Meter, Select } from "@/components/ui";
import { Period, usePeriod } from "./period";
import { useData, useToday } from "@/services/workspace";
import { dayLabel, shift, range } from "@/lib/dates";
import type { Habit } from "@/services/model";

const labels = {
  morning: "Morning routine",
  silence: "Silence",
  walking: "Walking",
  desire: "Desire",
};
const measures = {
  sleep: "Sleep hours",
  perception: "Self-perception",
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
  const chosen = points.find((p) => p.id === selected);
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
          <div className="between">
            <small>{dayLabel(selected, "MMM d")}</small>
            <strong style={{ color }}>
              {chosen?.y ?? "—"}
              {chosen && (metric === "sleep" ? " h" : " / 100")}
            </strong>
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
            {chosen && (
              <path
                d={"M" + x(selected) + " 8 V142"}
                stroke="var(--gold)"
                strokeDasharray="4 4"
              />
            )}
            <path
              d={"M10 " + y(avg) + " h480"}
              stroke={color}
              opacity=".45"
              strokeDasharray="5 5"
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
    period = usePeriod(useToday()),
    [selected, choose] = useState("");
  const all = [...(data.habits || [])].sort((a, b) => a.id.localeCompare(b.id));
  const rows = all.filter((r) => r.id >= period.start && r.id <= period.end);
  const dates = range(
    period.start,
    1 + (Date.parse(period.end) - Date.parse(period.start)) / 86400000,
  );
  const lookup = new Map(rows.map((r) => [r.id, r]));
  const picker = <Period {...period} />;

  const active = rows.find((r) => r.id === selected) || rows.at(-1);
  if (!active)
    return (
      <>
        {picker}
        <Card title="Daily habits">
          <Empty>
            {all.length
              ? "No entries in this period. Choose another date range."
              : "Import habits from Settings → Integrations to see your diary trends."}
          </Empty>
        </Card>
      </>
    );
  return (
    <>
      {picker}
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
          value={
            period.start.slice(0, 7) === period.end.slice(0, 7)
              ? period.start.slice(0, 7)
              : ""
          }
          onChange={(m) => {
            if (!m) period.update(all[0].id, period.today);
            else period.update(m + "-01", shift(shift(m + "-01", 1, true), -1));
            choose("");
          }}
          placeholder="Date range"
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
                <div className="habit-grid">
                  {dates.map((date) => {
                    const value = lookup.get(date)?.[key],
                      hint =
                        date +
                        " · " +
                        labels[key] +
                        " · " +
                        (value == null ? "Unrecorded" : value ? "Yes" : "No");
                    return (
                      <button
                        key={date}
                        disabled={!lookup.has(date)}
                        title={hint}
                        aria-label={hint}
                        aria-pressed={date === active.id}
                        onClick={() => choose(date)}
                        data-value={
                          value == null ? "blank" : value ? "yes" : "no"
                        }
                      />
                    );
                  })}
                </div>
                <Meter
                  value={total ? yes / total : 0}
                  color={key === "desire" ? "var(--gold)" : "var(--mint)"}
                />
              </div>
            );
          })}
          <small>
            <span className="mint">Yes</span> · <span className="rose">No</span>{" "}
            · Gray means unrecorded. Select a day to inspect it.
          </small>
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
    </>
  );
}
