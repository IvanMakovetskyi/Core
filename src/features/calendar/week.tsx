import { useEffect, useRef, useState } from "react";
import { day, dayLabel, duration, local, offset, utc } from "@/lib/dates";
import { useData, useToday, change } from "@/services/workspace";
import { byId, entity, put } from "@/services/model";
import { available, openEditor } from "../operations";
import {
  schedule,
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
  pick,
}: {
  days: string[];
  pick: (day: string) => void;
}) {
  const d = useData(),
    today = useToday(),
    tz = d.settings.tz,
    viewport = useRef<HTMLDivElement>(null);
  const first = days[0],
    count = days.length,
    [taskDay, show] = useState("");
  const all = schedule(d);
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
  function drop(id: string, start: string) {
    const t = byId(pending, id);
    if (!t) return;
    change((x) => {
      const timePrefix = t.timePrefix
        ? local(start, tz, "HH:mm") +
          " - " +
          local(offset(start, t.estimate), tz, "HH:mm") +
          " "
        : "";
      put(x.tasks, {
        ...t,
        timePrefix,
        scheduled: day(start, tz),
        status: "Scheduled",
      });
      if (timePrefix) return;
      x.events.push({
        ...entity(t.title),
        task: t.id,
        start,
        end: offset(start, t.estimate),
        block: true,
      });
    }, "Task scheduled");
  }
  return (
    <>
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
              <div key={date} className={today === date ? "active-day" : ""}>
                <div className="day-head">
                  <button className="flat" onClick={() => pick(date)}>
                    {dayLabel(date, "EEE d")}
                  </button>
                  <small>{duration(available(d, date))} free</small>
                  {linked.length > 0 && (
                    <button
                      className="flat mint"
                      onClick={() => show(date)}
                      title={linked.map((t) => t.title).join(", ")}
                    >
                      {linked.length} untimed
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
                            utc(dateTime, tz),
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
                          title={time + " · " + e.title}
                          className={
                            "slot " +
                            e.color +
                            (e.kind === "task" ? " task-slot" : "") +
                            (end - top < 45 ? " short-slot" : "")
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
                              <time>{time}</time>
                              <span>{e.title}</span>
                            </>
                          ) : (
                            time + " · " + e.title
                          )}
                        </button>
                      );
                    },
                  )}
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
            Drag an open task to an hour or select a slot ·{" "}
            <span className="mint">Mint marks show focus sessions</span>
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
