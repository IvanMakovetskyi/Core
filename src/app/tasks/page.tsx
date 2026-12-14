"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Page, Card, Tabs, Select, Add, Empty } from "@/components/ui";
import { useData, useToday, change } from "@/services/workspace";
import { states, areas, byId, matches, taskDay } from "@/services/model";
import { dayLabel, duration, range } from "@/lib/dates";
import {
  minutes,
  planned,
  openEditor,
  quadrant,
  saveTask,
} from "@/features/operations";
import { Context } from "@/features/tasking/context";
import { TimeRail } from "@/features/tasking/time-rail";
import { completionDay } from "@/features/tasking/statistics";
import { TaskActivity } from "@/features/tasking/activity";
import { TaskRow } from "@/features/tasking/row";
export default function Tasks() {
  const d = useData(),
    today = useToday(),
    initial = useSearchParams().get("tab"),
    [tab, set] = useState(
      initial === "archive"
        ? "Archive"
        : initial === "timeline"
          ? "Timeline"
          : initial === "statistics"
            ? "Statistics"
            : initial === "goals"
              ? "Goals & context"
              : "Matrix",
    ),
    [category, Category] = useState(""),
    [area, A] = useState(""),
    [project, P] = useState(""),
    [q, Q] = useState(""),
    [status, S] = useState(""),
    [sort, F] = useState(
      initial === "archive" ? "Recently completed" : "Priority",
    );
  const archive = tab === "Archive";
  const list = d.tasks
    .filter(
      (t) =>
        !!t.done === archive &&
        (!category || t.category === category) &&
        (!area || t.area === area) &&
        (!project || t.project === project) &&
        matches(t.title + " " + t.details, q) &&
        (!status || status === t.status),
    )
    .sort((a, b) =>
      sort === "Recently completed"
        ? completionDay(b, d.settings.tz).localeCompare(
            completionDay(a, d.settings.tz),
          ) || (b.done || "").localeCompare(a.done || "")
        : sort === "Duration"
          ? b.estimate - a.estimate
          : sort === "Name"
            ? a.title.localeCompare(b.title)
            : (sort === "Priority"
                ? quadrant(a, today) - quadrant(b, today)
                : 0) || (a.deadline || "z").localeCompare(b.deadline || "z"),
    );
  const matrix = tab === "Matrix",
    board = tab === "Kanban",
    timeline = tab === "Timeline";
  const dateOf = (t: (typeof list)[number]) =>
    taskDay(t, d.settings.tz) || "Unscheduled";
  const groups = matrix
    ? ["Do now", "Schedule", "Batch quickly", "Reconsider"]
    : board
      ? states.slice(0, 5)
      : timeline
        ? [...new Set(list.map(dateOf))].sort((a, b) =>
            a === "Unscheduled"
              ? 1
              : b === "Unscheduled"
                ? -1
                : b.localeCompare(a),
          )
        : [archive ? "Completed tasks" : "Tasks"];
  return (
    <Page
      title="Tasking"
      meta={
        d.tasks.filter((t) => !t.done).length +
        " open · " +
        d.tasks.filter((t) => !t.done && t.deadline && t.deadline < today)
          .length +
        " overdue"
      }
      actions={
        <Add onClick={() => openEditor("task", undefined, undefined, area)}>
          New task
        </Add>
      }
    >
      <Tabs
        items={[
          "List",
          "Kanban",
          "Matrix",
          "Timeline",
          "Archive",
          "Statistics",
          "Goals & context",
        ]}
        value={tab}
        onChange={(v) => {
          set(v);
          S("");
          F(v === "Archive" ? "Recently completed" : "Priority");
        }}
      />
      {tab === "Statistics" ? (
        <TaskActivity />
      ) : tab === "Goals & context" ? (
        <Context />
      ) : (
        <>
          {!archive && (
            <Card>
              <div className="between">
                <h2>Weekly workload</h2>
                {range(today, 7).map((date) => {
                  const m = minutes(planned(d, date).filter((t) => !t.done));
                  return (
                    <button
                      key={date}
                      className="flat flex-col grow"
                      onClick={() => openEditor("task", undefined, date)}
                      title="Schedule a task"
                    >
                      <small>
                        {date === today ? "Today" : dayLabel(date, "EEE d")}
                      </small>
                      <div
                        className="bar"
                        style={{ width: Math.min(100, m / 4) + "%" }}
                      />
                      {duration(m)}
                    </button>
                  );
                })}
              </div>
            </Card>
          )}
          <div className="row">
            <input
              placeholder="Search tasks"
              value={q}
              onChange={(e) => Q(e.target.value)}
            />
            <Select
              label="Kanban category"
              placeholder="All categories"
              value={category}
              onChange={Category}
              items={[
                ...new Set(
                  d.tasks.flatMap((t) => (t.category ? [t.category] : [])),
                ),
              ].sort()}
            />
            <Select
              label="Area"
              placeholder="All areas"
              value={area}
              items={areas}
              onChange={A}
            />
            <Select
              label="Project"
              placeholder="All projects"
              items={d.projects}
              value={project}
              onChange={P}
            />
            {!board && !archive && (
              <Select
                label="Status"
                placeholder="All statuses"
                items={states.slice(0, 5)}
                value={status}
                onChange={S}
              />
            )}
            <Select
              label="Sort by"
              items={
                archive
                  ? ["Recently completed", "Duration", "Name"]
                  : ["Priority", "Deadline", "Duration", "Name"]
              }

              value={sort}
              onChange={F}
            />
          </div>
          <div className={matrix ? "cols" : board ? "trio" : "stack"}>
            {groups.length === 0 && <Empty>No matching tasks</Empty>}
            {groups.map((g, i) => {
              const rows = list.filter((t) =>
                matrix
                  ? !t.done && quadrant(t, today) === i
                  : board
                    ? t.status === g
                    : timeline
                      ? dateOf(t) === g
                      : true,
              );
              if (timeline)
                rows.sort((a, b) =>
                  (a.startsAt || "z").localeCompare(b.startsAt || "z"),
                );
              return (
                <div
                  key={g}
                  data-group={g}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const t = byId(
                      d.tasks,
                      e.dataTransfer.getData("text/plain"),
                    );
                    if (t && !t.done && !archive && tab !== "List")
                      change(
                        (x) =>
                          saveTask(
                            x,
                            matrix
                              ? {
                                  ...t,
                                  important: i < 2,
                                  urgency: i % 2 ? "Normal" : "Urgent",
                                }
                              : board
                                ? {
                                    ...t,
                                    status: states[i],
                                    scheduled:
                                      i === 2
                                        ? t.scheduled || today
                                        : t.scheduled,
                                  }
                                : {
                                    ...t,
                                    scheduled: g === "Unscheduled" ? "" : g,
                                    status:
                                      g === "Unscheduled"
                                        ? "Inbox"
                                        : "Scheduled",
                                  },
                          ),
                        "Task moved",
                      );
                  }}
                >
                  <Card
                    className="h-full"
                    title={
                      <>
                        <span
                          className={
                            matrix ? ["rose", "gold", "blue", "mint"][i] : ""
                          }
                        >
                          {g}
                        </span>
                        <small>
                          {rows.length} · {duration(minutes(rows))}
                        </small>
                      </>
                    }
                  >
                    {matrix && (
                      <small>
                        {i < 2 ? "Important" : "Less important"} ·{" "}
                        {i % 2 ? "Not urgent" : "Urgent"}
                      </small>
                    )}
                    {timeline && <TimeRail rows={rows} today={g === today} />}
                    {rows.map((t) => (
                      <TaskRow key={t.id} task={t} compact={board || matrix} />
                    ))}
                    {!rows.length && (
                      <Empty>
                        {archive
                          ? "No completed tasks"
                          : tab === "List"
                            ? "No matches"
                            : "Drop a task here"}
                      </Empty>
                    )}
                  </Card>
                </div>
              );
            })}
          </div>
        </>
      )}
    </Page>
  );
}
