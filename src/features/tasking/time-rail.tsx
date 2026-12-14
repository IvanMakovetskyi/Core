import { type Task, taskTimes } from "@/services/model";
import { useTaskDrag, rangeText } from "../calendar/use-task-drag";
import { NowLine } from "../calendar/now-line";
import { openEditor } from "../operations";

export function TimeRail({ rows, today }: { rows: Task[]; today: boolean }) {
  const { preview, bind } = useTaskDrag();
  const lanes: number[] = [];
  const entries = rows
    .flatMap((t) => {
      const [start, end] = taskTimes(t);
      if (!start) return [];
      const left = Number(start.slice(0, 2)) * 60 + Number(start.slice(3));
      return [{ t, start, end, left, right: left + t.estimate }];
    })
    .sort((a, b) => a.left - b.left);
  if (!entries.length) return null;
  const scale = Math.max(
    1440,
    Math.ceil(Math.max(...entries.map((t) => t.right)) / 60) * 60,
  );
  const bars = entries.map(({ t, start, end, left, right }) => {
    let lane = lanes.findIndex((n) => n <= left);
    if (lane === -1) lane = lanes.length;
    lanes[lane] = right;
    const label = start + "–" + end + " · " + t.title;
    return (
      <button
        key={t.id}
        {...bind(t.id, scale)}
        data-dragging={preview?.id === t.id || undefined}
        title={label}
        aria-label={label}
        onClick={() => openEditor("task", t.id)}
        style={{
          left: (100 * left) / scale + "%",
          width: (100 * t.estimate) / scale + "%",
          top: lane * 24,
          background: t.done ? "var(--mint)" : "var(--accent)",
        }}
      >
        {t.startsAt && (
          <>
            <b data-edge="start" title="Resize start" />
            <b data-edge="end" title="Resize end" />
          </>
        )}
      </button>
    );
  });
  return (
    <div className="day-rail">
      <div className="between">
        {[0, 6, 12, 18, scale / 60].map((h) => (
          <small key={h}>
            {String(h % 24).padStart(2, "0")}:00{h > 24 ? " +1" : ""}
          </small>
        ))}
      </div>
      <div
        className="intervals"
        style={{
          height: lanes.length * 24,
          backgroundSize: 36000 / scale + "% 100%",
        }}
      >
        {bars}
        {preview && (
          <div
            className="rail-ghost"
            style={{
              left: (100 * preview.start) / scale + "%",
              width: (100 * preview.minutes) / scale + "%",
            }}
          >
            <strong>{rangeText(preview)}</strong>
          </div>
        )}
        {today && <NowLine scale={scale} />}
      </div>
    </div>
  );
}
