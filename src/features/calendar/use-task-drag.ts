import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type KeyboardEvent,
} from "react";
import { change, useData } from "@/services/workspace";
import {
  byId,
  minuteLabel,
  rescheduleTask,
  taskDay,
  taskTimes,
  type Placement,
  type Task,
} from "@/services/model";
import { shift } from "@/lib/dates";

type Mode = "move" | "start" | "end";
export type Preview = Placement & { id: string; title: string };
const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(n, max));
export function savePlacement(id: string, placement: Placement) {
  return change((d) => rescheduleTask(d, id, placement), "Task scheduled", id);
}
export function rangeText(p: Placement) {
  return (
    minuteLabel(p.start) +
    "–" +
    minuteLabel(p.start + p.minutes) +
    (p.start + p.minutes >= 1440 ? " +1" : "")
  );
}

export function adjust(
  t: Task,
  date: string,
  mode: Mode,
  delta: number,
  days: number,
): Preview {
  const [h, m] = taskTimes(t)[0].split(":").map(Number);
  const first = h * 60 + m;
  const last = first + t.estimate;
  const start =
    mode === "start"
      ? clamp(first + delta, Math.max(0, last - 1440), last - 5)
      : mode === "move"
        ? clamp(first + delta, 0, 1439)
        : first;
  const minutes =
    mode === "end"
      ? clamp(t.estimate + delta, 5, 1440)
      : mode === "start"
        ? last - start
        : t.estimate;
  return {
    id: t.id,
    title: t.title,
    date: shift(date, (mode === "move" ? days : 0) + Math.floor(start / 1440)),
    start: (start + 1440) % 1440,
    minutes,
  };
}

export function useTaskDrag() {
  const d = useData();
  const [preview, setPreview] = useState<Preview>();
  const cancel = useRef<(() => void) | null>(null);
  const moved = useRef(false);
  useEffect(() => () => cancel.current?.(), []);
  function bind(id: string, scale?: number) {
    const task = byId(d.tasks, id);
    if (!task || task.done || !task.startsAt) return {};
    const t = task;
    const date = taskDay(t, d.settings.tz);
    return {
      onClickCapture(e: React.MouseEvent<HTMLButtonElement>) {
        if (moved.current && e.detail) {
          e.preventDefault();
          e.stopPropagation();
        }
      },
      onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
        const direction = ["ArrowUp", "ArrowLeft"].includes(e.key)
          ? -1
          : ["ArrowDown", "ArrowRight"].includes(e.key)
            ? 1
            : 0;
        if (!direction) return;
        e.preventDefault();
        const dayMove =
          !scale && (e.key === "ArrowLeft" || e.key === "ArrowRight");
        savePlacement(
          id,
          adjust(
            t,
            date,
            dayMove ? "move" : e.shiftKey ? "end" : e.altKey ? "start" : "move",
            dayMove ? 0 : direction * 5,
            dayMove ? direction : 0,
          ),
        );
      },
      onPointerDown(e: ReactPointerEvent<HTMLButtonElement>) {
        if (e.button !== 0 || !e.isPrimary) return;
        cancel.current?.();
        const target: HTMLButtonElement = e.currentTarget;
        const track = target.parentElement!;
        const viewport = target.closest<HTMLElement>(".agenda-grid");
        const mode = ((e.target as Element)
          .closest("[data-edge]")
          ?.getAttribute("data-edge") || "move") as Mode;
        const { clientX: x, clientY: y, pointerId } = e;
        const origin = track.getBoundingClientRect();
        const controller = new AbortController();
        const options = { signal: controller.signal };
        moved.current = false;
        let last: Preview | undefined;
        let point = { x, y };
        let frame = 0;
        function update() {
          const bounds = track.getBoundingClientRect();
          const raw = scale
            ? ((point.x - x) * scale) / bounds.width
            : ((point.y - y + origin.top - bounds.top) * 1440) / bounds.height;
          const columns = viewport?.querySelectorAll("[data-day]");
          const index = columns
            ? Array.from(columns).indexOf(track.parentElement!)
            : 0;
          const days =
            scale || !columns
              ? 0
              : clamp(
                  Math.floor((point.x - bounds.left) / bounds.width),
                  -index,
                  columns.length - index - 1,
                );
          last = adjust(t, date, mode, 5 * Math.round(raw / 5), days);
          setPreview(last);
        }
        function scroll() {
          if (!viewport) return;
          const rect = viewport.getBoundingClientRect();
          const vertical =
            point.y < rect.top + 110 ? -6 : point.y > rect.bottom - 25 ? 6 : 0;
          const horizontal =
            point.x < rect.left + 65 ? -6 : point.x > rect.right - 25 ? 6 : 0;
          if (vertical || horizontal) {
            const before = viewport.scrollTop + ":" + viewport.scrollLeft;
            viewport.scrollBy(horizontal, vertical);
            if (before !== viewport.scrollTop + ":" + viewport.scrollLeft)
              update();
          }
          frame = requestAnimationFrame(scroll);
        }
        function clear() {
          cancelAnimationFrame(frame);
          controller.abort();
          cancel.current = null;
          setPreview(undefined);
          if (target.hasPointerCapture(pointerId))
            target.releasePointerCapture(pointerId);
        }
        function move(ev: PointerEvent) {
          if (ev.pointerId !== pointerId) return;
          point = { x: ev.clientX, y: ev.clientY };
          if (!moved.current) {
            if (Math.hypot(point.x - x, point.y - y) < 3) return;
            moved.current = true;
            if (viewport) frame = requestAnimationFrame(scroll);
          }
          update();
        }
        target.setPointerCapture(pointerId);
        cancel.current = clear;
        target.addEventListener("pointermove", move, options);
        target.addEventListener(
          "pointerup",
          (ev) => {
            if (ev.pointerId !== pointerId) return;
            const p = last;
            clear();
            if (
              p &&
              (p.date !== date ||
                p.minutes !== t.estimate ||
                minuteLabel(p.start) !== taskTimes(t)[0])
            )
              savePlacement(id, p);
          },
          options,
        );
        target.addEventListener("lostpointercapture", clear, options);
        target.addEventListener("pointercancel", clear, options);
        window.addEventListener("blur", clear, options);
        window.addEventListener(
          "keydown",
          (ev) => {
            if (ev.key === "Escape") clear();
          },
          options,
        );
      },
    };
  }
  return { bind, preview };
}
