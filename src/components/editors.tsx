import { useEffect } from "react";
import {
  useData,
  useStore,
  change,
  notify,
  current,
} from "@/services/workspace";
import { areas, byId, newTask, put, entity } from "@/services/model";
import {
  openEditor,
  useEditor,
  elapsed,
  eligible,
  finish,
} from "@/features/operations";
import { TaskEditor } from "@/features/tasking/editor";
import { ScheduleEditor } from "@/features/schedule/editors";
import { Capture } from "@/features/quicknote/capture";
export function Editors() {
  const editor = useEditor((s) => s.editor),
    d = useData(),
    clock = useStore((s) => s.clock);
  useEffect(() => {
    const data = current();
    const due = data.reminders.filter(
      (r) => eligible(data, r) && !r.notified && r.at <= clock,
    );
    const finished =
      data.timer?.run &&
      elapsed(data.timer, clock) >= data.timer.minutes * 60000;
    if (due.length || finished) {
      change((x) => {
        due.forEach((r) => {
          put(x.reminders, { ...r, notified: true });
          x.history.unshift({
            ...entity(r.title),
            detail: x.settings.notify ? "In-app alert" : "Muted",
          });
        });
        if (finished) finish(x);
      });
      if (data.settings.notify)
        notify(
          [finished ? "Focus finished" : "", ...due.map((r) => r.title)]
            .filter(Boolean)
            .join(" · "),
        );
    }
  }, [clock]);
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        document.querySelector("dialog[open]") ||
        /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName)
      )
        return;
      if (e.key === "n" || e.key === "c") {
        e.preventDefault();
        openEditor(e.key === "n" ? "task" : "capture");
      }
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, []);
  if (!editor) return null;
  const { kind, id, date, area } = editor;
  if (kind === "task")
    return (
      <TaskEditor
        task={
          byId(d.tasks, id || "") || {
            ...newTask(""),
            area: areas.find((a) => a === area) || "Craft",
            scheduled: date || "",
            status: date ? "Scheduled" : "Inbox",
          }
        }
      />
    );
  if (kind === "capture") return <Capture id={id} />;
  return <ScheduleEditor kind={kind} id={id} date={date} />;
}
