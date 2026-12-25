import {
  useState,
  useRef,
  useEffect,
  type CSSProperties,
  type PointerEvent,
} from "react";
import { useSearchParams } from "next/navigation";
import {
  MousePointer2,
  PenLine,
  Minus,
  ArrowUpRight,
  Square,
  Circle,
  Type,
  Eraser,
  Undo2,
  Redo2,
  Copy,
  Download,
  Plus,
  SlidersHorizontal,
  Search,
  Ellipsis,
  Pin,
  Trash2,
} from "lucide-react";
import { change, useData, notify } from "@/services/workspace";
import { newNote, put, byId, type Note } from "@/services/model";
import { download } from "@/lib/download";
import { State } from "@/components/graphite/states";
import {
  View,
  Switch,
  Paper,
  menu,
  useKey,
  useDesk,
  openSheet,
  Line,
  Toggle,
} from "@/components/graphite/controls";
import { clamp } from "@/components/graphite/grain";
import { Preview } from "../knowledge/preview";
const icons = [
    MousePointer2,
    PenLine,
    Minus,
    ArrowUpRight,
    Square,
    Circle,
    Type,
    Eraser,
  ],
  tools = [
    "Select",
    "Pen",
    "Line",
    "Arrow",
    "Box",
    "Ellipse",
    "Text",
    "Eraser",
  ],
  keys = "vplabote",
  inks = ["#ece6db", "#8f8b84", "#c9b28a", "#c9674b", "#93a184", "#8a9ab0"],
  colors = ["Paper", "Ash", "Sand", "Rust", "Moss", "Steel"];
