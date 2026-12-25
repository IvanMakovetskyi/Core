import { pages } from "@/components/graphite/routes";
import {
  entity,
  matches,
  newTask,
  newRing,
  remove,
  type Data,
} from "@/services/model";
import { day, now, offset } from "@/lib/dates";
import { change, notify } from "@/services/workspace";
import { addCapture, priorities } from "../operations";
type Tool = {
  example: string;
  pattern: RegExp;
  permission: "read" | "write" | "navigate";
  run: (d: Data, arg: string, go: (url: string) => void) => string;
};
export const registry: Record<string, Tool> = {
  "tasks.create": {
    example: "task Write a new outline",
    pattern: /^(?:create |new |add )?task[: ]+(.+)$/i,
    permission: "write",
    run(d, arg) {
      d.tasks.unshift(newTask(arg));
      return "Created task · " + arg;
    },
  },
  "notes.search": {
    example: "search notes design",
    pattern: /^(?:find|search) notes?[: ]+(.+)$/i,
    permission: "read",
    run(d, arg) {
      return (
        d.notes
          .filter((n) => matches([n.title, n.body, ...n.tags].join(" "), arg))
          .map((n) => n.title)
          .join("\n") || "No matching notes"
      );
    },
  },
  "quicknote.capture": {
    example: "capture Pick up supplies",
    pattern: /^capture[: ]+(.+)$/i,
    permission: "write",
    run(d, arg) {
      addCapture(d, arg);
      return "Captured · " + arg;
    },
  },
  "reminders.create": {
    example: "remind Stretch",
    pattern: /^remind[: ]+(.+)$/i,
    permission: "write",
    run(d, arg) {
      d.reminders.unshift(newRing(arg, offset(now(), 60)));
      return "Reminder scheduled in one hour · " + arg;
    },
  },
  "review.today": {
    example: "briefing",
    pattern: /^(?:daily )?briefing$/i,
    permission: "read",
    run(d) {
      const list = priorities(d, day(now(), d.settings.tz));
      return (
        list.length +
        " priorities today\n" +
        list.map((t) => t.title).join("\n")
      );
    },
  },
  "workspace.open": {
    example: "open calendar",
    pattern: /^open (.+)$/i,
    permission: "navigate",
    run(d, arg, go) {
      const r = pages.find((r) => matches(r.name, arg) || matches(r.path, arg));
      if (!r) return "Unknown page";
      go(r.path);
      return "Opened " + r.name;
    },
  },
};
export function parse(command: string) {
  for (const [name, tool] of Object.entries(registry)) {
    const match = command.trim().match(tool.pattern);
    if (match) return { name, tool, arg: match[1]?.trim() || "" };
  }
}
export function run(
  command: string,
  go: (path: string) => void,
  approval?: string,
) {
  const parsed = parse(command);
  let result = "Unknown command. Use one of the local examples.";
  const saved = change(
    (d) => {
      if (approval) {
        const item = d.pending.find(
          (p) => p.id === approval && p.detail === command,
        );
        if (!item) throw Error("Action already handled");
        remove(d.pending, approval);
      }
      if (parsed) {
        const { name, tool, arg } = parsed;
        if (
          (tool.permission === "read" && !d.settings.read) ||
          (tool.permission === "write" && d.settings.write === "Deny")
        )
          result = "Blocked by your permissions.";
        else if (
          tool.permission === "write" &&
          d.settings.write === "Ask" &&
          !approval
        ) {
          d.pending.unshift({ ...entity(name), detail: command });
          result = "Pending approval in JARVIS";
        } else result = tool.run(d, arg, go);
        d.activity.unshift({ ...entity(name), detail: result });
      }
      d.messages.push({ ...entity(command), detail: result });
    },
    approval ? "Approved " + command : "",
  );
  if (saved) notify(result.split("\n")[0]);
}
