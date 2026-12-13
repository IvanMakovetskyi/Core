import { ListPlus, FilePlus, BellRing, CalendarPlus } from "./icons";
import { openEditor } from "@/features/operations";

export const actions = [
  { kind: "task", label: "Add task", icon: ListPlus, tone: "violet" },
  { kind: "capture", label: "Capture note", icon: FilePlus, tone: "mint" },
  { kind: "reminder", label: "Set reminder", icon: BellRing, tone: "gold" },
  { kind: "event", label: "Schedule event", icon: CalendarPlus, tone: "blue" },
] as const;

export function QuickActions({ close }: { close: () => void }) {
  return (
    <div className="quick-grid">
      {actions.map(({ kind, icon: Icon, label, tone }) => (
        <button
          key={kind}
          onClick={() => {
            close();
            openEditor(kind);
          }}
        >
          <Icon className={tone} />
          {label}
        </button>
      ))}
    </div>
  );
}
