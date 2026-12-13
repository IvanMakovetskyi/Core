"use client";
import { navigationIcons } from "./navigation-icons";
import { Editors } from "./editors";
import { RouteContent } from "./route-content";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, type ReactNode } from "react";
import {
  Menu,
  Search,
  Bell,
  IconFamily,
  Zap,
  Database,
  PanelLeft,
  ChevronRight,
} from "./icons";
import { local, now } from "@/lib/dates";
import { boot, refresh, useStore } from "@/services/workspace";
import Image from "next/image";
import logo from "@/app/icon.png";
import { QuickActions } from "./quick-actions";
import { Modal } from "./ui";
import { Command } from "./command";
import { Feedback } from "./ui";
import { routes } from "./routes";
export function Shell({
  children,
  connected,
}: {
  children: ReactNode;
  connected: boolean;
}) {
  const path = usePathname(),
    { data: d, error, clock, pending } = useStore(),
    [nav, setNav] = useState(false),
    [actions, setActions] = useState(false),
    [palette, show] = useState(false);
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
    function key(e: KeyboardEvent) {
      if (
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") ||
        (e.key === "/" &&
          !/INPUT|SELECT|TEXTAREA/.test((e.target as HTMLElement).tagName))
      ) {
        e.preventDefault();
        show((v) => !v);
      }
      if (e.key === "Escape") setNav(false);
    }
    window.addEventListener("keydown", key);
    return () => {
      clearInterval(timer);
      clearInterval(poll);
      window.removeEventListener("keydown", key);
    };
  }, [connected]);
  if (!d)
    return (
      <div className="min-h-screen grid place-content-center">
        {error ? "Failed to open workspace. " + error : "Opening ORBIT…"}
      </div>
    );
  const active = routes.find((r) => r.path === path) || routes[0],
    s = d.settings;
  const unread = d.captures.filter((c) => c.state === "Unprocessed").length,
    alerts = d.reminders.filter(
      (r) =>
        !r.done &&
        r.at <= clock &&
        (!r.condition || d.tasks.some((t) => !t.done && t.id === r.condition)),
    ).length;
  return (
    <IconFamily value={s.icons || "Phosphor"}>
      <div
        data-font={s.font || "Outfit"}
        data-icons={s.icons || "Phosphor"}
        className={
          "shell " + (nav ? "toggle " : "") + (s.motion ? "" : "still")
        }
        data-theme={s.theme}
      >
        <aside>
          <Link
            className="logo"
            href="/dashboard"
            onClick={() => setNav(false)}
          >
            <Image src={logo} alt="" width={40} height={40} priority />
            ORBIT
          </Link>
          <nav>
            {routes.map(({ name, path: p, group, icon }) => (
              <div key={p}>
                {group && <div className="kicker">{group}</div>}
                <Link
                  href={p}
                  onClick={() => setNav(false)}
                  aria-current={active.path === p ? "page" : undefined}
                >
                  <NavIcon name={icon} />
                  {name}
                  {p === "/inbox" && unread > 0 && <b>{unread}</b>}
                  {p === "/reminders" && alerts > 0 && (
                    <b className="rose">{alerts}</b>
                  )}
                </Link>
              </div>
            ))}
          </nav>
          <Link
            className="local"
            href="/settings"
            onClick={() => setNav(false)}
          >
            <Database />
            {error
              ? "Storage error"
              : pending
                ? "Saving…"
                : connected
                  ? "PostgreSQL"
                  : "Local workspace"}
            <i />
          </Link>
        </aside>
        {nav && (
          <button
            className="shade"
            aria-label="Close navigation"
            onClick={() => setNav(false)}
          />
        )}
        <div className="body">
          <div className="top">
            <button
              aria-label="Toggle navigation"
              className="flat"
              onClick={() => setNav(!nav)}
            >
              <Menu className="md:hidden" />
              <PanelLeft className="hidden md:block" />
            </button>
            <span className="crumb">
              {
                routes
                  .slice(0, routes.indexOf(active) + 1)
                  .filter((r) => r.group)
                  .at(-1)?.group
              }
              <ChevronRight />
              {active.name}
            </span>
            <button className="search" onClick={() => show(true)}>
              <Search />
              Search or run a command<kbd>Ctrl K</kbd>
            </button>
            <span className="time">
              {local(clock, s.tz, "EEE, MMM d")}{" "}
              <strong>{local(clock, s.tz, "HH:mm")}</strong>
            </span>
            <button
              type="button"
              className="quick-launch"
              aria-label="Quick actions"
              title="Quick actions"
              onClick={() => setActions(true)}
            >
              <Zap />
            </button>
            <Link className="bell" aria-label="Notifications" href="/reminders">
              <Bell />
              {alerts > 0 && <i />}
            </Link>
            <Link
              href="/settings"
              className="avatar"
              aria-label="Profile settings"
            >
              {s.name.slice(0, 1).toUpperCase()}
            </Link>
          </div>
          <RouteContent>{children}</RouteContent>
        </div>
        <Editors />
        <Feedback />
        {palette && <Command close={() => show(false)} />}
        {actions && (
          <Modal title="Quick actions" close={() => setActions(false)}>
            <QuickActions close={() => setActions(false)} />
          </Modal>
        )}
      </div>
    </IconFamily>
  );
}

function NavIcon({ name }: { name: keyof typeof navigationIcons }) {
  const Icon = navigationIcons[name];
  return <Icon />;
}
