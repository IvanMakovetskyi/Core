import { useData, useToday } from "@/services/workspace";
import { focused, minutes, planned, priorities, eligible } from "../operations";
import { day, dayLabel, duration, local, range, shift } from "@/lib/dates";
export function Gauge({ value, max }: { value: number; max: number }) {
  return (
    <div className="gauge">
      <svg viewBox="0 0 230 128" aria-hidden="true">
        {Array.from({ length: 50 }, (_, i) => (
          <line
            key={i}
            x1="13"
            x2="32"
            y1="115"
            y2="115"
            strokeWidth="4"
            strokeLinecap="round"
            stroke={
              i < Math.round((value / max) * 50)
                ? "hsl(" + (213 + i * 1.55) + " 87% 75%)"
                : "#343447"
            }
            transform={"rotate(" + (i * 180) / 49 + " 115 115)"}
          />
        ))}
      </svg>
      <div className="text-center">
        <div className="metric">{duration(value)}</div>
        <small>of {duration(max)} planned</small>
      </div>
    </div>
  );
}
export function Heatmap() {
  const d = useData(),
    today = useToday(),
    days = range(shift(today, -6), 7);
  return (
    <div className="heat">
      <div />
      {days.map((a) => (
        <small key={a}>{dayLabel(a, "EEE")}</small>
      ))}
      {[0, 4, 8, 12, 16, 20].flatMap((h) => [
        <small key={h}>{String(h).padStart(2, "0")}:00</small>,
        ...days.map((a) => {
          const m = d.sessions
            .filter(
              (s) =>
                day(s.start, d.settings.tz) === a &&
                Math.floor(+local(s.start, d.settings.tz, "H") / 4) === h / 4,
            )
            .reduce((n, s) => n + s.minutes, 0);
          return (
            <div
              key={a + h}
              className="cell"
              title={a + " · " + duration(m)}
              style={{
                background: m
                  ? "color-mix(in srgb,var(--accent) " +
                    Math.min(100, 20 + m * 0.85) +
                    "%,#492287)"
                  : "",
              }}
            />
          );
        }),
      ])}
    </div>
  );
}
export function Briefing() {
  const d = useData(),
    today = useToday(),
    tasks = priorities(d, today),
    tz = d.settings.tz;
  const events = d.events
    .filter((e) => day(e.start, tz) === today)
    .sort((a, b) => a.start.localeCompare(b.start));
  return (
    <div className="stack">
      <h2>{dayLabel(today, "EEEE, MMMM d")}</h2>
      <p>
        You have {tasks.length} priorities.{" "}
        {tasks[0]
          ? "Start with " + tasks[0].title + "."
          : "No urgent work is scheduled."}{" "}
        You have logged {duration(focused(d, today))} of focus against{" "}
        {duration(minutes(planned(d, today)))} of planned tasks.
      </p>
      <h3>Today’s schedule</h3>
      {events.map((e) => (
        <p key={e.id}>
          {local(e.start, tz, "HH:mm")} · {e.title}
        </p>
      ))}
      <p>
        {
          d.reminders.filter((r) => eligible(d, r) && day(r.at, tz) <= today)
            .length
        }{" "}
        reminders due by tonight.{" "}
        {d.notes.filter((n) => n.due && n.due <= today).length} notes ready for
        recall.
      </p>
    </div>
  );
}
