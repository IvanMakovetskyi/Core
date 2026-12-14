import { useEffect, useRef, useState } from "react";
import { day, dayLabel, duration, local, shift } from "@/lib/dates";
import { useData, useToday } from "@/services/workspace";
import {
  useTaskDrag,
  savePlacement,
  rangeText,
  type Preview,
} from "./use-task-drag";
import { byId } from "@/services/model";
import { available, openEditor } from "../operations";
import {
  type Slot,
  forDate,
  label,
  layout,
  unslotted,
  wallMinutes,
} from "./planner";
import { NowLine } from "./now-line";
import { Card, Modal } from "@/components/ui";
export function Week({
  days,
  all,
  pick,
}: {
  days: string[];
  all: Slot[];
  pick: (day: string) => void;
}) {
  const { bind, preview } = useTaskDrag();
  const d = useData(),
    today = useToday(),
    tz = d.settings.tz,
    viewport = useRef<HTMLDivElement>(null);
  const first = days[0],
    count = days.length,
    [taskDay, show] = useState("");
  const placed = days.flatMap((date) => forDate(all, date, tz));
  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const active = el.querySelector<HTMLElement>(".active-day");
    const target =
      active?.querySelector<HTMLElement>(".calendar-now") ??
      el.querySelector<HTMLElement>(".hours .slot");
    el.scrollTop = target ? target.offsetTop - el.clientHeight * 0.32 : 7 * 52;
    if (active)
      el.scrollLeft =
        active.offsetLeft + (active.clientWidth - el.clientWidth - 54) / 2;
  }, [today, first, count, tz]);
  const pending = d.tasks.filter(
    (t) =>
      !t.done &&
      !placed.some((i) =>
        i.kind === "task"
          ? i.id === t.id
          : i.kind === "event" && i.task === t.id,
      ),
  );
  function drop(id: string, date: string, start: number) {
    const task = byId(pending, id);
    if (task) savePlacement(id, { date, start, minutes: task.estimate });
  }
  const timed = placed.filter((i) => i.kind === "task");
  function jumpTo(id: string) {
    const el = viewport.current;
    const slot = el?.querySelector<HTMLElement>('[data-slot="' + id + '"]');
    if (!el || !slot) return;
    el.scrollTop = slot.offsetTop - el.clientHeight * 0.35;
    el.scrollLeft =
      (slot.closest<HTMLElement>("[data-day]")?.offsetLeft || 0) - 54;
    slot.focus({ preventScroll: true });
  }
  return (
    <>
      <div className="row planner-jump">
        <strong>{new Set(timed.map((t) => t.id)).size} timed tasks</strong>
        {timed.length > 0 && (
          <select
            aria-label="Find timed task"
            value=""
            onChange={(e) => jumpTo(e.target.value)}
          >
            <option value="" disabled>
              Jump to a task…
            </option>
            {[...new Map(timed.map((t) => [t.id, t])).values()].map((t) => (
              <option key={t.id} value={t.id}>
                {t.archived ? "✓ " : ""}
                {local(t.start, tz, "EEE HH:mm")} · {t.title}
              </option>
            ))}
          </select>
        )}
        {placed
          .filter((i) => i.kind === "task" && !i.archived)
          .slice(0, 5)
          .map((i, index) => (
            <button
              className="mint"
              key={i.id + index}
              onClick={() => jumpTo(i.id)}
            >
              {local(i.start, tz, days.length > 1 ? "EEE HH:mm" : "HH:mm")} ·{" "}
              {i.title}
            </button>
          ))}
      </div>
      <div className="agenda-grid" ref={viewport}>
        <div
          style={{
            minWidth: `calc(54px + ${days.length} * var(--day-width))`,
            gridTemplateColumns:
              "54px repeat(" + days.length + ",minmax(var(--day-width),1fr))",
          }}
        >
          <div className="axis">
            <div className="day-head">Time</div>
            {Array.from({ length: 24 }, (_, i) => (
              <small key={i}>{String(i).padStart(2, "0")}:00</small>
            ))}
          </div>
          {days.map((date) => {
            const items = forDate(all, date, tz);
            const linked = unslotted(d, date, items);
            return (
              <div
                key={date}
                data-day={date}
                className={today === date ? "active-day" : ""}
              >
                <div className="day-head">
                  <button className="flat" onClick={() => pick(date)}>
                    {dayLabel(date, "EEE d")}
                  </button>
                  <small>{duration(available(d, date))} free</small>
                  {linked.length > 0 && (
                    <button
                      className="flat mint"
                      draggable={linked.length === 1}
                      onDragStart={(e) =>
                        e.dataTransfer.setData("text/plain", linked[0].id)
                      }
                      onClick={() => show(date)}
                      title={linked.map((t) => t.title).join(", ")}
                    >
                      {linked.length === 1
                        ? linked[0].title
                        : linked.length + " untimed"}
                    </button>
                  )}
                </div>
                <div className="hours">
                  {Array.from({ length: 24 }, (_, i) => {
                    const dateTime =
                      date + "T" + String(i).padStart(2, "0") + ":00";
                    return (
                      <button
                        key={i}
                        className="hour"
                        title={"Schedule " + dateTime}
                        onClick={() => openEditor("event", undefined, dateTime)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          drop(
                            e.dataTransfer.getData("text/plain"),
                            date,
                            i * 60,
                          );
                        }}
                      />
                    );
                  })}
                  {layout(items, date, tz).map(
                    ({ item: e, top, end, lane, group }) => {
                      const time = label(e, date, tz);
                      return (
                        <button
                          key={e.kind + e.id}
                          {...(e.kind === "task" ? bind(e.id) : {})}
                          data-dragging={preview?.id === e.id || undefined}
                          data-slot={e.kind === "task" ? e.id : undefined}
                          title={time + " · " + e.title}
                          className={
                            "slot " +
                            e.color +
                            (e.kind === "task" ? " task-slot" : "") +
                            (end - top < 45 ? " short-slot" : "") +
                            (e.kind === "task" && e.archived
                              ? " archived-slot"
                              : "")
                          }
                          onClick={() => openEditor(e.kind, e.id)}
                          style={{
                            position: "absolute",
                            top: (100 * top) / 1440 + "%",
                            left: (100 * lane) / group.count + "%",
                            width: 100 / group.count + "%",
                            height: Math.max(22, ((end - top) * 52) / 60 - 2),
                          }}
                        >
                          {e.kind === "task" ? (
                            <>
                              {!e.archived && day(e.start, tz) === date && (
                                <b data-edge="start" title="Resize start" />
                              )}
                              <time>{time}</time>
                              <span>
                                {e.archived ? "✓ " : ""}
                                {e.title}
                              </span>
                              {!e.archived &&
                                day(
                                  new Date(Date.parse(e.end) - 1).toISOString(),
                                  tz,
                                ) === date && (
                                  <b data-edge="end" title="Resize end" />
                                )}
                            </>
                          ) : (
                            time + " · " + e.title
                          )}
                        </button>
                      );
                    },
                  )}
                  {preview && <Ghost date={date} p={preview} />}
                  {date === today && <NowLine />}
                  {d.sessions
                    .filter((s) => day(s.start, tz) === date)
                    .map((s) => (
                      <i
                        key={s.id}
                        title={s.title + " · " + duration(s.minutes)}
                        style={{
                          top: (wallMinutes(s.start, tz) * 52) / 60,
                          height: Math.max(2, (s.minutes * 52) / 60),
                        }}
                      />
                    ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <Card
        title="Time blocking"
        actions={
          <small>
            Drag a task to move it. Pull either edge to resize in 5-minute
            steps. <span className="mint">Mint marks show focus sessions</span>
          </small>
        }
      >
        <div className="row">
          {pending.map((t) => (
            <button
              key={t.id}
              draggable
              onDragStart={(e) => e.dataTransfer.setData("text/plain", t.id)}
              onClick={() => openEditor("task", t.id)}
            >
              <span>{t.title}</span>
              <small>{t.timePrefix || duration(t.estimate)}</small>
            </button>
          ))}
          {!pending.length && <p>No open tasks to schedule</p>}
        </div>
      </Card>
      {taskDay && (
        <Modal title={"Tasks · " + dayLabel(taskDay)} close={() => show("")}>
          {unslotted(d, taskDay, forDate(all, taskDay, tz)).map((t) => (
            <button
              key={t.id}
              onClick={() => {
                show("");
                openEditor("task", t.id);
              }}
            >
              <span>{t.title}</span>
              {t.timePrefix && <small>{t.timePrefix}</small>}
            </button>
          ))}
        </Modal>
      )}
    </>
  );
}

function Ghost({ date, p }: { date: string; p: Preview }) {
  const split = date !== p.date;
  if (split && date !== shift(p.date, 1)) return null;
  const top = split ? 0 : p.start;
  const duration = split
    ? p.start + p.minutes - 1440
    : Math.min(p.minutes, 1440 - p.start);
  if (duration <= 0) return null;
  return (
    <div
      className="time-ghost"
      style={{
        top: (100 * top) / 1440 + "%",
        height: (100 * duration) / 1440 + "%",
      }}
    >
      <strong>{rangeText(p)}</strong>
      {p.title}
    </div>
  );
}
