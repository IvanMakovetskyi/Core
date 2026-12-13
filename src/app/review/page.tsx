"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "@/components/icons";
import { week, shift, day, dayLabel, duration, range } from "@/lib/dates";
import { useData, useToday, change } from "@/services/workspace";
import { REVIEW_START, entity, put } from "@/services/model";
import { Page, Tabs, Card, Field, Empty } from "@/components/ui";
import { focused, minutes, planned, openEditor } from "@/features/operations";
import { completionDay } from "@/features/tasking/statistics";
import { TaskRow } from "@/features/tasking/row";
import { Context } from "@/features/tasking/context";
import { Habits } from "@/features/review/habits";
import { Radar } from "@/features/review/radar";
import { Decisions } from "@/features/review/decisions";
import { Briefing } from "@/features/dashboard/metrics";
export default function Review() {
  const d = useData(),
    today = useToday(),
    tz = d.settings.tz,
    [tab, T] = useState(
      useSearchParams().get("tab") === "habits" ? "Habits" : "Weekly",
    ),
    [date, D] = useState(today),
    days = (tab === "Weekly" ? week(date) : [date]).filter(
      (a) => a >= REVIEW_START,
    ),
    next = range(today, 8);
  const due = d.tasks
    .filter(
      (t) =>
        !t.done &&
        t.deadline &&
        (t.deadline < today || next.includes(t.deadline)),
    )
    .sort((a, b) => a.deadline.localeCompare(b.deadline));
  function stats(dates: string[]) {
    const inside = (s: string) => dates.includes(day(s, tz));
    return {
      tasks: d.tasks.filter((t) => dates.includes(completionDay(t, tz))),
      notes: d.notes.filter((n) => inside(n.updated)),
      minutes: dates.reduce((s, a) => s + focused(d, a), 0),
      plan: dates.reduce((s, a) => s + minutes(planned(d, a)), 0),
    };
  }
  const s = stats(days),
    prev = stats(
      days
        .map((a) => shift(a, tab === "Weekly" ? -7 : -1))
        .filter((a) => a >= REVIEW_START),
    ),
    id = tab + " " + days[0],
    record = d.reviews.find((r) => r.title === id),
    max = Math.max(
      1,
      ...days.flatMap((a) => [minutes(planned(d, a)), focused(d, a)]),
    );
  return (
    <Page title="Review & Radar" meta="Progress, reflection and planning">
      <Tabs
        items={[
          "Daily",
          "Weekly",
          "Habits",
          "Goals & context",
          "Decisions",
          "Briefing",
        ]}
        value={tab}
        onChange={T}
      />
      {tab === "Habits" ? (
        <Habits />
      ) : tab === "Decisions" ? (
        <Decisions />
      ) : tab === "Briefing" ? (
        <Card title="Daily briefing">
          <Briefing />
        </Card>
      ) : tab === "Goals & context" ? (
        <Context />
      ) : (
        <>
          <div className="row">
            <button
              aria-label="Previous period"
              disabled={days[0] === REVIEW_START}
              onClick={() =>
                D(
                  shift(date, tab === "Weekly" ? -7 : -1) < REVIEW_START
                    ? REVIEW_START
                    : shift(date, tab === "Weekly" ? -7 : -1),
                )
              }
            >
              <ChevronLeft />
            </button>
            <h2>
              {dayLabel(days[0])}
              {days.length > 1 ? " – " + dayLabel(days.at(-1)!) : ""}
            </h2>
            <button
              aria-label="Next period"
              onClick={() => D(shift(date, tab === "Weekly" ? 7 : 1))}
            >
              <ChevronRight />
            </button>
            <input
              type="date"
              aria-label="Review date"
              min={REVIEW_START}
              value={date}
              onChange={(e) => {
                if (e.target.value >= REVIEW_START) D(e.target.value);
              }}
            />
            <button onClick={() => D(today)}>Today</button>
          </div>
          <div className="trio">
            {[
              ["Completed tasks", s.tasks.length, prev.tasks.length],
              ["Focus time", duration(s.minutes), duration(prev.minutes)],
              ["Notes updated", s.notes.length, prev.notes.length],
            ].map(([label, current, last]) => (
              <Card key={label}>
                <p>{label}</p>
                <div className="metric">{current}</div>
                <small>{last} previous period</small>
              </Card>
            ))}
          </div>
          <Radar data={d} days={days} />
          <div className="cols">
            <Card
              title="Planned tasks vs actual focus"
              actions={<small>{duration(s.plan)} planned</small>}
            >
              {days.map((a) => (
                <div className="line" key={a}>
                  <button
                    className="flat"
                    title="Schedule task"
                    onClick={() => openEditor("task", undefined, a)}
                  >
                    {dayLabel(a, "EEE d")}
                  </button>
                  <div className="grow">
                    <div
                      className="bar"
                      style={{
                        width: (100 * minutes(planned(d, a))) / max + "%",
                      }}
                    />
                    <div
                      className="h-1.5 rounded-md bg-[var(--blue)]"
                      style={{ width: (100 * focused(d, a)) / max + "%" }}
                    />
                  </div>
                  <small>
                    {duration(minutes(planned(d, a)))} /{" "}
                    {duration(focused(d, a))}
                  </small>
                </div>
              ))}
            </Card>
            <Card title="Plan & reflect" key={id}>
              <form
                className="stack"
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  change(
                    (d) =>
                      put(d.reviews, {
                        ...(record || entity(id)),
                        text: String(f.get("text")),
                        planned: Number(f.get("goal")),
                      }),
                    "Plan saved",
                  );
                }}
              >
                <Field label="Focus goal in minutes">
                  <input
                    name="goal"
                    type="number"
                    min={0}
                    defaultValue={record?.planned || 0}
                  />
                </Field>
                <Field label="What mattered? What will you change?">
                  <textarea name="text" defaultValue={record?.text} />
                </Field>
                <button>Save plan</button>
              </form>
              <small>
                {duration(s.minutes)} focused · {duration(record?.planned || 0)}{" "}
                target
              </small>
            </Card>
            <Card title="Completed">
              {s.tasks.map((t) => (
                <TaskRow key={t.id} task={t} compact />
              ))}
              {!s.tasks.length && <Empty />}
            </Card>
            <Card title="Overdue & next 7 days">
              {due.map((t) => (
                <TaskRow key={t.id} task={t} compact />
              ))}
              {!due.length && <Empty />}
            </Card>
          </div>
        </>
      )}
    </Page>
  );
}
