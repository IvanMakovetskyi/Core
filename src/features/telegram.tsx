import { useEffect, useState } from "react";
import { Card } from "@/components/ui";
import { delivery, telegramStatus } from "@/services/server";
import { notify } from "@/services/workspace";

export function Telegram() {
  const [status, set] = useState<Awaited<ReturnType<typeof telegramStatus>>>();
  const [online, live] = useState(false);
  useEffect(() => {
    const check = () =>
      telegramStatus()
        .then((s) => {
          set(s);
          live(!!s.lastPoll && Date.now() - Date.parse(s.lastPoll) < 60000);
        })
        .catch(() => live(false));
    void check();
    const timer = setInterval(check, 15000);
    return () => clearInterval(timer);
  }, []);
  return (
    <Card title="Telegram" className="stack">
      <span className={online ? "mint" : "gold"}>
        {online
          ? "Worker online"
          : status?.configured
            ? "Configured · Waiting for worker"
            : status
              ? "Disconnected"
              : "Checking worker…"}
      </span>
      <p>
        Open <code>/start</code> for the menu. Browse <code>/tasks</code> from
        any device, send text for Quicknote or use{" "}
        <code>/remind 15m Stretch</code>.
      </p>
      <label className="row">
        <input
          type="checkbox"
          disabled={!status?.configured}
          checked={status?.delivery ?? false}
          onChange={async (e) => {
            const enabled = e.target.checked;
            if (
              !status ||
              (enabled &&
                !confirm(
                  "Send due and overdue reminder titles to the configured private Telegram admin chat?",
                ))
            )
              return;
            try {
              await delivery(enabled);
              set({ ...status, delivery: enabled });
            } catch {
              notify("Could not update Telegram delivery");
            }
          }}
        />
        Send due reminders to Telegram
      </label>
    </Card>
  );
}
