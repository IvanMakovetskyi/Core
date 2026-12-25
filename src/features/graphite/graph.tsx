import { useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Minus,
  Plus,
  Maximize,
  X,
  ArrowLeft,
  Link2,
} from "lucide-react";
import { useData, change } from "@/services/workspace";
import { put, byId, matches, type Note } from "@/services/model";
import { Field, Grain, clamp } from "@/components/graphite/grain";
import { State } from "@/components/graphite/states";
import {
  menu,
  drag,
  View,
  Switch,
  useDesk,
  useKey,
  write,
} from "@/components/graphite/controls";
import { network, NoteBody } from "./notes";
import { useSize } from "./planner";
function connections(notes: Note[], tab: number) {
  const net = network(notes),
    adj = new Map(notes.map((n) => [n, net.adjacent(n)]));
  return { net, adj, suggestions: tab ? missingLinks(notes, adj) : [] };
}
function missingLinks(notes: Note[], adj: Map<Note, Note[]>) {
  return notes.flatMap((a, i) =>
    notes.slice(i + 1).flatMap((b) => {
      const tag = a.tags.find((t) => b.tags.includes(t));
      return !tag || adj.get(a)?.includes(b) ? [] : [{ a, b, tag }];
    }),
  );
}
export default function Graph() {
  const { notes } = useData(),
    { bind, w, h } = useSize(),
    { tab, go } = useDesk(),
    initial = useSearchParams().get("note"),
    [history, path] = useState<string[]>(
      initial ? [byId(notes, initial)?.id || notes[+initial]?.id || ""] : [],
    ),
    [q, set] = useState(""),
    [group, pick] = useState(""),
    [hot, hover] = useState(""),
    [steps, depth] = useState(0),
    [pan, move] = useState({ x: 0, y: 0, z: 1 }),
    [skip, hide] = useState<string[]>([]);
  const active = byId(notes, history.at(-1) || ""),
    { net, adj, suggestions } = useMemo(
      () => connections(notes, tab),
      [notes, tab],
    );
  const pairs = suggestions.filter((p) => !skip.includes(p.a.id + p.b.id)),
    alone = notes.filter((n) => !adj.get(n)?.length),
    subjects = [...new Set(notes.map((n) => n.collection))];
  const found = notes.filter(
    (n) =>
      matches(n.title + " " + n.body, q) && (!group || n.collection === group),
  );
  const nodes = notes.filter(
    (n) =>
      !active ||
      !steps ||
      n === active ||
      adj.get(active)!.includes(n) ||
      (steps === 1 && adj.get(active)!.some((a) => adj.get(a)?.includes(n))),
  );
  const visible = new Set(nodes);
  const edges = nodes.flatMap((n) =>
    net.out
      .get(n.id)!
      .filter((to) => visible.has(to))
      .map((to) => [n, to]),
  );
  function open(n: Note) {
    path([...history, n.id]);
    go(0);
  }
  function link(a: Note, b: Note) {
    change(
      (d) => put(d.notes, { ...a, links: [...new Set([...a.links, b.id])] }),
      "Linked " + a.title + " to " + b.title,
    );
  }
  useKey((e) => {
    if (e.key === "Escape") path([]);
  });
  function zoom(z: number, x = w / 2, y = h / 2) {
    z = clamp(z, 0.6, 3.2);
    move({
      x: x - ((x - pan.x) * z) / pan.z,
      y: y - ((y - pan.y) * z) / pan.z,
      z,
    });
  }
  const cols = Math.max(1, Math.ceil(Math.sqrt(nodes.length * 1.3))),
    rows = Math.ceil(nodes.length / cols),
    sx = Math.max(85, (w - (active ? 80 : 270)) / cols),
    sy = Math.max(64, (h - 120) / rows);
  const pos = new Map(
    nodes.map((n, i) => [
      n,
      {
        x: (active ? 40 : 260) + ((i % cols) + 0.45) * sx,
        y:
          50 + (Math.floor(i / cols) + 0.5) * sy + Math.sin(i * 43) * sy * 0.14,
      },
    ]),
  );
  const center = active && pos.get(active),
    z = pan.z * (active ? 1.25 : 1);
  function xy(n: Note) {
    const p = pos.get(n)!;
    return {
      x: pan.x + (p.x - (center?.x || 0)) * z + (active ? w * 0.27 : 0),
      y: pan.y + (p.y - (center?.y || 0)) * z + (active ? h * 0.47 : 0),
    };
  }
  const pts = new Map(nodes.map((n) => [n, xy(n)])),
    lit = new Set(
      found.filter(
        (n) => !hot || n.id === hot || adj.get(n)!.some((a) => a.id === hot),
      ),
    ),
    bright = (n: Note) => lit.has(n);
  return (
    <State
      empty={tab ? !pairs.length && !alone.length : !notes.length}
      action={() => (tab ? go(0) : write("", "Note"))}
    >
      <View>
        {tab ? (
          <>
            <section className="pr6 a-sc">
              <p className="a-m">
                {pairs.length
                  ? "Pairs that share a tag."
                  : "Nothing is missing right now."}
              </p>
              {pairs.map(({ a, b, tag }) => (
                <section className="cd6 a-sl" key={a.id + b.id}>
                  <button className="nn6" onClick={() => open(a)}>
                    <b>{a.title}</b>
                    {a.body.slice(0, 75)}
                  </button>
                  <div className="ce6">
                    <p className="a-l">Both tagged {tag}</p>
                    <div className="a-f">
                      <button className="a-c pr" onClick={() => link(a, b)}>
                        <Link2 />
                        Link them
                      </button>
                      <button
                        className="a-c"
                        onClick={() => hide([...skip, a.id + b.id])}
                      >
                        No
                      </button>
                    </div>
                  </div>
                  <button className="nn6" onClick={() => open(b)}>
                    <b>{b.title}</b>
                    {b.body.slice(0, 75)}
                  </button>
                  <Field
                    n={920}
                    fixed
                    generate={(i, a, b, c, w, h, t, o) => {
                      o.x = w * (0.2 + 0.6 * a);
                      o.y = h * 0.84 + (b - 0.5) * 4;
                      o.b = 0.48;
                    }}
                  />
                </section>
              ))}
            </section>
            <aside className="or6 a-sl">
              <h1 className="a-t">{alone.length} notes stand alone</h1>
              <div className="a-g a-sc">
                {alone.map((n) => (
                  <button
                    key={n.id}
                    className="a-r"
                    onClick={(e) =>
                      menu(
                        e,
                        notes
                          .filter((a) => a !== n)
                          .map((a) => [a.title, () => link(n, a)]),
                      )
                    }
                  >
                    <span>
                      <b>{n.title}</b>
                      <small>{n.body.slice(0, 60)}</small>
                    </span>
                  </button>
                ))}
              </div>
            </aside>
          </>
        ) : (
          <div className={active ? "spl" : ""}>
            <div
              className="mp0"
              ref={bind}
              onPointerDown={(e) => {
                if (e.target === e.currentTarget)
                  drag(
                    e,
                    (p) =>
                      move({
                        ...pan,
                        x: pan.x + p.clientX - e.clientX,
                        y: pan.y + p.clientY - e.clientY,
                      }),
                    () => {},
                  );
              }}
              onWheel={(e) =>
                zoom(
                  pan.z * Math.exp(-e.deltaY * 0.001),
                  e.clientX,
                  e.clientY - e.currentTarget.getBoundingClientRect().top,
                )
              }
            >
              <Field
                n={8200}
                origin
                part={20}
                k={8}
                fixed
                generate={(i, a, b, c, w, h, t, o) => {
                  if (!nodes.length) return;
                  if (i % 3 === 0 && edges.length) {
                    const [u, v] = edges[Math.floor(a * edges.length)],
                      p = pts.get(u)!,
                      q = pts.get(v)!;
                    o.x = p.x + (q.x - p.x) * b;
                    o.y = p.y + (q.y - p.y) * b + c * 2;
                    o.b = bright(u) && bright(v) ? 0.39 : 0.045;
                    return;
                  }
                  const n = nodes[Math.floor(c * nodes.length)],
                    p = pts.get(n)!,
                    r =
                      (10 + Math.min(adj.get(n)!.length, 12) * 3) *
                      Math.sqrt(a) *
                      z;
                  o.x = p.x + Math.sin(b * 6.283) * r;
                  o.y = p.y + Math.cos(b * 6.283) * r;
                  o.b = bright(n) ? 0.9 - a * 0.55 : 0.08;
                }}
              />
              {nodes.map((n) => {
                const p = pts.get(n)!;
                return (
                  <button
                    key={n.id}
                    className={"gl0 cut " + (active === n ? "hit" : "")}
                    style={{
                      left: p.x,
                      top: p.y + 4,
                      translate: "-50% 0",
                      maxWidth: sx * z - 6,
                      opacity: bright(n) ? 1 : 0.24,
                    }}
                    title={n.title}
                    onMouseEnter={() => hover(n.id)}
                    onMouseLeave={() => hover("")}
                    onClick={() => open(n)}
                  >
                    {n.title}
                  </button>
                );
              })}
            </div>
            <div className="lf6">
              <label className="a-w">
                <Search />
                <input
                  placeholder="Light up a word"
                  value={q}
                  onChange={(e) => set(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && found[0]) open(found[0]);
                  }}
                />
              </label>
              <div className="sj6 a-sc" style={{ maxHeight: "62vh" }}>
                {["", ...subjects].map((v) => (
                  <button
                    key={v}
                    aria-pressed={v === group}
                    onClick={() => pick(v === group ? "" : v)}
                  >
                    <Grain kind="dust" v={v === group ? 1 : 0.6} />
                    <span>{v || "Everything"}</span>
                  </button>
                ))}
                <Field n={1600} />
              </div>
            </div>
            <div className="zz6">
              {[Minus, Plus, Maximize].map((I, i) => (
                <button
                  className="a-c ic"
                  key={i}
                  title={["Zoom out", "Zoom in", "Fit"][i]}
                  onClick={() =>
                    i === 2
                      ? move({ x: 0, y: 0, z: 1 })
                      : zoom(pan.z + (i ? 0.2 : -0.2))
                  }
                >
                  <I />
                </button>
              ))}
            </div>
            <div className="st6" inert={!active}>
              <Switch
                items={["All", "Two steps", "One step"]}
                index={steps}
                onChange={depth}
              />
            </div>
            <div className="sm6" inert={!!active}>
              <button className="a-c" onClick={() => go(1)}>
                {pairs.length} links are missing
              </button>
            </div>
            <article className="rd6 a-sl">
              {active && (
                <>
                  <div className="cr6">
                    <button
                      className="a-c ic"
                      title="Back"
                      onClick={() => path(history.slice(0, -1))}
                    >
                      <ArrowLeft />
                    </button>
                    <span className="a-m">{active.collection}</span>
                    <button
                      className="a-c ic"
                      title="Close"
                      onClick={() => path([])}
                    >
                      <X />
                    </button>
                  </div>
                  <h1 className="a-h">{active.title}</h1>
                  <div className="a-tx tx6 a-sc">
                    <NoteBody note={active} follow={open} />
                  </div>
                  <h2>Beside it, and why</h2>
                  <div className="nb6">
                    {adj.get(active)!.map((n) => (
                      <button key={n.id} onClick={() => open(n)}>
                        {n.title}
                        <small>
                          {net.out.get(active.id)!.includes(n)
                            ? "Linked from this note"
                            : "Points here"}
                        </small>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </article>
          </div>
        )}
      </View>
    </State>
  );
}
