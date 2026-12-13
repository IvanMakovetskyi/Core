import { Check, Clock3 } from "lucide-react";
import { type Task } from "@/services/model";
import { duration } from "@/lib/dates";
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
            {blocked(d, t) ? "Blocked · " : ""}
            {t.area}
            {t.deadline
              ? " · " +
                (t.deadline < today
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
