import { useEffect } from "react";
import { current, useStore, change, notify } from "@/services/workspace";
import { put, entity } from "@/services/model";
import { elapsed, eligible, finish } from "@/features/operations";

export function WorkspaceAlerts() {
  const clock = useStore((s) => s.clock);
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
          [
            useStore.getState().toast,
            finished ? "Focus finished" : "",
            ...due.map((r) => r.title),
          ]
            .filter(Boolean)
            .join(" · "),
        );
    }
  }, [clock]);

  return null;
}
