import { local } from "@/lib/dates";
import { useData, useStore } from "@/services/workspace";

export function NowLine({ scale }: { scale?: number }) {
  const tz = useData().settings.tz;
  const clock = useStore((s) => local(s.clock, tz, "HH:mm"));
  const [h, m] = clock.split(":").map(Number);
  const minutes = h * 60 + m;
  return (
    <div
      className={scale ? "rail-now" : "calendar-now"}
      aria-label={"Current time " + clock}
      role="img"
      style={
        scale
          ? { left: (100 * minutes) / scale + "%" }
          : { top: (100 * minutes) / 1440 + "%" }
      }
    >
      <span>{clock}</span>
    </div>
  );
}
