import { navigationIcons } from "./navigation-icons";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { matches } from "@/services/model";
import { useData } from "@/services/workspace";
import { openEditor } from "@/features/operations";
import { parse, run } from "@/features/jarvis/tools";
import { Modal, Empty } from "./ui";
import { actions } from "./quick-actions";
import type { AppIcon } from "./icons";
import { routes } from "./routes";
export function Command({ close }: { close: () => void }) {
  const d = useData(),
    router = useRouter(),
    [q, Q] = useState(""),
    [index, I] = useState(0);
  const go = (path: string) => router.push(path);
  const items: {
    label: string;
    icon?: AppIcon;
    info: string;
    action: () => void;
    search?: string;
  }[] = [
    ...routes.map((r) => ({
      icon: navigationIcons[r.icon],
      label: r.name,
      info: "Open",
      action: () => go(r.path),
    })),
    ...actions.map(({ kind, icon }) => ({
      icon,
      label: "New " + kind,
      info: "Create",
      action: () => openEditor(kind),
    })),
    ...d.tasks.map((t) => ({
      label: t.title,
      info: "Task",
      action: () => openEditor("task", t.id),
      search: t.details,
    })),
    ...d.notes.map((n) => ({
      label: n.title,
      info: "Note",
      action: () => go("/knowledge?id=" + n.id),
      search: n.tags.join(" ") + " " + n.body,
    })),
    ...d.events.map((e) => ({
      label: e.title,
      info: "Event",
      action: () => openEditor("event", e.id),
    })),
    ...d.reminders.map((r) => ({
      label: r.title,
      info: "Reminder",
      action: () => openEditor("reminder", r.id),
    })),
    ...d.captures.map((c) => ({
      label: c.title,
      info: "Capture",
      action: () => openEditor("capture", c.id),
    })),
    ...[...d.goals, ...d.projects].map((g) => ({
      label: g.title,
      info: "Context",
      action: () => go("/tasks?tab=goals"),
    })),
    ...d.transactions.map((t) => ({
      label: t.title + " · " + t.date,
      info: "Transaction",
      action: () => go("/finance?month=" + t.date.slice(0, 7)),
    })),
  ];
  const list = items
    .filter((a) => matches(a.label + " " + (a.search || ""), q))
    .slice(0, 40);
  if (parse(q))
    list.unshift({ label: q, info: "Run locally", action: () => run(q, go) });
  function execute(i: number) {
    if (!list[i]) return;
    close();
    list[i].action();
  }
  return (
    <Modal title="Command" close={close}>
      <input
        placeholder="Search, open calendar, task Read…"
        aria-label="Command search"
        value={q}
        onChange={(e) => {
          Q(e.target.value);
          I(0);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            execute(index);
          } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            const i = Math.min(
              list.length - 1,
              Math.max(0, index + (e.key === "ArrowDown" ? 1 : -1)),
            );
            I(Math.max(0, i));
            document
              .getElementById("result-" + i)
              ?.scrollIntoView({ block: "nearest" });
          }
        }}
      />
      <div className="max-h-[53vh] overflow-auto">
        {list.map((a, i) => (
          <button
            className="flat w-full justify-between text-left"
            id={"result-" + i}
            aria-pressed={index === i}
            key={i}
            onClick={() => execute(i)}
          >
            <span className="row">
              {a.icon && <a.icon className="violet" />}
              {a.label}
            </span>
            <small>{a.info}</small>
          </button>
        ))}
        {!list.length && <Empty>No matches</Empty>}
      </div>
      <small>
        ↑ ↓ Navigate　 Enter Select　 Esc Close　 N New task　 C Capture
      </small>
    </Modal>
  );
}
