"use client";
import { useEffect } from "react";
import { Graphite } from "./graphite/shell";
import { WorkspacePage } from "./workspace-page";
import { now } from "@/lib/dates";
import { boot, refresh, useStore } from "@/services/workspace";

export function Shell({ connected }: { connected: boolean }) {
  useEffect(() => {
    boot(connected);
    const poll = setInterval(() => {
      if (
        !document.hidden &&
        !document.querySelector(
          '[role="dialog"],input:focus,textarea:focus,select:focus',
        )
      )
        void refresh();
    }, 12000);
    const timer = setInterval(() => useStore.setState({ clock: now() }), 1000);
    return () => {
      clearInterval(timer);
      clearInterval(poll);
    };
  }, [connected]);
  return (
    <Graphite connected={connected}>
      <WorkspacePage />
    </Graphite>
  );
}
