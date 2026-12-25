"use client";
import {
  createContext,
  useContext,
  useMemo,
  useRef,
  useState,
  useEffect,
  useLayoutEffect,
  type ReactNode,
  type PointerEvent as Press,
  type MouseEvent as Click,
  type ComponentProps,
} from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { send } from "./motion";
import { create } from "zustand";
import { X, ChevronDown } from "lucide-react";
import { Motion, Grain, Field, clamp } from "./grain";
import { useStore, useData, change, notify } from "@/services/workspace";
import { now, dayLabel, range, shift, week } from "@/lib/dates";
import { elapsed, finish } from "@/features/operations";
import { useDisplay } from "@/services/display";
type Actions = Array<[string, () => void, string?]>;
type Overlay = { content: ReactNode; back: HTMLElement; wide?: boolean };
type Layers = {
  sheet?: Overlay;
  menu?: { items: Actions; x: number; y: number; back: HTMLElement };
  write?: {
    text: string;
    kind?: string;
    start?: number;
    length?: number;
    date?: string;
  };
  find?: boolean;
};
export const useLayers = create<Layers>(() => ({}));
export const Desk = createContext({
  tab: 0,
  go: (i: number) => {
    void i;
  },
  clear: false,
  stats: true,
});
export const useDesk = () => useContext(Desk);
export const openSheet = (content: ReactNode, wide = false) =>
  useLayers.setState({
    sheet: {
      content,
      wide,
      back:
        useLayers.getState().sheet?.back ||
        (document.activeElement as HTMLElement),
    },
  });
export const closeSheet = () => useLayers.setState({ sheet: undefined });
export const write = (
  text = "",
  kind?: string,
  start?: number,
  length?: number,
  date?: string,
) =>
  useLayers.setState({
    write: { text, kind, start, length, date },
    find: false,
  });
