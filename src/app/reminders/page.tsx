"use client";
import { Track } from "@/features/schedule/track";
import { useState } from "react";
import { BellRing, Check, AlarmClock } from "lucide-react";
import { Page, Card, Add, Tabs, Empty } from "@/components/ui";
import { useData, useStore } from "@/services/workspace";
import { byId } from "@/services/model";
import { local, duration } from "@/lib/dates";
import { eligible, respond, openEditor } from "@/features/operations";
export default function Rings() {
  const d = useData(),
    clock = useStore((s) => s.clock),
    tz = d.settings.tz,
    [tab, T] = useState("Upcoming");
  const list = d.reminders
    .filter((r) =>
      tab === "Acknowledged"
        ? r.done
        : !r.done &&
          (tab === "Upcoming" ||
            (tab === "Recurring" && r.repeat !== "Once") ||
            (tab === "Conditional" && r.condition)),
    )
    .sort((a, b) => a.at.localeCompare(b.at));
  return (
    <Page
      title="Rings"
      meta="In-app reminders while ORBIT is open · Telegram and background delivery disconnected"
      actions={<Add onClick={() => openEditor("reminder")}>New reminder</Add>}
    >
      <Tabs
        items={[
          "Upcoming",
          "Recurring",
          "Conditional",
          "Acknowledged",
          "History",
        ]}
        value={tab}
        onChange={T}
      />
      {tab === "Upcoming" && <Track />}
      {tab === "History" ? (
        <Card title="Notification history">
          {d.history.map((h) => (
            <div key={h.id} className="line">
              {h.title}
              <p>
                {h.detail} · {local(h.created, tz, "MMM d, HH:mm")}
              </p>
            </div>
          ))}
          {!d.history.length && <Empty />}
        </Card>
      ) : (
        <Card icon={BellRing} title={tab}>
          {list.map((r) => {
            const diff = Date.parse(r.at) - Date.parse(clock),
              active = eligible(d, r);
            return (
              <div className="line flex-wrap" key={r.id}>
                <div className="w-32">
                  <strong className={active && diff < 0 ? "rose" : "blue"}>
                    {r.done
                      ? "Acknowledged"
                      : !active
                        ? "Condition unmet"
                        : diff <= 0
                          ? "Overdue"
                          : "In " + duration(Math.ceil(diff / 60000))}
                  </strong>
                  <small>{local(r.at, tz, "EEE, MMM d · HH:mm")}</small>
                </div>
                <button
                  className="flat grow justify-start text-left"
                  onClick={() => openEditor("reminder", r.id)}
                >
                  <span>
                    {r.title}
                    <small>
                      {r.repeat}{" "}
                      {r.condition
                        ? " · If open — " +
                          (byId(d.tasks, r.condition)?.title || "Deleted task")
                        : ""}
                    </small>
                  </span>
                </button>
                {r.repeat !== "Once" && (
                  <div className="flex gap-1" title={r.repeat}>
                    {[..."MTWTFSS"].map((s, i) => (
                      <small
                        key={i}
                        className={
                          "chip " +
                          (r.repeat === "Daily" ||
                          (r.repeat === "Weekdays" && i < 5) ||
                          (["Weekly", "Monthly"].includes(r.repeat) &&
                            Number(local(r.anchor, tz, "i")) === i + 1)
                            ? "violet"
                            : "muted")
                        }
                      >
                        {s}
                      </small>
                    ))}
                  </div>
                )}
                {!r.done && (
                  <>
                    <button onClick={() => respond(r, 10)}>
                      <AlarmClock />
                      Snooze 10m
                    </button>
                    <button
                      title="Acknowledge"
                      aria-label="Acknowledge"
                      onClick={() => respond(r)}
                    >
                      <Check />
                    </button>
                  </>
                )}
              </div>
            );
          })}
          {!list.length && <Empty />}
        </Card>
      )}
    </Page>
  );
}
