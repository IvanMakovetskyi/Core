import { type Task, taskTimes } from "@/services/model";
import { NowLine } from "../calendar/now-line";
import { openEditor } from "../operations";

export function TimeRail({ rows, today }: { rows: Task[]; today: boolean }) {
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
        title={label}
        aria-label={label}
        onClick={() => openEditor("task", t.id)}
        style={{
          left: (100 * left) / scale + "%",
          width: (100 * t.estimate) / scale + "%",
          top: lane * 24,
          background: t.done ? "var(--mint)" : "var(--accent)",
        }}
      />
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
        {today && <NowLine scale={scale} />}
      </div>
    </div>
  );
}
