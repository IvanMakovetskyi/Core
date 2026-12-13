import { day, duration } from "@/lib/dates";
import { type Data, areas, byId } from "@/services/model";
import { Card } from "@/components/ui";
import { minutes } from "../operations";
export function Radar({ data: d, days }: { data: Data; days: string[] }) {
  const sessions = d.sessions.filter((s) =>
    days.includes(day(s.start, d.settings.tz)),
  );
  const rows = [...areas, "Independent"].map((area) => ({
    area,
    planned: minutes(
      d.tasks.filter((t) => t.area === area && days.includes(t.scheduled)),
    ),
    actual: sessions
      .filter((s) => (byId(d.tasks, s.task)?.area || "Independent") === area)
      .reduce((a, b) => a + b.minutes, 0),
  }));
  const max = Math.max(1, ...rows.flatMap((a) => [a.planned, a.actual]));
  function point(i: number, r: number) {
    const a = (i * Math.PI * 2) / rows.length;
    return [185 + Math.sin(a) * r, 151 - Math.cos(a) * r];
  }
  function shape(field: "planned" | "actual" | number) {
    return rows
      .map((row, i) =>
        point(
          i,
          103 * (typeof field === "number" ? field : row[field] / max),
        ).join(","),
      )
      .join(" ");
  }
  return (
    <Card
      title="Time by area"
      actions={
        <small>
          <span className="blue">Planned tasks</span>　
          <span className="violet">Actual focus</span>
        </small>
      }
    >
      <div className="cols items-center">
        <svg viewBox="0 0 370 300" className="w-full max-h-72">
          {[0.25, 0.5, 0.75, 1].map((r) => (
            <polygon
              key={r}
              points={shape(r)}
              stroke="var(--border)"
              fill="none"
            />
          ))}
          {rows.map((r, i) => {
            const [x, y] = point(i, 133);
            return (
              <g key={i}>
                <line
                  x1={185}
                  x2={point(i, 103)[0]}
                  y1={151}
                  y2={point(i, 103)[1]}
                  stroke="var(--border)"
                />
                <text
                  x={x}
                  y={y}
                  fill="var(--muted)"
                  fontSize={13}
                  textAnchor="middle"
                >
                  {r.area}
                </text>
              </g>
            );
          })}
          <polygon
            points={shape("planned")}
            fill="#79b5dd13"
            stroke="var(--blue)"
            strokeDasharray="4 4"
            strokeWidth="2"
          />
          <polygon
            points={shape("actual")}
            fill="#bb99ff38"
            stroke="var(--accent)"
            strokeWidth="2"
          />
          {rows.map((r, i) => (
            <circle
              key={r.area}
              cx={point(i, (103 * r.actual) / max)[0]}
              cy={point(i, (103 * r.actual) / max)[1]}
              r="3"
              fill="var(--accent)"
            />
          ))}
        </svg>
        <div>
          {rows.map((r) => (
            <div key={r.area} className="line">
              <span className="grow">{r.area}</span>
              <span className="blue">{duration(r.planned)}</span>
              <span className="violet">{duration(r.actual)}</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
