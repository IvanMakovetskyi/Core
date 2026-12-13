import { useData, useStore } from "@/services/workspace";
import { local, offset } from "@/lib/dates";
import { Card } from "@/components/ui";
import { eligible, openEditor } from "../operations";
export function Track() {
  const d = useData(),
    clock = useStore((s) => s.clock),
    tz = d.settings.tz;
  const items = d.reminders
    .filter(
      (r) => eligible(d, r) && r.at >= clock && r.at <= offset(clock, 2880),
    )
    .sort((a, b) => a.at.localeCompare(b.at));
  return (
    <Card
      title="Next 48 hours"
      actions={<small>{items.length} upcoming</small>}
    >
      <div className="relative h-24 my-2">
        <div className="absolute left-0 right-0 top-1/2 h-px bg-[var(--border)]" />
        <div className="between">
          {[0, 12, 24, 36, 48].map((h) => (
            <small key={h}>
              {h === 0 ? "Now" : local(offset(clock, h * 60), tz, "EEE HH:mm")}
            </small>
          ))}
        </div>
        {items.map((r, i) => (
          <button
            className="timepoint"
            key={r.id}
            title={r.title}
            style={{
              left:
                Math.max(
                  5,
                  Math.min(
                    95,
                    (Date.parse(r.at) - Date.parse(clock)) / 1728000,
                  ),
                ) + "%",
              top: i % 2 ? "79%" : "50%",
            }}
            onClick={() => openEditor("reminder", r.id)}
          >
            {local(r.at, tz, "HH:mm")}
          </button>
        ))}
      </div>
    </Card>
  );
}
