"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "@/components/icons";
import { Page, Card, Add, Tabs } from "@/components/ui";
import { Week } from "@/features/calendar/week";
import { Focus } from "@/features/calendar/focus";
import { focused, minutes, planned, openEditor } from "@/features/operations";
import {
  day,
  dayLabel,
  duration,
  local,
  offset,
  range,
  shift,
  week,
} from "@/lib/dates";
import { useData, useToday } from "@/services/workspace";
export default function Calendar() {
  const d = useData(),
    tz = d.settings.tz,
    today = useToday(),
    [date, D] = useState(today),
    [tab, T] = useState(
      useSearchParams().get("tab") === "Focus" ? "Focus" : "Week",
    ),
    month = tab === "Month",
    one = tab === "Day";
  const days = one
    ? [date]
    : month
      ? range(week(date.slice(0, 7) + "-01")[0], 42)
      : week(date);
  function move(n: number) {
    D(shift(date, n * (tab === "Week" ? 7 : 1), month));
  }
  return (
    <Page
      title="Calendar & Focus"
      meta={tz + " · Google Calendar disconnected"}
      actions={
        <Add onClick={() => openEditor("event", undefined, date)}>
          New event
        </Add>
      }
    >
      <div className="between">
        <Tabs
          items={["Day", "Week", "Month", "Focus"]}
          value={tab}
          onChange={T}
        />
        {tab !== "Focus" && (
          <div className="row">
            <h2>{dayLabel(date, "MMMM yyyy")}</h2>
            <button onClick={() => move(-1)} aria-label="Previous">
              <ChevronLeft />
            </button>
            <button onClick={() => D(today)}>Today</button>
            <button onClick={() => move(1)} aria-label="Next">
              <ChevronRight />
            </button>
          </div>
        )}
      </div>
      {tab === "Focus" ? (
        <Focus />
      ) : (
        <>
          {month ? (
            <div className="calwrap">
              <div className={"calendar " + "month-grid"}>
                {days.map((a) => {
                  const tasks = planned(d, a),
                    items = [
                      ...d.events
                        .filter(
                          (e) =>
                            day(e.start, tz) <= a &&
                            day(offset(e.end, -1), tz) >= a,
                        )
                        .map((e) => ({
                          id: e.id,
                          title: e.title,
                          time: e.start,
                          color: e.block ? "violet" : "blue",
                          kind: "event" as const,
                          end: e.end,
                        })),
                      ...d.reminders
                        .filter((r) => !r.done && day(r.at, tz) === a)
                        .map((r) => ({
                          id: r.id,
                          title: r.title,
                          time: r.at,
                          color: "gold",
                          kind: "reminder" as const,
                          end: "",
                        })),
                    ].sort((a, b) => a.time.localeCompare(b.time));
                  return (
                    <div
                      key={a}
                      className={
                        (a === today ? "today " : "") + (month ? "month" : "")
                      }
                    >
                      <button
                        className="flat w-full"
                        onClick={() => {
                          D(a);
                          T("Day");
                        }}
                      >
                        {dayLabel(a, "EEE d")}
                      </button>

                      {items.map((i) => (
                        <button
                          key={i.id}
                          onClick={() => openEditor(i.kind, i.id)}
                          className={"slot " + i.color}
                        >
                          {local(i.time, tz, "HH:mm")}
                          <br />
                          {i.title}
                        </button>
                      ))}
                      {tasks.map((t) => (
                        <button
                          key={t.id}
                          className={
                            "slot mint " + (t.done ? "line-through" : "")
                          }
                          onClick={() => openEditor("task", t.id)}
                        >
                          <span>{t.title}</span>
                          <small>{t.timePrefix || duration(t.estimate)}</small>
                        </button>
                      ))}
                      <button
                        className="flat w-full"
                        aria-label={"Schedule on " + a}
                        onClick={() => openEditor("event", undefined, a)}
                      >
                        <Plus />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <Week
              days={days}
              pick={(a) => {
                D(a);
                T("Day");
              }}
            />
          )}
          <Card
            title="Workload distribution"
            actions={<small>Availability from 08:00 to 22:00</small>}
          >
            <div className="between">
              {week(date).map((a) => (
                <div key={a} className="grow">
                  <small>{dayLabel(a, "EEE")}</small>
                  {duration(minutes(planned(d, a)))} planned
                  <div
                    className="bar"
                    style={{
                      width: Math.min(100, minutes(planned(d, a)) / 5) + "%",
                    }}
                  />
                  <small>{duration(focused(d, a))} focused</small>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
    </Page>
  );
}