type Point = { x: number; y: number };
type Stroke = Note["drawing"][number] & { width?: number; kind?: string };
const pt = (p: Point) => p.x + " " + p.y;
function line(points: Point[], tool: number, snap: boolean) {
  const a = points[0],
    b = { ...points.at(-1)! },
    dx = b.x - a.x,
    dy = b.y - a.y,
    theta = Math.atan2(dy, dx),
    start = "M" + pt(a);
  if (tool === 1)
    return (
      start +
      points
        .slice(1)
        .map(
          (p, i) =>
            " Q" +
            pt(points[i]) +
            " " +
            (p.x + points[i].x) / 2 +
            " " +
            (p.y + points[i].y) / 2,
        )
        .join("") +
      " L" +
      pt(b)
    );
  if (snap) {
    if (tool > 3) b.y = a.y + Math.sign(dy || 1) * Math.abs(dx);
    else {
      const t = (Math.round((theta * 4) / Math.PI) * Math.PI) / 4;
      b.x = a.x + Math.cos(t) * Math.hypot(dx, dy);
      b.y = a.y + Math.sin(t) * Math.hypot(dx, dy);
    }
  }
  if (tool === 4)
    return (
      start +
      " L" +
      b.x +
      " " +
      a.y +
      " L" +
      pt(b) +
      " L" +
      a.x +
      " " +
      b.y +
      " Z"
    );
  if (tool === 5)
    return (
      Array.from(
        { length: 65 },
        (_, i) =>
          (i ? "L" : "M") +
          ((a.x + b.x) / 2 + ((a.x - b.x) / 2) * Math.cos((i * Math.PI) / 32)) +
          " " +
          ((a.y + b.y) / 2 + ((a.y - b.y) / 2) * Math.sin((i * Math.PI) / 32)),
      ).join(" ") + " Z"
    );
  const arrow = (t: number) =>
    " M" +
    pt(b) +
    " L" +
    (b.x - 9 * Math.cos(t)) +
    " " +
    (b.y - 9 * Math.sin(t));
  return (
    start +
    " L" +
    pt(b) +
    (tool === 3 ? arrow(theta + 0.5) + arrow(theta - 0.5) : "")
  );
}
function letters(p: Point, text: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 48;
  const ctx = canvas.getContext("2d")!;
  ctx.font = "32px Outfit";
  ctx.fillText(text, 0, 35);
  const data = ctx.getImageData(0, 0, 900, 48).data;
  let path = "";
  for (let y = 0; y < 48; y += 2)
    for (let x = 0; x < 900; x++) {
      const from = x;
      while (x < 900 && data[(y * 900 + x) * 4 + 3] > 96) x++;
      if (x > from)
        path +=
          " M" +
          (p.x + from / 2) +
          " " +
          (p.y + y / 2) +
          " L" +
          (p.x + x / 2) +
          " " +
          (p.y + y / 2);
    }
  return path;
}
function translate(s: Stroke, x: number, y: number) {
  return {
    ...s,
    path: s.path.replace(
      /([MLQ]?)\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g,
      (_, k, a, b) => " " + k + (Number(a) + x) + " " + (Number(b) + y),
    ),
  };
}
function Picture({ list, paper = false }: { list: Stroke[]; paper?: boolean }) {
  return (
    <svg
      viewBox="0 0 480 297.6"
      style={{ width: "100%", background: paper ? "white" : undefined }}
    >
      {list.map((s, i) => (
        <path
          key={i}
          style={{ "--i": i } as CSSProperties}
          stroke={paper ? "#222" : s.color}
          strokeWidth={s.width || 2}
          fill="none"
          d={s.path}
        />
      ))}
    </svg>
  );
}
function imageFile(list: Stroke[], svg: boolean) {
  const doc = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  doc.setAttribute("viewBox", svg ? "0 0 480 297.6" : "-18 -18 516 333.6");
  doc.setAttribute("width", "1600");
  doc.setAttribute("height", svg ? "992" : "1034");
  for (const s of list) {
    const p = document.createElementNS(doc.namespaceURI, "path");
    p.setAttribute("d", s.path);
    p.setAttribute("stroke", svg ? s.color : "#1b1a18");
    p.setAttribute("fill", "none");
    p.setAttribute("stroke-width", String(s.width || 2));
    doc.append(p);
  }
  return new XMLSerializer().serializeToString(doc);
}
async function png(list: Stroke[]) {
  const img = new Image();
  img.src =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(imageFile(list, false));
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 1034;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, 1600, 1034);
  ctx.drawImage(img, 0, 0);
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((v) =>
      v ? resolve(v) : reject(Error("Could not render PNG")),
    ),
  );
}
function Options({
  list,
  update,
}: {
  list: Stroke[];
  update: (s: string) => void;
}) {
  const [style, set] = useState("Flat vector"),
    [format, pick] = useState("As drawn"),
    [number, label] = useState(false);
  return (
    <div className="bf0">
      <h2 className="a-t">What the AI will see</h2>
      <div className="im0">
        <Picture list={list} paper />
      </div>
      <Line
        label="Style"
        value={style}
        items={[
          "Flat vector",
          "Ink drawing",
          "Clean diagram",
          "Soft 3D",
          "Photo",
        ].map((v) => [v, () => set(v)])}
      />
      <Line
        label="Format"
        value={format}
        items={["As drawn", "Square", "Wide", "Tall"].map((v) => [
          v,
          () => pick(v),
        ])}
      />
      <Toggle value={number} onChange={label}>
        Number the parts
      </Toggle>
      <textarea
        key={style + format + number}
        ref={(el) => {
          if (el) update(el.value);
        }}
        className="a-w"
        defaultValue={
          style +
          ", " +
          format +
          ". " +
          (number ? "Number the parts. " : "") +
          describe(list)
        }
        onChange={(e) => update(e.target.value)}
      />
    </div>
  );
}
const describe = (list: Stroke[]) =>
  list
    .map((s, i) => {
      const xy = s.path.match(/M\s*([\d.-]+)\s+([\d.-]+)/);
      return (
        i +
        1 +
        ". " +
        (s.kind || "Stroke") +
        (xy
          ? " at " +
            Math.round(+xy[1] / 4.8) +
            "%, " +
            Math.round(+xy[2] / 2.976) +
            "%"
          : "")
      );
    })
    .join("\n");
