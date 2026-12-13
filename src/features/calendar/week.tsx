import { useEffect, useRef, useState } from "react";
import { day, dayLabel, duration, local, offset, utc } from "@/lib/dates";
import { useData, useToday, change } from "@/services/workspace";
import { byId, entity, put } from "@/services/model";
import { available, openEditor, planned } from "../operations";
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
    [taskDay, show] = useState("");
  useEffect(() => {
    const el = viewport.current;
    if (el) {
      el.scrollTop = 7 * 52;
      const active = el.querySelector<HTMLElement>(".active-day");
      if (active) el.scrollLeft = active.offsetLeft - el.clientWidth / 2;
    }
  }, [today, first]);
  const time = (iso: string) =>
    Number(local(iso, tz, "H")) + Number(local(iso, tz, "m")) / 60;
  const pending = d.tasks.filter(
    (t) =>
      !t.done &&
      !d.events.some((e) => e.task === t.id && days.includes(day(e.start, tz))),
  );
  function drop(id: string, start: string) {
    const t = byId(pending, id);
    if (!t) return;
    change((x) => {
      put(x.tasks, { ...t, scheduled: day(start, tz), status: "Scheduled" });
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
            gridTemplateColumns:
              "54px repeat(" + days.length + ",minmax(114px,1fr))",
          }}
        >
          <div className="axis">
            <div className="day-head">Time</div>
            {Array.from({ length: 24 }, (_, i) => (
              <small key={i}>{String(i).padStart(2, "0")}:00</small>
            ))}
          </div>
          {days.map((date) => {
            const items = [
              ...d.events
                .filter(
                  (e) =>
                    day(e.start, tz) <= date &&
                    day(offset(e.end, -1), tz) >= date,
                )
                .map((e) => ({
                  ...e,
                  color: e.block ? "violet" : "blue",
                  kind: "event" as const,
                })),
              ...d.reminders
                .filter((r) => !r.done && day(r.at, tz) === date)
                .map((r) => ({
                  ...r,
                  start: r.at,
                  end: offset(r.at, 30),
                  kind: "reminder" as const,
                  color: "gold",
                })),
            ].sort((a, b) => a.start.localeCompare(b.start));
            const linked = planned(d, date).filter(
              (t) =>
                !t.done &&
                !items.some((e) => e.kind === "event" && e.task === t.id),
            );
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
                      {linked.length} tasks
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
                  {items.map((e) => {
                    const start = day(e.start, tz) === date ? time(e.start) : 0,
                      end = day(e.end, tz) === date ? time(e.end) : 24;
                    const overlaps = items.filter(
                      (b) => b.start < e.end && b.end > e.start,
                    );
                    return (
                      <button
                        key={e.id}
                        title={e.title}
                        className={"slot " + e.color}
                        onClick={() => openEditor(e.kind, e.id)}
                        style={{
                          position: "absolute",
                          top: start * 52,
                          left:
                            (100 * overlaps.indexOf(e)) / overlaps.length + "%",
                          width: 100 / overlaps.length + "%",
                          height: Math.max(27, (end - start) * 52 - 2),
                        }}
                      >
                        {local(e.start, tz, "HH:mm")} · {e.title}
                      </button>
                    );
                  })}
                  {d.sessions
                    .filter((s) => day(s.start, tz) === date)
                    .map((s) => (
                      <i
                        key={s.id}
                        title={s.title + " · " + duration(s.minutes)}
                        style={{
                          top: time(s.start) * 52,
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
          {planned(d, taskDay)
            .filter(
              (t) =>
                !t.done &&
                !d.events.some(
                  (e) => e.task === t.id && day(e.start, tz) === taskDay,
                ),
            )
            .map((t) => (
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
