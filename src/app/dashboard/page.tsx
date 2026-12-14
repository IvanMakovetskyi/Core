"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  AudioLines,
  Bell,
  CalendarDays,
  ChartNoAxesColumn,
  CheckCheck,
  ChevronRight,
  Clock3,
  Flag,
  Focus,
  Orbit,
  Plus,
  Sun,
  Paperclip,
  CornerDownLeft,
  Inbox,
  BookOpenCheck,
  Timer,
  ChartSpline,
} from "@/components/icons";
import { useStore, useData, useToday, change } from "@/services/workspace";
import { day, local, duration, dayLabel } from "@/lib/dates";
import { Page, Card, Add, Modal, Empty, Meter } from "@/components/ui";
import { TaskRow } from "@/features/tasking/row";
import {
  addCapture,
  priorities,
  planned,
  minutes,
  focused,
  eligible,
  openEditor,
  available,
} from "@/features/operations";
import { Briefing, Gauge, Heatmap } from "@/features/dashboard/metrics";
import { timedTasks } from "@/features/calendar/planner";
import { OrbitMap } from "@/features/dashboard/orbit";
export default function Dashboard() {
  const d = useData(),
    today = useToday(),
    clock = useStore((s) => s.clock),
    tz = d.settings.tz,
    hour = +local(clock, tz, "H");
  const [area, A] = useState(""),
    [brief, B] = useState(false),
    [value, V] = useState("");
  const tasks = priorities(d, today),
    plan = planned(d, today),
    total = minutes(plan),
    done = plan.filter((t) => t.done),
    focus = focused(d, today);
  const events = d.events
      .filter((e) => e.end > clock)
      .map((e) => ({ ...e, kind: "event" as const })),
    rings = d.reminders
      .filter((r) => eligible(d, r))
      .map((r) => ({ ...r, kind: "reminder" as const, start: r.at }));
  const eventCount = events.filter((e) => day(e.start, tz) === today).length;
  const blocks = timedTasks(d).filter(
    (t) =>
      t.end > clock &&
      !events.some(
        (e) => e.task === t.id && e.start === t.start && e.end === t.end,
      ),
  );
  const agenda = [...events, ...rings, ...blocks]
    .sort((a, b) => a.start.localeCompare(b.start))
    .slice(0, 5);
  const areaTasks = d.tasks.filter((t) => t.area === area && !t.done);
  return (
    <Page
      title="Mission Control"
      actions={
        <>
          <button onClick={() => B(true)}>
            <AudioLines className="violet" />
            Daily briefing
          </button>
          <Add onClick={() => openEditor("task")}>New task</Add>
        </>
      }
    >
      <div className="hero">
        <OrbitMap choose={A} />
        <div className="greeting">
          <div className="row kicker">
            <Sun className="gold" />
            {dayLabel(today, "EEEE, MMMM d, yyyy")}
          </div>
          <h2>
            Good {hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"},{" "}
            {d.settings.name}
            <span>.</span>
          </h2>
          <p>
            You have{" "}
            <strong>
              {tasks.length} {tasks.length === 1 ? "priority" : "priorities"}
            </strong>{" "}
            and{" "}
            <strong>
              {eventCount} upcoming
              {eventCount === 1 ? "event" : "events"}
            </strong>{" "}
            today.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (value.trim()) {
                change(
                  (d) => addCapture(d, value.trim()),
                  "Saved to Quicknote",
                );
                V("");
              } else openEditor("capture");
            }}
          >
            <Plus />
            <input
              aria-label="Quick capture"
              placeholder="Capture a thought, link or idea…"
              value={value}
              onChange={(e) => V(e.target.value)}
            />
            <button
              type="button"
              title="Attach or record"
              className="flat"
              onClick={() => openEditor("capture")}
            >
              <Paperclip />
            </button>
            <button title="Save to Quicknote">
              <CornerDownLeft />
            </button>
          </form>
        </div>
      </div>
      <div className="dashgrid">
        <Card
          title="Today’s priorities"
          icon={Flag}
          actions={
            <Link href="/tasks" className="row">
              View all <ArrowUpRight />
            </Link>
          }
        >
          {tasks.slice(0, 5).map((t) => (
            <TaskRow task={t} key={t.id} />
          ))}
          {!tasks.length && <Empty>All caught up for today.</Empty>}
        </Card>
        <Card
          title="Daily workload"
          icon={ChartNoAxesColumn}
          actions={
            <Link href="/calendar" title="Open calendar">
              <ArrowUpRight />
            </Link>
          }
        >
          <Gauge value={minutes(done)} max={total} />
          {[
            [
              <CheckCheck key="c" />,
              "Tasks complete",
              done.length + " / " + plan.length,
            ],
            [<Focus key="f" />, "Focus time", duration(focus)],
            [<Clock3 key="t" />, "Available", duration(available(d, today))],
          ].map(([icon, title, stat], i) => (
            <div className="line" key={i}>
              <span className="row muted">
                {icon}
                {title}
              </span>
              {stat}
            </div>
          ))}
        </Card>
        <Card
          title="Up next"
          icon={CalendarDays}
          actions={
            <Link href="/calendar" title="View schedule">
              <ArrowUpRight />
            </Link>
          }
        >
          {agenda.map((e) => (
            <button
              key={e.kind + e.id}
              className="agenda flat"
              onClick={() => openEditor(e.kind, e.id)}
            >
              <span
                className={
                  e.kind === "task"
                    ? "mint"
                    : e.kind === "event"
                      ? "blue"
                      : "gold"
                }
              >
                {e.kind === "task" ? (
                  <CheckCheck />
                ) : e.kind === "event" ? (
                  <CalendarDays />
                ) : (
                  <Bell />
                )}
              </span>
              <span className="grow text-left">
                {e.title}
                <small>
                  {day(e.start, tz) === today
                    ? "Today"
                    : dayLabel(day(e.start, tz))}{" "}
                  ·{" "}
                  {e.kind === "task"
                    ? "Task"
                    : e.kind === "event"
                      ? "Event"
                      : "Reminder"}
                </small>
              </span>
              <span className={e.start < clock ? "rose" : "muted"}>
                {local(e.start, tz, "HH:mm")}
              </span>
            </button>
          ))}
          {!agenda.length && <Empty>No upcoming events.</Empty>}
        </Card>
        <Card
          title="Weekly activity"
          icon={ChartNoAxesColumn}
          actions={<small>Focus minutes · last 7 days</small>}
        >
          <Heatmap />
        </Card>
        <Card
          title="Goals"
          icon={Orbit}
          actions={<Link href="/tasks?tab=goals">View goals</Link>}
        >
          {d.goals.map((g) => {
            const rows = d.tasks.filter((t) =>
                d.projects.some((p) => p.goal === g.id && p.id === t.project),
              ),
              n = rows.filter((t) => t.done).length;
            return (
              <div key={g.id} className="mb-4">
                <div className="between">
                  {g.title}
                  <small>
                    {n}/{rows.length}
                  </small>
                </div>
                <Meter value={n / (rows.length || 1)} />
              </div>
            );
          })}
        </Card>
        <Card title="Shortcuts" icon={Focus}>
          {[
            [
              "/inbox",
              "Process inbox",
              d.captures.filter((c) => c.state === "Unprocessed").length,
            ],
            [
              "/knowledge?tab=Recall",
              "Recall notes",
              d.notes.filter((n) => n.due && n.due <= today).length,
            ],
            ["/calendar?tab=Focus", "Start focus", ""],
            ["/review", "Weekly review", ""],
          ].map(([url, label, n], index) => {
            const Icon = [Inbox, BookOpenCheck, Timer, ChartSpline][index];
            return (
              <Link className="line" key={url} href={String(url)}>
                <span className="row">
                  <Icon className="violet" />
                  {label}
                </span>
                <span className="row muted">
                  {n}
                  <ChevronRight />
                </span>
              </Link>
            );
          })}
        </Card>
      </div>
      {area && (
        <Modal title={area + " · Open tasks"} close={() => A("")}>
          {areaTasks.map((t) => (
            <div key={t.id} onClick={() => A("")}>
              <TaskRow task={t} />
            </div>
          ))}
          {!areaTasks.length && <Empty />}
          <Add
            onClick={() => {
              A("");
              openEditor("task", undefined, today, area);
            }}
          >
            New task
          </Add>
        </Modal>
      )}
      {brief && (
        <Modal title="Daily briefing" close={() => B(false)}>
          <Briefing />
        </Modal>
      )}
    </Page>
  );
}
