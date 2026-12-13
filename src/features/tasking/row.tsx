import { Check, Clock3 } from "@/components/icons";
import { taskTimes, type Task } from "@/services/model";
import { duration, day } from "@/lib/dates";
import { useData, useToday } from "@/services/workspace";
import { blocked, openEditor, quadrant, toggle } from "../operations";
export function TaskRow({
  task: t,
  compact = false,
}: {
  task: Task;
  compact?: boolean;
}) {
  const d = useData(),
    [start, end] = taskTimes(t),
    today = useToday(),
    q = quadrant(t, today);
  return (
    <div
      className="taskline"
      draggable={!t.done}
      onDragStart={(e) => e.dataTransfer.setData("text/plain", t.id)}
    >
      <button
        className="check"
        aria-label={(t.done ? "Reopen " : "Complete ") + t.title}
        onClick={() => toggle(t)}
      >
        {t.done && <Check />}
      </button>
      <button
        className="flat text-left grow justify-start"
        onClick={() => openEditor("task", t.id)}
      >
        <span className={t.done ? "line-through muted" : ""}>
          {t.title}
          <small>
            {start && (
              <strong className="blue">
                {start}–{end}
                {end <= start ? " +1" : ""} ·{" "}
              </strong>
            )}
            {blocked(d, t) ? "Blocked · " : ""}
            {t.category || t.area}
            {t.scheduled && " · Scheduled " + t.scheduled}
            {t.done &&
              " · Completed " +
                (t.done === "undated"
                  ? "(date unknown)"
                  : t.done.endsWith("Z")
                    ? day(t.done, d.settings.tz)
                    : t.done)}
            {t.deadline
              ? " · " +
                (!t.done && t.deadline < today
                  ? "Overdue"
                  : t.deadline === today
                    ? "Due today"
                    : t.deadline)
              : ""}
          </small>
        </span>
      </button>
      {!compact && (
        <span className={"chip " + ["rose", "gold", "blue", "mint"][q]}>
          {["High", "Medium", "Medium", "Low"][q]}
        </span>
      )}
      <small className="row">
        <Clock3 />
        {duration(t.estimate)}
      </small>
    </div>
  );
}
