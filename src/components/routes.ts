export const routes = [
  {
    path: "/dashboard",
    name: "Mission Control",
    icon: "LayoutDashboard",
    group: "Workspace",
  },
  { path: "/inbox", name: "Quicknote", icon: "Inbox" },
  { path: "/tasks", name: "Tasking", icon: "SquareCheckBig" },
  { path: "/reminders", name: "Rings", icon: "BellRing" },
  { path: "/calendar", name: "Calendar & Focus", icon: "CalendarDays" },
  {
    path: "/knowledge",
    name: "Zettelkasten",
    icon: "BookOpen",
    group: "Knowledge",
  },
  { path: "/graph", name: "Knowledge Graph", icon: "Network" },
  { path: "/finance", name: "Money Flow", icon: "Wallet", group: "Life" },
  { path: "/review", name: "Review & Radar", icon: "ChartNoAxesCombined" },
  { path: "/jarvis", name: "JARVIS", icon: "AudioLines", group: "System" },
  { path: "/settings", name: "Settings", icon: "Settings2" },
] satisfies {
  path: string;
  name: string;
  icon: keyof typeof import("./navigation-icons").navigationIcons;
  group?: string;
}[];