export default function Drawing() {
  const { tab, go } = useDesk(),
    d = useData(),
    query = useSearchParams(),
    [id, select] = useState(
      query.get("id") || d.notes.find((n) => n.drawing.length)?.id || "",
    ),
    [tool, pick] = useState(1),
    [ink, color] = useState(0),
    [width, weight] = useState(4),
    [selected, mark] = useState<number[]>([]),
    [preview, show] = useState<Stroke[]>(),
    [undo, remember] = useState<Stroke[][]>([]),
    [redo, future] = useState<Stroke[][]>([]),
    [menuAt, wheel] = useState<Point>(),
    [panel, toggle] = useState(false),
    [pin, filter] = useState(0),
    [q, search] = useState(""),
    [card, display] = useState<{ list: Stroke[]; ok: boolean }>(),
    [view, pan] = useState({ x: 0, y: 0, z: 1 });
  const note = byId(d.notes, id) || (tab === 2 ? d.notes[0] : undefined),
    words = useRef(""),
    board = useRef<SVGSVGElement>(null),
    space = useRef(false),
    pointer = useRef({ x: 400, y: 300 }),
    held = useRef<
      | { points: Point[]; view: typeof view; pan: boolean; move: boolean }
      | undefined
    >(undefined);
  const [extras, meta] = useState<Record<string, Stroke>>({});
  const list: Stroke[] = (note?.drawing || []).map((s) => ({
      ...extras[s.path],
      ...s,
    })),
    live = preview || list;
  useEffect(() => {
    if (!card) return;
    const timeout = setTimeout(() => display(undefined), 9000);
    return () => clearTimeout(timeout);
  }, [card]);
  useEffect(() => {
    function release(e: KeyboardEvent) {
      if (e.key === " ") space.current = false;
    }
    window.addEventListener("keyup", release);
    return () => window.removeEventListener("keyup", release);
  }, []);
  function save(strokes: Stroke[], track = true) {
    const n = note || { ...newNote("Untitled sketch"), collection: "Drawings" };
    if (
      change((x) =>
        put(x.notes, {
          ...n,
          drawing: strokes.map(({ path, color }) => ({ path, color })),
        }),
      )
    ) {
      select(n.id);
      if (track) {
        remember([...undo, list].slice(-80));
        future([]);
      }
      meta(Object.fromEntries(strokes.map((s) => [s.path, s])));
      mark([]);
      words.current = describe(strokes);
    }
    show(undefined);
  }
  function open(n?: Note) {
    select(n?.id || "");
    go(0);
    remember([]);
    future([]);
    mark([]);
    pan({ x: 0, y: 0, z: 1 });
    display(undefined);
  }
  function back(forward = false) {
    const stack = forward ? redo : undo;
    if (!stack.length) return;
    save(stack.at(-1)!, false);
    remember(forward ? [...undo, list] : undo.slice(0, -1));
    future(forward ? redo.slice(0, -1) : [...redo, list]);
  }
  async function copy(strokes: Stroke[], downloadFile = false) {
    try {
      const blob = await png(strokes);
      if (downloadFile) {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "sketch.png";
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        return;
      }
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob }),
      ]);
      display({ list: strokes, ok: true });
    } catch {
      display({ list: strokes, ok: false });
    }
  }
  const options = (s: Stroke[]) =>
    openSheet(
      <Options
        list={s}
        update={(text) => {
          words.current = text;
        }}
      />,
      true,
    );
  function erase() {
    if (selected.length && confirm("Delete selected strokes?"))
      save(list.filter((_, i) => !selected.includes(i)));
  }
  function showWheel() {
    const r = board.current?.getBoundingClientRect();
    if (r)
      wheel({
        x: clamp(pointer.current.x - r.x, 172, r.width - 172),
        y: clamp(pointer.current.y - r.y, 172, r.height - 172),
      });
  }
  useKey((e) => {
    if (tab === 1) return;
    const k = e.key.toLowerCase();
    if (e.ctrlKey || e.metaKey) {
      if (["a", "y", "z"].includes(k)) {
        e.preventDefault();
        if (k === "a") mark(list.map((_, i) => i));
        else back(k === "y");
      }
      return;
    }
    if (k === " ") space.current = true;
    if (k === "tab" && e.target === board.current) {
      e.preventDefault();
      if (menuAt) wheel(undefined);
      else showWheel();
    }
    if (k === "escape") {
      wheel(undefined);
      toggle(false);
      mark([]);
    }
    if (k === "delete") erase();
    if (k === "c") void copy(list);
    if (k.length === 1 && keys.includes(k)) pick(keys.indexOf(k));
    if (k.startsWith("arrow") && selected.length) {
      const dx = k === "arrowleft" ? -2 : k === "arrowright" ? 2 : 0,
        dy = k === "arrowup" ? -2 : k === "arrowdown" ? 2 : 0;
      save(
        list.map((s, i) => (selected.includes(i) ? translate(s, dx, dy) : s)),
      );
      mark(selected);
    }
  });
  const toolButtons = (radial = false) =>
    icons.map((I, i) => (
      <button
        key={i}
        className="tl0"
        title={tools[i] + " (" + keys[i].toUpperCase() + ")"}
        aria-label={tools[i]}
        aria-pressed={tool === i}
        onPointerUp={() => {
          if (radial) {
            pick(i);
            wheel(undefined);
          }
        }}
        onClick={() => pick(i)}
        style={radial ? around(i, 8, 142) : {}}
      >
        <I />
      </button>
    ));
  function around(i: number, n: number, r: number) {
    return {
      left: Math.sin((i * Math.PI * 2) / n) * r,
      top: -Math.cos((i * Math.PI * 2) / n) * r,
      animationDelay: i * 12 + "ms",
    };
  }
  const palette = (radial = false) =>
    inks.map((v, i) => (
      <button
        key={v}
        className="in0"
        title={colors[i]}
        aria-pressed={ink === i}
        style={
          { "--k": v, ...(radial ? around(i, 6, 84) : {}) } as CSSProperties
        }
        onPointerUp={() => {
          if (radial) {
            color(i);
            wheel(undefined);
          }
        }}
        onClick={() => {
          color(i);
          if (selected.length)
            save(
              list.map((s, k) =>
                selected.includes(k) ? { ...s, color: v } : s,
              ),
            );
        }}
      />
    ));
  const widths = [2, 4, 8, 16].map((v) => (
    <button
      className="wd0"
      key={v}
      title={v + " px"}
      aria-pressed={width === v}
      onClick={() => weight(v)}
    >
      <i style={{ height: v }} />
    </button>
  ));
  function point(e: PointerEvent<SVGSVGElement>) {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      e.currentTarget.getScreenCTM()!.inverse(),
    );
    return { x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10 };
  }
  const canvas = (
    <div className={tab ? "bb4 bd0" : "b5 bd0"}>
      <svg
        className="cv0"
        ref={board}
        tabIndex={0}
        role="application"
        aria-label="Drawing board"
        viewBox={[view.x, view.y, 480 / view.z, 297.6 / view.z].join(" ")}
        onContextMenu={(e) => e.preventDefault()}
        onWheel={(e) => {
          const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
              e.currentTarget.getScreenCTM()!.inverse(),
            ),
            z = clamp(view.z * Math.exp(-e.deltaY * 0.001), 0.2, 6);
          pan({
            x: p.x - ((p.x - view.x) * view.z) / z,
            y: p.y - ((p.y - view.y) * view.z) / z,
            z,
          });
        }}
        onPointerDown={(e) => {
          pointer.current = { x: e.clientX, y: e.clientY };
          if (e.button === 2) {
            showWheel();
            return;
          }
          wheel(undefined);
          const p = point(e),
            i = Number((e.target as SVGElement).dataset.i ?? -1);
          if (!space.current) {
            if (tool === 0) {
              mark(i < 0 ? [] : [i]);
              if (i < 0) return;
            }
            if (tool === 7) {
              if (i >= 0) save(list.filter((_, j) => j !== i));
              return;
            }
            if (tool === 6) {
              const value = prompt("Text");
              if (value)
                save([
                  ...list,
                  {
                    path: letters(p, value),
                    kind: value,
                    color: inks[ink],
                    width: 1,
                  },
                ]);
              return;
            }
          }
          e.currentTarget.setPointerCapture(e.pointerId);
          held.current = {
            points: [p],
            pan: space.current,
            view,
            move: tool === 0,
          };
        }}
        onPointerMove={(e) => {
          pointer.current = { x: e.clientX, y: e.clientY };
          const h = held.current;
          if (!h) return;
          const p = point(e),
            a = h.points[0];
          if (h.pan) {
            pan({ ...view, x: view.x + a.x - p.x, y: view.y + a.y - p.y });
            return;
          }
          if (h.move) {
            show(
              list.map((s, i) =>
                selected.includes(i) ? translate(s, p.x - a.x, p.y - a.y) : s,
              ),
            );
            return;
          }
          h.points.push(p);
          show([
            ...list,
            {
              path: line(h.points, tool, e.shiftKey),
              color: inks[ink],
              kind: tools[tool],
              width: width / 2,
            },
          ]);
        }}
        onPointerUp={() => {
          if (held.current && preview) save(preview);
          held.current = undefined;
          wheel(undefined);
        }}
        onPointerCancel={() => {
          held.current = undefined;
          show(undefined);
        }}
      >
        {live.map((s, i) => (
          <path
            key={i}
            data-i={i}
            d={s.path}
            stroke={s.color}
            strokeWidth={s.width || 2}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={
              selected.includes(i)
                ? { filter: "drop-shadow(0 0 4px white)" }
                : {}
            }
          />
        ))}
      </svg>
      {menuAt && (
        <div
          className="wh5 on"
          style={{ left: menuAt.x, top: menuAt.y }}
          onContextMenu={(e) => e.preventDefault()}
        >
          <div className="bg5" />
          {toolButtons(true)}
          {palette(true)}
          <b>{tools[tool]}</b>
        </div>
      )}
      {selected.length > 0 && (
        <div
          className="a-f a-sm"
          style={{ position: "absolute", top: 80, left: 24 }}
        >
          {palette()}
          <button
            className="tl0"
            title="Duplicate"
            onClick={() =>
              save([...list, ...selected.map((i) => translate(list[i], 8, 8))])
            }
          >
            <Copy />
          </button>
          <button className="tl0" title="Delete" onClick={erase}>
            <Trash2 />
          </button>
        </div>
      )}
    </div>
  );
  const library = d.notes
    .filter((n) => n.drawing.length && (!pin || n.tags.includes("Pinned")))
    .toSorted(
      (a, b) =>
        Number(b.tags.includes("Pinned")) - Number(a.tags.includes("Pinned")),
    );
  const copyButton = (
    <Paper onClick={() => copy(list)} disabled={!list.length}>
      <Copy />
      Copy for AI
    </Paper>
  );
  return (
    <State
      empty={tab === 1 && !d.notes.some((n) => n.drawing.length)}
      action={() => open()}
    >
      {tab === 1 ? (
        <View
          left={
            <label className="a-w a-f">
              <Search />
              <input
                placeholder="Find a drawing"
                value={q}
                onChange={(e) => search(e.target.value)}
              />
            </label>
          }
          mid={
            <Switch items={["All", "Pinned"]} index={pin} onChange={filter} />
          }
          right={
            <Paper onClick={() => open()}>
              <Plus />
              New drawing
            </Paper>
          }
        >
          <div className="lb6 a-sc">
            {library
              .filter((n) => n.title.toLowerCase().includes(q.toLowerCase()))
              .map((n) => (
                <article className="it6" key={n.id}>
                  <button className="op6" onClick={() => open(n)}>
                    <span className="pc6">
                      <Picture list={n.drawing} />
                    </span>
                    <span className="tt6">
                      <b>{n.title}</b>In {n.collection}
                    </span>
                  </button>
                  {n.tags.includes("Pinned") && (
                    <span className="pi6">
                      <Pin />
                    </span>
                  )}
                  <div className="ac6">
                    <button className="a-c" onClick={() => copy(n.drawing)}>
                      Copy for AI
                    </button>
                    <button
                      className="a-c ic"
                      title="More"
                      onClick={(e) =>
                        menu(e, [
                          ["What the AI will see", () => options(n.drawing)],
                          [
                            "Pin",
                            () =>
                              change(
                                (x) =>
                                  put(x.notes, {
                                    ...n,
                                    tags: n.tags.includes("Pinned")
                                      ? n.tags.filter((t) => t !== "Pinned")
                                      : [...n.tags, "Pinned"],
                                  }),
                                "Pin changed",
                              ),
                          ],
                          [
                            "Duplicate",
                            () =>
                              change(
                                (x) =>
                                  x.notes.push({
                                    ...newNote(n.title + " copy"),
                                    drawing: n.drawing,
                                  }),
                                "Drawing duplicated",
                              ),
                          ],
                          ["Save PNG", () => copy(n.drawing, true)],
                          [
                            "Delete",
                            () => {
                              if (confirm("Remove the drawing from this note?"))
                                change(
                                  (x) => put(x.notes, { ...n, drawing: [] }),
                                  "Drawing removed",
                                );
                            },
                          ],
                        ])
                      }
                    >
                      <Ellipsis />
                    </button>
                  </div>
                </article>
              ))}
            <button className="nw6" onClick={() => open()}>
              <Plus />
              Empty sheet
            </button>
          </div>
        </View>
      ) : (
        <View
          left={
            <button
              className="a-c nm6"
              onClick={(e) =>
                menu(
                  e,
                  d.notes.map((n) => [
                    n.title,
                    () => {
                      select(n.id);
                      remember([]);
                      future([]);
                    },
                  ]),
                )
              }
            >
              {note?.title || "Untitled sketch"}
            </button>
          }
          right={
            <>
              {!tab && (
                <>
                  <button className="a-c" onClick={() => toggle(!panel)}>
                    <PenLine />
                    Tools
                  </button>
                  <button className="a-c" onClick={() => options(list)}>
                    <SlidersHorizontal />
                    Options
                  </button>
                </>
              )}
              {copyButton}
            </>
          }
        >
          {tab === 2 ? (
            <>
              <article className="nt4 a-sl a-sc">
                <h1 className="a-h">{note?.title}</h1>
                {note && <Preview note={note} />}
                <div className="fg4">
                  <Picture list={live} />
                </div>
                <p className="cp4">Kept as editable SVG paths</p>
              </article>
              <section className="b4">
                {canvas}
                <div className="t4">{toolButtons()}</div>
                <div className="k4">
                  {palette()}
                  {widths}
                </div>
              </section>
            </>
          ) : (
            <>
              {canvas}
              {panel && (
                <div
                  className="a-sm a-f w"
                  style={{
                    position: "absolute",
                    top: 8,
                    right: 24,
                    width: 490,
                    padding: 12,
                  }}
                >
                  {toolButtons()}
                  {palette()}
                  {widths}
                </div>
              )}
              <div className="ct5">
                <button
                  className="tl0"
                  aria-label="Undo"
                  disabled={!undo.length}
                  onClick={() => back()}
                >
                  <Undo2 />
                </button>
                <button
                  className="tl0"
                  aria-label="Redo"
                  disabled={!redo.length}
                  onClick={() => back(true)}
                >
                  <Redo2 />
                </button>
                <button
                  className="a-c"
                  onClick={() =>
                    download(
                      "drawing.svg",
                      imageFile(list, true),
                      "image/svg+xml",
                    )
                  }
                >
                  <Download />
                  Export SVG
                </button>
              </div>
              <button className="cu5" onClick={() => toggle(!panel)}>
                <i style={{ background: inks[ink], height: width }} />
                {tools[tool]}, {colors[ink].toLowerCase()}
              </button>
            </>
          )}
        </View>
      )}
      {card && (
        <div className="cc0 a-sm">
          <div className="im0">
            <Picture list={card.list} paper />
          </div>
          <div>
            <b>{card.ok ? "PNG copied" : "Clipboard unavailable"}</b>
            <p>1600 px wide. No image sent.</p>
            <button
              className="a-c"
              onClick={() =>
                card.ok
                  ? navigator.clipboard
                      .writeText(words.current || describe(card.list))
                      .catch(() => notify("Clipboard unavailable"))
                  : copy(card.list, true)
              }
            >
              {card.ok ? "Copy the words too" : "Save PNG"}
            </button>
            <button className="a-c" onClick={() => options(card.list)}>
              Options
            </button>
          </div>
        </div>
      )}
    </State>
  );
}
