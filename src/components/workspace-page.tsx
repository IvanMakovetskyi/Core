"use client";
import { type ComponentType } from "react";
import { usePathname, useSearchParams } from "next/navigation";

import Overview from "@/features/graphite/overview";
import Quicknote from "@/features/graphite/quicknote";
import Tasking from "@/features/graphite/tasking";
import Rings from "@/features/graphite/rings";
import Calendar from "@/features/graphite/calendar";
import Notes from "@/features/graphite/notes";
import Graph from "@/features/graphite/graph";
import Drawing from "@/features/graphite/drawing";
import Agent from "@/features/graphite/agent";
import Projects from "@/features/graphite/projects";
import Money from "@/features/graphite/money";
import Review from "@/features/graphite/review";
import Settings from "@/features/graphite/settings";

const screens: Record<string, ComponentType> = {
  "/dashboard": Overview,
  "/inbox": Quicknote,
  "/tasks": Tasking,
  "/reminders": Rings,
  "/calendar": Calendar,
  "/knowledge": Notes,
  "/graph": Graph,
  "/drawing": Drawing,
  "/jarvis": Agent,
  "/projects": Projects,
  "/finance": Money,
  "/review": Review,
  "/settings": Settings,
};
export function WorkspacePage() {
  const path = usePathname(),
    params = useSearchParams(),
    Screen = screens[path],
    target = params.get("id") || params.get("note") || "";
  return <Screen key={path + ":" + target} />;
}
