import { useState } from "react";
import { format, parseISO, getDaysInYear } from "date-fns";
import { CalendarDays, ChartColumn, Layers3 } from "lucide-react";
import { Card, Select, Empty, Meter } from "@/components/ui";
import { useData, useToday } from "@/services/workspace";
import { dayLabel, range, shift, week } from "@/lib/dates";
import { statistics } from "./statistics";
import { TaskRow } from "./row";

export function TaskActivity() {
  const { tasks, settings } = useData(),
    today = useToday();
  const [category, filter] = useState(""),
    [year, setYear] = useState(today.slice(0, 4)),
    [selected, select] = useState(today);
  const visible = tasks.filter(
    (t) => !category || (t.category || "Uncategorized") === category,
  );
  const s = statistics(visible, today, settings.tz);
  const categories = [
    ...new Set(tasks.map((t) => t.category || "Uncategorized")),
  ].sort();
  const years = [
    ...new Set([today, ...s.dated.keys(), year].map((d) => d.slice(0, 4))),
  ]
    .sort()
    .reverse();
  const start = year + "-01-01",
    days = range(start, getDaysInYear(parseISO(start)));
  const offset = week(start).indexOf(start);
  const max = Math.max(1, ...s.week.map(s.count));
  const last = shift(today, -1, true);
  function pick(date: string) {
    select(date);
    setYear(date.slice(0, 4));
  }
  return (
    <>
      <div className="between">
        <div>
          <h2>Task activity</h2>
          <small>
            {visible.length} tasks · {s.done} completed · {s.undated} without a
            completion date
          </small>
        </div>
        <Select
          label="Activity category"
          value={category}
          items={categories}
          placeholder="All categories"
          onChange={filter}
        />
      </div>
      <div className="quad">
        {[
          ["Current streak", s.current, "consecutive days", "mint"],
          ["Best streak", s.best, "consecutive days", "violet"],
          [
            "Max in one day",
            s.count(s.peak),
            s.peak ? dayLabel(s.peak, "MMM d, yyyy") : "No completions",
            "gold",
          ],
          [
            "Dated completions",
            s.done - s.undated,
            s.average.toFixed(1) + " per active day",
            "blue",
          ],
        ].map(([label, value, caption, color]) => (
          <Card key={label}>
            <p>{label}</p>
            <div className={"metric " + color}>{value}</div>
            <small>{caption}</small>
          </Card>
        ))}
      </div>
      <div className="cols">
        <Card
          title="Last 7 days"
          icon={ChartColumn}
          actions={
            <small>
              {s.recent} closed · {(s.recent / 7).toFixed(1)} per day
            </small>
          }
        >
          <div className="weekbars">
            {s.week.map((date) => (
              <button
                key={date}
                className="flat"
                title={date}
                onClick={() => pick(date)}
                aria-pressed={selected === date}
              >
                <strong>{s.count(date)}</strong>
                <i
                  style={{ height: Math.max(3, (s.count(date) / max) * 100) }}
                />
                <small>{dayLabel(date, "EEE")}</small>
              </button>
            ))}
          </div>
          <div className="between">
            <small>Today · {s.count(today)}</small>
            <small>
              {dayLabel(last)} · {s.count(last)} a month ago
            </small>
          </div>
          <div className="row mt-4">
            {s.tags.length ? (
              s.tags.slice(0, 4).map(([tag, n]) => (
                <span key={tag} className="chip violet">
                  {tag} · {n}
                </span>
              ))
            ) : (
              <small>No tags this week</small>
            )}
          </div>
        </Card>
        <Card
          title="By category"
          icon={Layers3}
          actions={<small>Completed / total</small>}
        >
          <div className="category-bars">
            {categories.map((c) => {
              const rows = tasks.filter(
                  (t) => (t.category || "Uncategorized") === c,
                ),
                done = rows.filter((t) => t.done).length;
              return (
                <button
                  key={c}
                  className="flat"
                  aria-pressed={category === c}
                  onClick={() => filter(category === c ? "" : c)}
                >
                  <span>{c}</span>
                  <Meter value={done / rows.length} color="var(--mint)" />
                  <small>
                    {done} / {rows.length}
                  </small>
                </button>
              );
            })}
          </div>
        </Card>
      </div>
      <Card
        title="Completion calendar"
        icon={CalendarDays}
        actions={
          <Select
            label="Calendar year"
            items={years}
            value={year}
            onChange={(y) =>
              pick(y === today.slice(0, 4) ? today : y + "-01-01")
            }
          />
        }
      >
        <div className="calendar-scroll">
          <div
            className="activity-year"
            style={{
              gridTemplateColumns:
                "repeat(" +
                Math.ceil((days.length + offset) / 7) +
                ",minmax(0,1fr))",
            }}
          >
            {days.map((date, i) => {
              const col = 1 + Math.floor((offset + i) / 7),
                row = 2 + ((offset + i) % 7),
                count = s.count(date);
              return (
                <div key={date} className="contents">
                  {date.endsWith("-01") && (
                    <small
                      style={{ gridColumn: col + " / span 3", gridRow: 1 }}
                    >
                      {format(parseISO(date), "MMM")}
                    </small>
                  )}
                  <button
                    aria-label={date + " · " + count + " completed"}
                    aria-pressed={selected === date}
                    title={date + " · " + count}
                    onClick={() => pick(date)}
                    style={{
                      gridColumn: col,
                      gridRow: row,
                      background: count
                        ? "color-mix(in srgb, var(--accent) " +
                          (22 + (78 * count) / s.count(s.peak)) +
                          "%, var(--raised))"
                        : "var(--raised)",
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>
        <div className="between mt-4">
          <h2>{dayLabel(selected, "EEE, MMM d, yyyy")}</h2>
          <small>
            {s.count(selected)} completed · Darker days have fewer tasks
          </small>
        </div>
        {s.dated
          .get(selected)
          ?.map((task) => <TaskRow key={task.id} task={task} />) || (
          <Empty>No tasks completed on this date</Empty>
        )}
      </Card>
    </>
  );
}
