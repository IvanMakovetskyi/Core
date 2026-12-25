"use client";
import {
  useState,
  useEffect,
  useRef,
  useSyncExternalStore,
  type ReactNode,
  type CSSProperties,
} from "react";
import { FlightLayer, useRecordMotion } from "./motion";
import Link from "@/components/graphite/navigation";

import { usePathname, useSearchParams } from "next/navigation";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import {
  Search,
  Plus,
  Scan,
  Minimize,
  PanelRightClose,
  PanelRightOpen,
} from "lucide-react";
import { WorkspaceAlerts } from "./workspace-alerts";
import { boot, useStore } from "@/services/workspace";
import { loadDisplay, useDisplay } from "@/services/display";
import { pages } from "./routes";
import {
  closeSheet,
  Desk,
  FocusBar,
  Layers,
  Switch,
  Undo,
  useLayers,
  write,
} from "./controls";
import { Motion, clamp } from "./grain";
import { State } from "./states";
import { Write, Find } from "@/features/graphite/capture";
import { Days } from "@/features/graphite/overview";

export function useMedia(q: string) {
  return useSyncExternalStore(
    (update) => {
      const m = matchMedia(q);
      m.addEventListener("change", update);
      return () => m.removeEventListener("change", update);
    },
    () => matchMedia(q).matches,
    () => false,
  );
}
export function Graphite({
  children,
  connected,
}: {
  children: ReactNode;
  connected: boolean;
}) {
  const path = usePathname(),
    params = useSearchParams(),
    page = pages.find((p) => p.path === path)!,
    data = useStore((s) => s.data),
    error = useStore((s) => s.error),
    s = data?.settings,
    prefs = useDisplay((s) => s.prefs);
  const [clear, setClear] = useState(false),
    [stats, show] = useState(true),
    tab =
      clamp(
        (Number(params.get("tab")) || 1) - 1,
        0,
        Math.max(0, page.tabs.length - 1),
      ) | 0;
  const still =
    useMedia("(prefers-reduced-motion: reduce)") ||
    s?.motion === false ||
    params.has("still");
  const layers = useLayers(),
    root = useRef<HTMLDivElement>(null),
    prev = useRef(tab);
  useRecordMotion(root, data, path + ":" + tab, still);
  const go = (i: number) => {
    closeSheet();
    const q = new URLSearchParams(location.search);
    q.set("tab", String(i + 1));
    window.history.replaceState(null, "", path + "?" + q);
  };
  useGSAP(
    () => {
      const from = prev.current;
      prev.current = tab;
      if (still) return;
      const surface = root.current!.querySelector(".pg > :first-child");
      if (surface)
        gsap.from(surface, {
          opacity: 0,
          x: from === tab ? 0 : Math.sign(tab - from) * 34,
          y: from === tab ? 12 : 0,
          duration: from === tab ? 0.45 : 0.5,
          ease: "answer",
          clearProps: "transform,opacity",
        });
    },
    {
      scope: root,
      dependencies: [tab, path, !!data, still],
      revertOnUpdate: true,
    },
  );
  useEffect(() => {
    void loadDisplay();
  }, []);
  useEffect(() => {
    if (!params.has("tools") && !/^[a-z]/i.test(params.get("tab") || ""))
      return;
    const url = new URL(location.href);
    url.searchParams.delete("tools");
    if (/^[a-z]/i.test(params.get("tab") || "")) url.searchParams.delete("tab");
    window.history.replaceState(null, "", url);
  }, [params]);
  useEffect(() => {
    return () =>
      useLayers.setState({
        menu: undefined,
        sheet: undefined,
        write: undefined,
        find: false,
      });
  }, [path]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.defaultPrevented ||
        e.isComposing ||
        document.querySelector("dialog[open]")
      )
        return;
      const el = e.target as HTMLElement,
        typing = el.isContentEditable || !!el.closest("input,textarea,select"),
        k = e.key.toLowerCase(),
        combo =
          (e.ctrlKey || e.metaKey ? "Ctrl " : "") +
          (k === " " ? "Space" : k.length === 1 ? k.toUpperCase() : e.key),
        action = prefs.keys.indexOf(combo);
      if (k === "escape") {
        if (layers.menu) return;
        if (layers.find || layers.write) {
          useLayers.setState({ find: false, write: undefined });
          e.preventDefault();
        } else if (layers.sheet) {
          closeSheet();
          e.preventDefault();
        } else if (clear) setClear(false);
        return;
      }
      if (layers.find || layers.write) return;
      if (action === 1 || (!typing && k === "/")) {
        e.preventDefault();
        useLayers.setState({ find: true });
        return;
      }
      if (typing || (e.altKey && !e.getModifierState("AltGraph"))) return;
      if (action === 3) {
        if (path === "/drawing" && tab !== 1) return;
        e.preventDefault();
        useStore.getState().undo?.apply();
        return;
      }
      if (e.ctrlKey || e.metaKey) {
        if (k !== "€") return;
      }
      if (
        action === 2 &&
        !(k === " " && el.closest("a,button,[role=button],[role=slider]")) &&
        path !== "/drawing"
      ) {
        e.preventDefault();
        setClear(!clear);
      } else if (+k >= 1 && +k <= page.tabs.length && page.tabs.length > 1)
        go(+k - 1);
      else if (
        action === 0 ||
        (path === "/dashboard" && k.length === 1 && /[\p{L}\d€$]/u.test(k))
      ) {
        e.preventDefault();
        write(action === 0 ? "" : e.key);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  const ember = {
      Ember: "255,122,60",
      Steel: "138,154,176",
      Moss: "147,161,132",
    }[prefs.color],
    home = page.id === "OV";
  return (
    <Desk.Provider value={{ tab, go, clear, stats }}>
      <Motion.Provider
        value={{ still, amount: prefs.amount, calm: prefs.calm, ember }}
      >
        <div
          className={"app" + (clear ? " clear" : "") + (still ? " still" : "")}
          ref={root}
          data-size={prefs.size}
          style={
            {
              "--now": "rgb(" + ember + ")",
              "--shade": (prefs.shade - 30) / 140,
            } as CSSProperties
          }
        >
          <div className="bar">
            <nav inert={clear}>
              {pages.map(({ path: p, name, icon: Icon }) => (
                <Link
                  key={p}
                  href={p}
                  aria-label={name}
                  title={name}
                  aria-current={p === path ? "page" : undefined}
                >
                  <Icon className="i" />
                  <span>
                    <b>{name}</b>
                  </span>
                </Link>
              ))}
            </nav>
            <div className="mid" inert={clear}>
              {home ? (
                data && <Days />
              ) : (
                <Switch
                  label="Views"
                  items={page.tabs}
                  index={tab}
                  onChange={go}
                />
              )}
            </div>
            <div className="aa">
              <button
                inert={clear}
                className="wr"
                aria-label="Write"
                disabled={!data}
                onClick={() => write()}
              >
                <Plus />
                Write
              </button>
              <button
                className="fi"
                title="Find"
                aria-label="Find"
                inert={clear}
                onClick={() => useLayers.setState({ find: true })}
              >
                <Search />
              </button>
              {home && (
                <button
                  inert={clear}
                  className="hs9"
                  aria-label={stats ? "Hide stats" : "Show stats"}
                  onClick={() => show(!stats)}
                >
                  {stats ? <PanelRightClose /> : <PanelRightOpen />}
                </button>
              )}
              <button
                className="cl"
                aria-label={clear ? "Restore" : "Clear"}
                onClick={() => setClear(!clear)}
              >
                {clear ? <Minimize /> : <Scan />}
              </button>
            </div>
          </div>
          <main key={path} aria-label={page.name} className={"pg " + page.id}>
            {data ? (
              children
            ) : (
              <State
                loading={!error}
                error={error}
                retry={() => {
                  useStore.setState({ error: "" });
                  void boot(connected);
                }}
              />
            )}
          </main>
          {data && (
            <>
              <FocusBar />
              <Undo />
              <Layers />
              <FlightLayer />
              {layers.write && <Write data={layers.write} />}
            </>
          )}
          {layers.find && <Find />}
          {error && data && (
            <div className="failure" role="alert">
              {error}{" "}
              <Link href="/settings?section=data">Backup &amp; data</Link>
            </div>
          )}
        </div>
        {data && <WorkspaceAlerts />}
      </Motion.Provider>
    </Desk.Provider>
  );
}
