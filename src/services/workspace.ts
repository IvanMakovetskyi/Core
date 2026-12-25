import { localWorkspace, type WorkspaceService } from "./local";
import { ServerWorkspace } from "./server";
let service: WorkspaceService = localWorkspace;
import { create } from "zustand";
import { REVIEW_START, schema, type Data } from "./model";

import { day, now } from "@/lib/dates";
import { inverse } from "./undo";
type State = {
  undo?: { message: string; apply: () => void };
  data?: Data;
  connected: boolean;
  error: string;
  pending: number;
  toast: string;
  clock: string;
};
export const useStore = create<State>(() => ({
  connected: false,
  error: "",
  pending: 0,
  toast: "",
  clock: "",
}));
let loading: Promise<void> | undefined;
const fail = (e: unknown) =>
  useStore.setState({
    error: e instanceof Error ? e.message : "Storage unavailable",
  });
export function boot(connected = false) {
  if (!loading && connected) {
    service = new ServerWorkspace();
    useStore.setState({ connected: true });
  }
  return (loading ??= service
    .load()
    .then((data) => {
      useStore.setState({ data, clock: now(), error: "" });
    })
    .catch((e) => {
      loading = undefined;
      fail(e);
    }));
}
export async function refresh() {
  const idle = () => {
    const s = useStore.getState();
    return !!s.data && !s.pending && !s.error;
  };
  if (!(service instanceof ServerWorkspace) || !idle()) return;
  try {
    const data = await service.refresh(idle);
    if (data) useStore.setState({ data });
  } catch {
    notify("Could not refresh PostgreSQL. Retrying…");
  }
}
let timeout: ReturnType<typeof setTimeout>;
export function notify(toast: string) {
  clearTimeout(timeout);
  useStore.setState({ toast });
  timeout = setTimeout(() => useStore.setState({ toast: "" }), 3800);
}
export function current() {
  const d = useStore.getState().data;
  if (!d) throw Error("Workspace has not loaded");
  return d;
}
// Filter only the presentation copy. Saves and exports always use the complete snapshot.
const views = new WeakMap<Data, Data>();
export function reviewView(data: Data) {
  const saved = views.get(data);
  if (saved) return saved;
  const view = {
    ...data,
    habits: data.habits?.filter((h) => h.id >= REVIEW_START),
    tasks: data.tasks.filter((t) => {
      const date =
        t.done && t.done !== "undated"
          ? t.done.endsWith("Z")
            ? day(t.done, data.settings.tz)
            : t.done
          : t.scheduled || t.deadline;
      return !date || date >= REVIEW_START;
    }),
  };
  views.set(data, view);
  return view;
}
export function useData() {
  const data = useStore((s) => s.data);
  if (!data) throw Error("Workspace unavailable");
  return reviewView(data);
}
export function useToday() {
  const tz = useData().settings.tz;
  return useStore((s) => day(s.clock, tz));
}
let queue = Promise.resolve();
export function change(
  edit: (d: Data) => void,
  message = "",
  syncTask?: string,
) {
  const before = current();
  const draft = structuredClone(before);
  try {
    edit(draft);
  } catch (e) {
    notify(e instanceof Error ? e.message : "Could not apply change");
    return false;
  }
  const references = new Set(
    [...draft.notes, ...draft.captures].flatMap((n) => n.files),
  );
  draft.files = draft.files.filter((f) => references.has(f.id));
  const result = schema.safeParse(draft);
  if (!result.success) {
    const issue = result.error.issues[0];
    notify(issue.path.join(" · ") + " — " + issue.message);
    return false;
  }
  const data = result.data;
  const revert =
    message && message !== "Workspace restored" && message !== "Undone"
      ? inverse(before, data)
      : undefined;
  useStore.setState((s) => ({
    data,
    pending: s.pending + 1,
    ...(message
      ? {
          undo: revert
            ? { message, apply: () => change(revert, "Undone", syncTask) }
            : undefined,
        }
      : {}),
  }));
  queue = queue
    .then(async () => {
      // Coalesce intermediate keystrokes while a previous snapshot is in flight.
      if (!syncTask && service instanceof ServerWorkspace && data !== current())
        return;
      const sync = await service.save(data, syncTask);
      useStore.setState({ error: "" });
      if (sync === "pending")
        notify(
          "Saved in PostgreSQL. Check the Obsidian card and retry Sync tasks in Settings.",
        );
      else if (sync === "synced")
        notify("Task time saved · Synced to Obsidian");
      else if (message) notify(message);
    })
    .catch((e) => {
      if (
        current() === data &&
        message &&
        data.settings !== before.settings &&
        JSON.stringify(data.settings) !== JSON.stringify(before.settings)
      )
        useStore.setState({ data: before, undo: undefined });
      fail(e);
    })
    .finally(() => useStore.setState((s) => ({ pending: s.pending - 1 })));
  return true;
}
export function replace(data: Data) {
  return change((d) => Object.assign(d, data), "Workspace restored");
}
export const flush = () => queue;