export const menu = (e: Click, items: Actions) => {
  e.preventDefault();
  e.stopPropagation();
  const r = e.currentTarget.getBoundingClientRect();
  useLayers.setState({
    menu: {
      items,
      x: e.type === "contextmenu" && e.clientX ? e.clientX : r.left,
      y: e.type === "contextmenu" && e.clientY ? e.clientY : r.bottom + 4,
      back: e.currentTarget as HTMLElement,
    },
  });
};
export function useKey(handler: (e: KeyboardEvent) => void) {
  useEffect(() => {
    function key(e: KeyboardEvent) {
      const el = e.target as HTMLElement;
      if (
        !e.defaultPrevented &&
        !el.isContentEditable &&
        !el.closest("input,textarea,select,dialog,[role=dialog],.a-mn") &&
        !useLayers.getState().menu
      )
        handler(e);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [handler]);
}
export function useWeek(date: string) {
  const sun = useDisplay((s) => s.prefs.sunday);
  return useMemo(
    () => (sun ? range(shift(week(shift(date, 1))[0], -1), 7) : week(date)),
    [sun, date],
  );
}
export const useDays = (date: string) =>
  useWeek(date).map((value) => ({ value, label: dayLabel(value, "EEE") }));
export function View({
  children,
  left,
  right,
  mid,
  num,
}: {
  children: ReactNode;
  left?: ReactNode;
  right?: ReactNode;
  mid?: ReactNode;
  num?: number;
}) {
  const { tab } = useDesk(),
    has = !!(left || right || mid);
  return (
    <section className={"vw vx" + (num ?? tab + 1) + (has ? " hs" : "")}>
      {has && (
        <div className="vs">
          <div className="vl a-f">{left}</div>
          <div className="mid">{mid}</div>
          <div className="vr a-f">{right}</div>
        </div>
      )}
      <div className="vb">{children}</div>
    </section>
  );
}
export function Switch({
  items,
  index,
  onChange,
  label = "View",
}: {
  items: string[];
  index: number;
  onChange: (i: number) => void;
  label?: string;
}) {
  return (
    <div className="a-sw" role="group" aria-label={label}>
      {items.map((name, i) => (
        <button
          key={name + i}
          aria-pressed={index === i}
          onClick={() => onChange(i)}
          onKeyDown={(e) => {
            if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
              e.preventDefault();
              const next =
                (i + (e.key === "ArrowLeft" ? -1 : 1) + items.length) %
                items.length;
              onChange(next);
              e.currentTarget
                .parentElement!.querySelectorAll("button")
                [next].focus();
            }
          }}
        >
          {name}
          {index === i && (
            <Grain
              kind="dust"
              style={{
                position: "absolute",
                inset: "auto 12px 2px",
                height: 7,
              }}
            />
          )}
        </button>
      ))}
      <Field n={480} k={11} part={0} />
    </div>
  );
}
export function Paper({
  children,
  className = "",
  ...props
}: ComponentProps<"button">) {
  const [on, set] = useState(false);
  return (
    <button
      className={"gb pp " + className}
      {...props}
      onPointerEnter={() => set(true)}
      onPointerLeave={() => set(false)}
      onFocus={() => set(true)}
      onBlur={() => set(false)}
      onPointerDown={(e) => e.currentTarget.dispatchEvent(new Event("burst"))}
    >
      <Field
        dark
        n={950}
        k={9}
        part={0}
        style={{ zIndex: -1 }}
        generate={(i, a, b, c, w, h, t, o) => {
          o.x = 4 + a * (w - 8);
          o.y = on ? 4 + b * (h - 8) : h - 3 - b ** 4 * 11;
          o.b = on ? 0.12 + 0.42 * c : 0.6;
        }}
      />
      {children}
    </button>
  );
}
export function Line({
  label,
  value,
  items,
}: {
  label: string;
  value: string;
  items: Actions;
}) {
  return (
    <button className="ln0" onClick={(e) => menu(e, items)}>
      <span>{label}</span>
      <b>{value}</b>
      <ChevronDown />
    </button>
  );
}
export function Toggle({
  value,
  onChange,
  children,
}: {
  value: boolean;
  onChange: (v: boolean) => void;
  children: ReactNode;
}) {
  return (
    <button
      className="a-tg"
      role="switch"
      aria-checked={value}
      onClick={() => onChange(!value)}
    >
      <span>{children}</span>
      <i>
        {value && <Grain kind="blob" style={{ width: 30, height: 30 }} />}
        <Field n={220} />
        <b />
      </i>
    </button>
  );
}
export function Slider({
  label,
  value,
  min = 0,
  max = 100,
  step = 2,
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (v: number) => void;
}) {
  const fraction = (value - min) / (max - min);
  return (
    <div className="slide">
      <Grain v={fraction} />
      <Field n={840} part={0} />
      <input
        aria-label={label}
        type="range"
        {...{ value, min, max, step }}
        onChange={(e) => onChange(e.target.valueAsNumber)}
      />
    </div>
  );
}
export function Title({
  value,
  save,
  label = "Title",
  className = "a-t",
}: {
  value: string;
  save: (v: string) => void;
  label?: string;
  className?: string;
}) {
  return (
    <input
      key={value}
      aria-label={label}
      className={className}
      defaultValue={value}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          e.currentTarget.value = value;
          e.currentTarget.blur();
        }
        if (e.key === "Enter") e.currentTarget.blur();
      }}
      onBlur={(e) => {
        const v = e.target.value.trim();
        if (v && v !== value) save(v);
        else e.target.value = value;
      }}
    />
  );
}
export function Count({
  value,
  format = String,
}: {
  value: number;
  format?: (n: number) => string;
}) {
  const ref = useRef<HTMLSpanElement>(null),
    prev = useRef(value),
    still = useContext(Motion).still;
  useGSAP(
    () => {
      const obj = { v: prev.current };
      prev.current = value;
      if (!still && value !== obj.v)
        gsap.to(obj, {
          v: value,
          duration: 0.42,
          ease: "answer",
          onUpdate: () => {
            if (ref.current)
              ref.current.textContent = format(Math.round(obj.v));
          },
        });
    },
    { scope: ref, dependencies: [value, still], revertOnUpdate: true },
  );
  return <span ref={ref}>{format(value)}</span>;
}
function Menu({ data }: { data: NonNullable<Layers["menu"]> }) {
  const ref = useRef<HTMLDivElement>(null),
    { items, back, x, y } = data;
  const dismiss = () => {
    useLayers.setState({ menu: undefined });
    back.focus({ preventScroll: true });
  };
  useLayoutEffect(() => {
    const el = ref.current!,
      r = el.getBoundingClientRect();
    el.style.left = clamp(x, 8, innerWidth - r.width - 8) + "px";
    el.style.top = clamp(y, 8, innerHeight - r.height - 8) + "px";
    el.querySelector("button")?.focus();
    function outside(e: PointerEvent) {
      if (!el.contains(e.target as Node)) dismiss();
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  });
  return (
    <div
      ref={ref}
      role="menu"
      className="a-mn a-sc"
      onKeyDown={(e) => {
        const buttons = [...e.currentTarget.querySelectorAll("button")],
          i = buttons.indexOf(document.activeElement as HTMLButtonElement),
          n = items.length;
        if (["Escape", "Tab"].includes(e.key)) {
          e.preventDefault();
          e.stopPropagation();
          dismiss();
          return;
        }
        const j =
          e.key === "ArrowDown"
            ? (i + 1) % n
            : e.key === "ArrowUp"
              ? (i + n - 1) % n
              : e.key === "End"
                ? n - 1
                : e.key === "Home"
                  ? 0
                  : e.key.length === 1 && e.key !== " "
                    ? items.findIndex(([s]) =>
                        s.toLowerCase().startsWith(e.key.toLowerCase()),
                      )
                    : -1;
        if (j >= 0) {
          e.preventDefault();
          buttons[j].focus();
        }
      }}
    >
      {items.map(([name, run, hint], i) => (
        <button
          key={i}
          role="menuitem"
          onClick={() => {
            dismiss();
            run();
          }}
        >
          {name}
          {hint && <small>{hint}</small>}
        </button>
      ))}
    </div>
  );
}
function Sheet({ data }: { data: Overlay }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    if (!el.contains(document.activeElement))
      el.querySelector("button")?.focus();
    function outside(e: PointerEvent) {
      if (
        !el.contains(e.target as Node) &&
        !(e.target as HTMLElement).closest(".a-mn,.a-ov,dialog,.a-un")
      )
        closeSheet();
    }
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      data.back.focus({ preventScroll: true });
    };
  }, [data]);
  return (
    <div
      role="dialog"
      aria-label="Details"
      className={"sh0 a-sm" + (data.wide ? " wd" : "")}
      ref={ref}
    >
      <button className="sx0" aria-label="Close" onClick={closeSheet}>
        <X />
      </button>
      <div className="sb0 a-sc">{data.content}</div>
    </div>
  );
}
export function Layers() {
  const { menu, sheet } = useLayers();
  return (
    <>
      {sheet && <Sheet data={sheet} />}
      {menu && <Menu data={menu} />}
    </>
  );
}
export function startTimer(task = "", minutes = 25) {
  if (useStore.getState().data?.timer) {
    notify("Stop the current timer first");
    return;
  }
  change((d) => {
    d.timer = { start: now(), run: now(), elapsed: 0, minutes, task };
  }, "Focus started");
  closeSheet();
}
export function FocusBar() {
  const { timer, tasks } = useData(),
    clock = useStore((s) => (s.data?.timer ? s.clock : ""));
  if (!timer) return null;
  const ms = elapsed(timer, clock),
    sec = Math.max(0, Math.ceil(timer.minutes * 60 - ms / 1000));
  return (
    <div className="a-sm a-f focusbar">
      <span className="a-g">
        {tasks.find((t) => t.id === timer.task)?.title || "Focus"}
      </span>
      <span style={{ color: "var(--now)", fontSize: 25 }}>
        {Math.floor(sec / 60)}:{String(sec % 60).padStart(2, "0")}
      </span>
      <button
        className="a-c"
        onClick={() =>
          change(
            (d) => {
              d.timer = {
                ...timer,
                run: timer.run ? null : now(),
                elapsed: ms,
              };
            },
            timer.run ? "Paused" : "Resumed",
          )
        }
      >
        {timer.run ? "Pause" : "Resume"}
      </button>
      <button className="a-c" onClick={() => change(finish, "Focus stopped")}>
        Stop
      </button>
      <Grain
        v={ms / (timer.minutes * 60000)}
        e
        style={{
          position: "absolute",
          bottom: 1,
          left: 12,
          right: 12,
          height: 6,
        }}
      />
      <Field n={800} />
    </div>
  );
}
export function Undo() {
  const undo = useStore((s) => s.undo),
    toast = useStore((s) => s.toast),
    ref = useRef<HTMLDivElement>(null),
    progress = useRef(1);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el || !undo) return;
      progress.current = 1;
      const countdown = gsap.to(progress, {
        current: 0,
        duration: 7,
        ease: "none",
        onComplete: () => {
          if (useStore.getState().undo === undo)
            useStore.setState({ undo: undefined });
        },
      });
      const pause = () => countdown.pause(),
        resume = () => {
          if (!el.matches(":hover,:focus-within")) countdown.resume();
        };
      el.addEventListener("pointerenter", pause);
      el.addEventListener("focusin", pause);
      el.addEventListener("pointerleave", resume);
      el.addEventListener("focusout", resume);
      return () => {
        el.removeEventListener("pointerenter", pause);
        el.removeEventListener("pointerleave", resume);
        el.removeEventListener("focusin", pause);
        el.removeEventListener("focusout", resume);
      };
    },
    { scope: ref, dependencies: [undo], revertOnUpdate: true },
  );
  return undo || toast ? (
    <div className="a-un" ref={ref} role="status">
      <span>{undo?.message || toast}</span>
      {undo && (
        <>
          <button
            className="a-c pr"
            onClick={() => {
              useStore.setState({ undo: undefined, toast: "" });
              undo.apply();
            }}
          >
            Undo
          </button>
          <Field
            n={900}
            part={0}
            generate={(i, a, b, c, w, h, t, o) => {
              o.x = a * w * progress.current;
              o.y = h - 2 - b ** 3 * 6;
              o.b = 0.72;
            }}
          />
        </>
      )}
    </div>
  ) : null;
}
export function drag(
  e: Press,
  move: (e: PointerEvent) => void,
  end: (e: PointerEvent) => void,
  cancel?: () => void,
) {
  if (e.button) return;
  const el = e.currentTarget as HTMLElement;
  let moved = false;
  const ctl = new AbortController(),
    opt = { signal: ctl.signal };
  window.addEventListener(
    "pointermove",
    (p) => {
      if (!el.isConnected) {
        ctl.abort();
        cancel?.();
        return;
      }
      if (
        !moved &&
        Math.hypot(p.clientX - e.clientX, p.clientY - e.clientY) < 6
      )
        return;
      moved = true;
      move(p);
    },
    opt,
  );
  window.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape" && moved) {
        event.preventDefault();
        ctl.abort();
        cancel?.();
      }
    },
    { ...opt, capture: true },
  );
  window.addEventListener(
    "pointercancel",
    () => {
      ctl.abort();
      cancel?.();
    },
    opt,
  );
  window.addEventListener(
    "pointerup",
    (p) => {
      ctl.abort();
      if (!moved) return;
      const stop = (ev: MouseEvent) => {
        if (Math.hypot(ev.clientX - p.clientX, ev.clientY - p.clientY) > 3)
          return;
        ev.stopImmediatePropagation();
        ev.preventDefault();
      };
      window.addEventListener("click", stop, { once: true, capture: true });
      setTimeout(() => window.removeEventListener("click", stop, true), 80);
      end(p);
    },
    opt,
  );
}
export function carry(
  e: Press,
  drop: (target: string, p: PointerEvent) => void,
  hover?: (target: string, p: PointerEvent) => void,
) {
  const el = e.currentTarget as HTMLElement,
    r = el.getBoundingClientRect();
  let ghost: HTMLElement | undefined,
    target: HTMLElement | null = null;
  const clear = () => {
    ghost?.remove();
    el.classList.remove("a-lift");
    target?.classList.remove("ov");
  };
  drag(
    e,
    (p) => {
      if (!ghost) {
        ghost = el.cloneNode(true) as HTMLElement;
        ghost.setAttribute("aria-hidden", "true");
        ghost.inert = true;
        ghost.classList.add("a-gh");
        Object.assign(ghost.style, {
          width: r.width + "px",
          height: r.height + "px",
          left: r.x + "px",
          top: r.y + "px",
          translate: "none",
        });
        el.closest(".vw,.pg")!.appendChild(ghost);
        el.classList.add("a-lift");
      }
      ghost.style.transform =
        "translate(" +
        (p.clientX - e.clientX) +
        "px," +
        (p.clientY - e.clientY) +
        "px)";
      target?.classList.remove("ov");
      target =
        document
          .elementFromPoint(p.clientX, p.clientY)
          ?.closest<HTMLElement>("[data-drop]") || null;
      target?.classList.add("ov");
      hover?.(target?.dataset.drop || "", p);
    },
    (p) => {
      clear();
      hover?.("", p);
      if (target) {
        drop(target.dataset.drop!, p);
        send(r, target);
      }
    },
    clear,
  );
}
export function Hold({
  children,
  className,
  onFinish,
  onOpen,
  ...props
}: Omit<ComponentProps<"button">, "onClick"> & {
  onFinish: () => void;
  onOpen: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null),
    tl = useRef<gsap.core.Timeline | null>(null),
    ate = useRef(false),
    still = useContext(Motion).still;
  const { contextSafe } = useGSAP({ scope: ref });
  const begin = () =>
    contextSafe(() => {
      ate.current = false;
      tl.current?.kill();
      const el = ref.current!;
      tl.current = gsap
        .timeline()
        .to(el.querySelector(".hr0"), {
          width: "100%",
          duration: 0.72,
          delay: 0.14,
          ease: "none",
        })
        .call(() => {
          ate.current = true;
          el.classList.add("dn0");
        })
        .to({}, { duration: still ? 0 : 0.3 })
        .call(() => {
          onFinish();
          el.classList.remove("dn0");
          gsap.set(el.querySelector(".hr0"), { clearProps: "width" });
        });
    })();
  const release = () => {
    if (!ate.current) tl.current?.timeScale(3).reverse();
  };
  return (
    <button
      ref={ref}
      {...props}
      className={className}
      onPointerDown={(e) => {
        if (!e.button) begin();
      }}
      onPointerLeave={release}
      onPointerUp={release}
      onPointerCancel={release}
      onClick={() => {
        if (!ate.current) onOpen();
        ate.current = false;
      }}
      onKeyDown={(e) => {
        if (e.key === " ") {
          e.preventDefault();
          if (!e.repeat) onFinish();
        }
      }}
    >
      {children}
      <i className="hr0" />
    </button>
  );
}
