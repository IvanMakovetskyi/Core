import {
  useState,
  useRef,
  useCallback,
  useLayoutEffect,
  type KeyboardEvent,
} from "react";
import {
  useData,
  useStore,
  useToday,
  change,
  current,
  notify,
} from "@/services/workspace";
import {
  type Data,
  byId,
  put,
  entity,
  rescheduleTask,
  remove,
} from "@/services/model";
import { utc, day, offset, shift, dayLabel, duration } from "@/lib/dates";
import { useDisplay } from "@/services/display";
import { wallMinutes } from "../calendar/planner";
import { reminderSheet } from "./reminder";
import {
  drag,
  menu,
  openSheet,
  closeSheet,
  Title,
  startTimer,
  Slider,
  Line,
  useWeek,
  write,
} from "@/components/graphite/controls";
import { Field, clamp } from "@/components/graphite/grain";
import { blocks, clock } from "./input";
import { taskSheet, taskMenu, later } from "./tasking";
export type Block = ReturnType<typeof blocks>[number];
export const angle = (m: number) => (m / 720 - 0.5) * Math.PI;
export function pointerTime(
  pt: { clientX: number; clientY: number },
  rect: DOMRect,
  step = 5,
) {
  return (
    (Math.round(
      (((Math.atan2(
        pt.clientY - rect.y - rect.height / 2,
        pt.clientX - rect.x - rect.width / 2,
      ) /
        Math.PI /
        2 +
        1.25) %
        1) *
        1440) /
        step,
    ) *
      step) %
    1440
  );
}
export function useMinute() {
  const tz = useData().settings.tz;
  return useStore((s) => wallMinutes(s.clock, tz));
}
export function useSize() {
  const ref = useRef<HTMLDivElement>(null),
    [size, set] = useState({ w: 0, h: 0 });
  const bind = useCallback((el: HTMLDivElement | null) => {
    ref.current = el;
    if (!el) return;
    const update = () => set({ w: el.clientWidth, h: el.clientHeight });
    const obs = new ResizeObserver(update);
    obs.observe(el);
    update();
    return () => obs.disconnect();
  }, []);
  return { ref, bind, ...size };
}
export function place(
  date: string,
  top: number,
  len: number,
  b?: Block,
  title = "New block",
  taskId = "",
) {
  const d = current(),
    id = taskId || b?.item.id || crypto.randomUUID(),
    kind = taskId ? "task" : b?.item.kind || "event";
  const start = utc(date + "T" + clock(top), d.settings.tz),
    end = offset(start, len),
    conflict = blocks(d, date).find(
      (a) => a.item.id !== id && a.top < top + len && a.end > top,
    );
  const label =
    (b?.item.title || byId(d.tasks, id)?.title || title) +
    ", " +
    dayLabel(date, "EEE") +
    " " +
    clock(top) +
    " to " +
    clock(top + len) +
    (conflict ? ". Overlaps " + conflict.item.title : "");
  const ok = change(
    (x) => {
      if (kind === "task")
        rescheduleTask(x, id, { date, start: top, minutes: len });
      else if (kind === "reminder") {
        const r = byId(x.reminders, id)!;
        put(x.reminders, { ...r, at: start, anchor: start, notified: false });
      } else {
        const old = byId(x.events, id);
        put(x.events, {
          ...(old || { ...entity(title), id, block: true, task: "" }),
          start,
          end,
        });
      }
    },
    label,
    kind === "task" ? id : undefined,
  );
  return ok ? id : undefined;
}
export function openBlock(b: Block) {
  const { id, kind } = b.item;
  if (kind === "task") taskSheet(id);
  else if (kind === "reminder") reminderSheet(id);
  else openSheet(<EventSheet id={id} />);
}
export function blockKeys(
  e: KeyboardEvent,
  b: Block,
  date: string,
  ring = false,
) {
  if (!e.key.startsWith("Arrow")) return;
  e.preventDefault();
  const sign = /Right|Down/.test(e.key) ? 1 : -1,
    days = !ring && /Right|Left/.test(e.key) ? sign : 0,
    delta = sign * (ring ? 5 : 15);
  place(
    shift(date, days),
    clamp(b.top + (days || e.shiftKey ? 0 : delta), 0, 1439),
    Math.max(5, b.end - b.top + (e.shiftKey && !days ? delta : 0)),
    b,
  );
}
export function EventSheet({ id }: { id: string }) {
  const d = useData(),
    event = byId(d.events, id),
    today = useToday(),
    date = event ? day(event.start, d.settings.tz) : today,
    days = useWeek(date),
    slots = blocks(d, date),
    b = slots.find((s) => s.item.id === id);
  if (!event || !b) return null;
  const length = Math.round(
      (Date.parse(event.end) - Date.parse(event.start)) / 60000,
    ),
    conflict = slots.find(
      (s) => s.item.id !== id && s.top < b.end && s.end > b.top,
    );
  return (
    <>
      <p className="a-m">{event.block ? "Time block" : "Event"}</p>
      <Title
        value={event.title}
        save={(title) =>
          change((x) => put(x.events, { ...event, title }), "Event renamed")
        }
      />
      <Line
        label="Day"
        value={dayLabel(date)}
        items={days.map((v) => [dayLabel(v), () => place(v, b.top, length, b)])}
      />
      <label className="ln0">
        Starts
        <span />
        <input
          aria-label="Starts"
          type="time"
          step={300}
          value={clock(b.top)}
          onChange={(e) => {
            if (e.target.value)
              place(date, e.target.valueAsNumber / 60000, length, b);
          }}
        />
      </label>
      <div className="a-f">
        Length <span className="a-g" />
        {duration(length)}
      </div>
      <Slider
        label="Length"
        min={15}
        max={Math.max(length, 240)}
        step={5}
        value={length}
        onChange={(v) => place(date, b.top, v, b)}
      />
      <div className="a-sk" style={{ height: 66 }}>
        <Field
          n={1200}
          fixed
          generate={(i, a, r, c, w, h, t, o) => {
            const s = slots[i % slots.length];
            o.x = ((s.top + (s.end - s.top) * a) / 1440) * w;
            o.y = 8 + r * (h - 16);
            o.b = s === b ? 0.94 : 0.35;
          }}
        />
      </div>
      {conflict && (
        <button
          className="a-r"
          onClick={() => {
            let m = b.top;
            for (const s of slots)
              if (s !== b && s.end > m && s.top < m + length) m = s.end;
            if (m + length <= 1440) place(date, m, length, b);
            else notify("No gap that long");
          }}
        >
          Overlaps {conflict.item.title}. Move it
        </button>
      )}
      <div className="a-f w">
        <button
          className="a-c pr"
          onClick={() => startTimer(event.task, length)}
        >
          Start now
        </button>

        <button
          className="a-c"
          onClick={() => {
            if (confirm("Delete " + event.title + "?")) {
              change((x) => remove(x.events, id), "Deleted " + event.title);
              closeSheet();
            }
          }}
        >
          Delete
        </button>
      </div>
    </>
  );
}
function Word({ text, size }: { text: string; size: number }) {
  const [points, set] = useState<number[]>([]);
  useLayoutEffect(() => {
    let live = true;
    const family = "Outfit";
    void document.fonts.load('400 100px "' + family + '"').then(() => {
      if (!live) return;
      const c = document.createElement("canvas");
      c.width = 440;
      c.height = 150;
      const ctx = c.getContext("2d")!;
      ctx.font = '400 114px "' + family + '"';
      ctx.textAlign = "center";
      ctx.fillText(text, 220, 112, 414);
      const pixels = ctx.getImageData(0, 0, 440, 150).data,
        pts = [];
      for (let j = 3; j < pixels.length; j += 4)
        if (pixels[j] > 110) pts.push(j >> 2);
      set(pts);
    });
    return () => {
      live = false;
    };
  }, [text]);
  return (
    <div
      aria-label={text}
      style={{
        position: "absolute",
        width: size * 0.96,
        height: size * 0.42,
        top: "50%",
        left: "50%",
        translate: "-50% -50%",
        pointerEvents: "none",
      }}
    >
      <Field
        n={1500}
        amplitude={0.35}
        k={9}
        part={20}
        fixed
        generate={(i, a, b, c, w, h, t, o) => {
          if (!points.length) return;
          const p = points[Math.floor(a * points.length)];
          o.x = ((p % 440) / 440) * w;
          o.y = (((p / 440) | 0) / 150) * h;
          o.b = 0.47 + 0.52 * c;
        }}
      />
    </div>
  );
}
export function Dial({
  date,
  items,
  hot,
  hover,
  calendar = false,
}: {
  date: string;
  items: Block[];
  hot: string;
  hover: (id: string) => void;
  calendar?: boolean;
}) {
  const { ref, bind, w, h } = useSize(),
    now = useMinute(),
    today = useToday(),
    [preview, show] = useState<{ id: string; start: number; end: number }>(),
    [ghost, hint] = useState<number>(),
    d = useData(),
    clock12 = useDisplay((s) => s.prefs.clock12);
  const size = Math.max(10, Math.min(w, h) / 2 - 16),
    radius = size * (calendar ? 0.85 : 0.95),
    cx = w / 2,
    cy = h / 2,
    xy = (m: number, r: number) => [
      cx + Math.cos(angle(m)) * r,
      cy + Math.sin(angle(m)) * r,
    ],
    current = items.find((i) => i.top <= now && i.end > now && date === today),
    selected = items.find((i) => i.item.id === (preview?.id || hot)) || current,
    next = items.find((i) => i.top > now),
    active = selected === current && !hot && !preview;
  const from = preview?.start ?? selected?.top ?? now,
    to = preview?.end ?? selected?.end ?? next?.top ?? 1440;
  const title = selected?.item.title || "Open time",
    value =
      calendar && !hot
        ? duration(items.reduce((s, b) => s + b.end - b.top, 0))
        : active
          ? duration(Math.max(0, to - now))
          : clock(from);
  function arc(a: number, b: number, r: number) {
    const start = xy(a, r),
      end = xy(Math.min(a + 1439.9, b), r);
    return (
      "M" +
      start.join(" ") +
      "A" +
      r +
      " " +
      r +
      " 0 " +
      (b - a > 720 ? 1 : 0) +
      " 1 " +
      end.join(" ")
    );
  }
  function create(m: number, len = 30) {
    if (calendar) {
      const id = place(date, m, len);
      if (id) openSheet(<EventSheet id={id} />);
    } else write("", "Task", m, len, date);
  }
  return (
    <div
      className="dial"
      ref={bind}
      data-drop="dial"
      onPointerLeave={() => hint(undefined)}
    >
      {calendar && (
        <Field
          n={6800}
          origin
          part={22}
          fixed
          generate={(i, a, b, c, w, h, t, o) => {
            const block = i % 3 ? items[Math.floor(a * items.length)] : null,
              chosen = block?.item.id === preview?.id && preview,
              m = block
                ? chosen
                  ? chosen.start + (chosen.end - chosen.start) * b
                  : block.top + (block.end - block.top) * b
                : a * 1440,
              rr = radius - (block ? block.lane * 17 + c * 44 : 2 * b);
            o.x = w / 2 + Math.cos(angle(m)) * rr;
            o.y = h / 2 + Math.sin(angle(m)) * rr;
            o.b = block ? (block === selected ? 0.98 : 0.61) : 0.35;
            o.e = Number(today === date && Math.abs(now - m) < 3);
          }}
        />
      )}
      <svg
        width="100%"
        height="100%"
        style={{
          position: "absolute",
          inset: 0,
          touchAction: "none",
          overflow: "visible",
        }}
        onPointerMove={(e) => {
          if (e.target === e.currentTarget)
            hint(pointerTime(e, e.currentTarget.getBoundingClientRect()));
        }}
        onPointerDown={(e) => {
          if (e.target !== e.currentTarget) return;
          const r = e.currentTarget.getBoundingClientRect(),
            m = pointerTime(e, r);
          drag(
            e,
            (p) => hint(pointerTime(p, r)),
            (p) => create(m, Math.max(10, pointerTime(p, r) - m)),
          );
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget)
            create(pointerTime(e, e.currentTarget.getBoundingClientRect()));
        }}
      >
        <g
          opacity={calendar ? 0 : 1}
          pointerEvents="none"
          fill="none"
          stroke="rgba(255,243,226,.07)"
        >
          {[5, 14].map((dr) => (
            <circle key={dr} r={Math.max(0, radius - dr)} cx={cx} cy={cy} />
          ))}
          {Array.from({ length: 96 }, (_, i) => (
            <path
              key={i}
              d={
                "M" +
                xy(i * 15, radius + 6).join(" ") +
                "L" +
                xy(i * 15, radius + (i % 12 ? 9 : 13)).join(" ")
              }
              stroke={i % 12 ? "#fff3e23d" : "#fff3e2cc"}
            />
          ))}
          {[0, 6, 12, 18].map((hr) => {
            const [x, y] = xy(hr * 60, size * 0.86 - 26);
            return (
              <text
                x={x}
                y={y}
                key={hr}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="13.5"
                stroke="none"
                fill="#9a9790"
              >
                {clock12
                  ? (hr % 12 || 12) + (hr < 12 ? " am" : " pm")
                  : clock(hr * 60)}
              </text>
            );
          })}
          {ghost != null && !preview && (
            <path
              d={arc(ghost, ghost + 30, radius - 9)}
              stroke="#fff3e247"
              strokeWidth={14}
            />
          )}
        </g>
        {items.map((b) => {
          const { item } = b,
            key = item.id,
            r = Math.max(15, radius - b.lane * 17),
            a = preview?.id === key ? preview.start : b.top,
            end = preview?.id === key ? preview.end : b.end,
            task = item.kind === "task" ? byId(d.tasks, key) : null;
          return (
            <g
              key={key}
              role="button"
              tabIndex={0}
              data-block={key}
              aria-label={item.title + " " + clock(a) + " to " + clock(end)}
              fill="none"
              onFocus={() => hover(key)}
              onBlur={() => hover("")}
              onPointerEnter={() => {
                hint(undefined);
                hover(key);
              }}
              onPointerLeave={() => hover("")}
              onClick={() => openBlock(b)}
              onKeyDown={(e) => {
                if (e.key === "Enter") openBlock(b);
                else blockKeys(e, b, date, true);
              }}
              onContextMenu={(e) =>
                task
                  ? taskMenu(e, task)
                  : menu(e, [["Open", () => openBlock(b)]])
              }
              style={{ cursor: "grab" }}
              onPointerDown={(e) => {
                const rect = ref.current!.getBoundingClientRect(),
                  m = pointerTime(e, rect, 1),
                  resize = Math.abs(m - end) < Math.min(8, (end - a) * 0.25);
                const read = (p: PointerEvent) => {
                  const diff = pointerTime(p, rect, 1) - m,
                    step = p.shiftKey ? 1 : 5,
                    delta = Math.round(diff / step) * step,
                    start = resize ? a : clamp(a + delta, 0, 1439);
                  return {
                    start,
                    end: resize
                      ? clamp(end + delta, a + 10, a + 1440)
                      : start + end - a,
                    id: key,
                  };
                };
                drag(
                  e,
                  (p) => show(read(p)),
                  (p) => {
                    const q = read(p);
                    show(undefined);
                    if (
                      !calendar &&
                      task &&
                      Math.abs(
                        Math.hypot(
                          p.clientX - rect.left - cx,
                          p.clientY - rect.top - cy,
                        ) - r,
                      ) > 95
                    )
                      later(task);
                    else place(date, q.start, q.end - q.start, b);
                  },
                  () => show(undefined),
                );
              }}
            >
              <path
                d={arc(a, end, r - (calendar ? 22 : 9))}
                stroke="transparent"
                strokeWidth={calendar ? 44 : 24}
              />
              <path
                d={arc(a + 1, end - 1, r - 5)}
                stroke={
                  calendar ? "none" : b === selected ? "#fff" : "#fff3e26b"
                }
                strokeWidth={b === selected ? 5.5 : 4}
              />
              <path
                d={arc(a + 1, end - 1, Math.max(1, r - 14))}
                stroke={
                  calendar ? "none" : task?.done ? "#fff3e24a" : "#ece6db"
                }
                strokeWidth={b === selected ? 7 : 5}
              />
              {!calendar && b === current && (
                <path
                  d={arc(a, Math.max(a + 1, now), r - 5)}
                  stroke="var(--now)"
                  strokeWidth={5}
                />
              )}
            </g>
          );
        })}
        {!calendar && today === date && (
          <path
            pointerEvents="none"
            d={
              "M" +
              xy(now, size * 0.86 - 10).join(" ") +
              "L" +
              xy(now, radius + 16).join(" ")
            }
            stroke="var(--now)"
            strokeWidth={2}
          />
        )}
      </svg>
      <div className="hubtext" style={{ top: cy - size * 0.26 }}>
        {calendar && !hot ? "Planned" : title}
      </div>
      {calendar ? (
        <div
          className="hubtext"
          style={{ top: cy, fontSize: 60, fontWeight: 200 }}
        >
          {value}
        </div>
      ) : (
        <Word text={value} size={size} />
      )}
      <div
        className="hubtext"
        style={{ top: cy + size * 0.27, color: "var(--mu)" }}
      >
        {calendar && !hot
          ? next
            ? "Next: " + next.item.title
            : "Nothing more today"
          : active
            ? "left, until " + clock(to)
            : "to " + clock(to) + ", " + duration(to - from)}
      </div>
    </div>
  );
}
export function nextTime(d: Data, date: string) {
  return date === day(useStore.getState().clock, d.settings.tz)
    ? wallMinutes(useStore.getState().clock, d.settings.tz)
    : 420;
}
