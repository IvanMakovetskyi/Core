import { useState } from "react";
import { format, parseISO } from "date-fns";
import { CalendarDays, ChartColumn, Layers3 } from "@/components/icons";
import { Card, Select, Empty, Meter } from "@/components/ui";
import { useData, useToday } from "@/services/workspace";
import { dayLabel, range, shift, week } from "@/lib/dates";
import { Period, usePeriod } from "../review/period";
import { REVIEW_START, taskDay } from "@/services/model";
import { statistics, completionDay } from "./statistics";
import { TaskRow } from "./row";

export function TaskActivity() {
  const { tasks: all, settings } = useData(),
    period = usePeriod(useToday()),
    today = period.end;
  const [category, filter] = useState(""),
    [picked, select] = useState(today);
  const selected = picked < period.start || picked > today ? today : picked;
  const tasks = all.filter((t) => {
    const date = completionDay(t, settings.tz) || taskDay(t, settings.tz);
    return date
      ? date >= period.start && date <= today
      : period.start === REVIEW_START && today === period.today;
  });
  const visible = tasks.filter(
    (t) => !category || (t.category || "Uncategorized") === category,
  );
  const s = statistics(visible, today, settings.tz);
  const categories = [
    ...new Set(all.map((t) => t.category || "Uncategorized")),
  ].sort();
  const start = period.start,
    days = range(start, 1 + (Date.parse(today) - Date.parse(start)) / 86400000);
  const offset = week(start).indexOf(start);
  const max = Math.max(1, ...s.week.map(s.count));
  const last = shift(today, -1, true);
  function pick(date: string) {
    select(date);
  }
  return (
    <>
      <Period {...period} />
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
          title={"Last " + Math.min(days.length, 7) + " days"}
          icon={ChartColumn}
          actions={
            <small>
              {s.recent} closed ·{" "}
              {(s.recent / Math.min(days.length, 7)).toFixed(1)} per day
            </small>
          }
        >
          <div
            className="weekbars"
            style={{
              gridTemplateColumns:
                "repeat(" + Math.min(7, days.length) + ", minmax(0,1fr))",
            }}
          >
            {s.week
              .filter((a) => a >= start)
              .map((date) => (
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
            <small>
              {today === period.today ? "Today" : dayLabel(today)} ·{" "}
              {s.count(today)}
            </small>
            {last >= start && (
              <small>
                {dayLabel(last)} · {s.count(last)} a month ago
              </small>
            )}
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
                  <Meter
                    value={rows.length ? done / rows.length : 0}
                    color="var(--mint)"
                  />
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
          <small>
            {dayLabel(start, "MMM d, yyyy")} – {dayLabel(today, "MMM d, yyyy")}
          </small>
        }
      >
        <div className="calendar-scroll">
          <div
            className="activity-year"
            style={{
              minWidth: Math.ceil((days.length + offset) / 7) * 16,
              maxWidth: Math.max(
                100,
                Math.ceil((days.length + offset) / 7) * 36,
              ),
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
                  {(i === 0 || (date.endsWith("-01") && i >= 12)) && (
                    <small
                      style={{
                        whiteSpace: "nowrap",
                        gridColumn: col,
                        gridRow: 1,
                      }}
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
