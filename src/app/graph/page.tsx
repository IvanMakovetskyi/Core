"use client";
import { useState, useRef } from "react";
import Link from "next/link";
import { Minus, Plus, Maximize } from "@/components/icons";
import { Card, Page, Tabs, Select, Empty } from "@/components/ui";
import { useData } from "@/services/workspace";
import { matches, byId } from "@/services/model";
import { Links, outgoing } from "@/features/knowledge/links";
import { Preview } from "@/features/knowledge/editor";
const colors = [
  "#bb98ff",
  "#79b5dd",
  "#dda45c",
  "#e0788b",
  "#87d7bf",
  "#f4d4a3",
  "#bbdaff",
  "#d7a3de",
];
export default function Graph() {
  const { notes } = useData(),
    [mode, M] = useState("Global"),
    [scope, S] = useState(""),
    [q, Q] = useState(""),
    [relation, R] = useState("Links"),
    [id, I] = useState(""),
    [zoom, Z] = useState(1),
    [pan, P] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  const subjects = [...new Set(notes.map((n) => n.collection))],
    filtered = notes.filter((n) => !scope || n.collection === scope);
  const selected = byId(filtered, id) || filtered[0];
  const edges = filtered.flatMap((n) => {
    const links = outgoing(n, filtered);
    return filtered
      .filter((a) => a !== n)
      .flatMap((a) => {
        const link = links.includes(a) && relation !== "Shared tags",
          tag =
            relation !== "Links" &&
            n.id < a.id &&
            a.tags.some((t) => n.tags.includes(t));
        return link || tag ? [{ a: n.id, b: a.id, link }] : [];
      });
  });
  const connected = new Set(
    edges
      .filter((e) => e.a === selected?.id || e.b === selected?.id)
      .flatMap((e) => [e.a, e.b]),
  );
  const nodes = filtered.filter(
    (n) => mode === "Global" || n === selected || connected.has(n.id),
  );
  const coords = nodes.map((n, i) => {
    const ring = nodes.length <= 10 ? 0 : i % 3,
      r = nodes.length <= 10 ? 210 : 100 + ring * 84,
      a =
        (Math.floor(i / (nodes.length <= 10 ? 1 : 3)) * 2 * Math.PI) /
          Math.ceil(nodes.length / (nodes.length <= 10 ? 1 : 3)) +
        ring * 0.32;
    return { ...n, x: 400 + Math.cos(a) * r * 1.24, y: 315 + Math.sin(a) * r };
  });
  function reset() {
    Z(1);
    P({ x: 0, y: 0 });
  }
  function scale(v: number) {
    Z(Math.max(0.35, Math.min(4, v)));
  }
  return (
    <Page
      title="Knowledge Graph"
      meta={
        nodes.length +
        " notes · " +
        edges.filter((e) => byId(nodes, e.a) && byId(nodes, e.b)).length +
        " relationships"
      }
    >
      <div className="between">
        <Tabs
          items={["Global", "Local"]}
          value={mode}
          onChange={(v) => {
            M(v);
            reset();
          }}
        />
        <div className="row">
          <Select
            label="Subject"
            placeholder="All subjects"
            value={scope}
            items={subjects}
            onChange={S}
          />
          <Select
            label="Relationship"
            value={relation}
            items={["Links", "Shared tags", "Both"]}
            onChange={R}
          />
          <input
            aria-label="Node search"
            placeholder="Find a node"
            value={q}
            onChange={(e) => {
              const v = e.target.value;
              Q(v);
              const node = filtered.find((n) => matches(n.title, v));
              if (node) I(node.id);
            }}
          />
        </div>
      </div>
      <div className="graph-layout">
        <Card className="graph">
          <div className="row">
            <button title="Zoom in" onClick={() => scale(zoom * 1.2)}>
              <Plus />
            </button>
            <button title="Zoom out" onClick={() => scale(zoom / 1.2)}>
              <Minus />
            </button>
            <button title="Fit graph" onClick={reset}>
              <Maximize />
            </button>
            <small>Drag to pan · {Math.round(zoom * 100)}%</small>
          </div>
          <svg
            viewBox="0 0 800 630"
            className="w-full touch-none select-none"
            onWheel={(e) => scale(zoom * (e.deltaY > 0 ? 0.92 : 1.08))}
            onPointerDown={(e) => {
              if (e.target === e.currentTarget) {
                e.currentTarget.setPointerCapture(e.pointerId);
                const s = 800 / e.currentTarget.clientWidth;
                drag.current = {
                  x: e.clientX * s - pan.x,
                  y: e.clientY * s - pan.y,
                };
              }
            }}
            onPointerMove={(e) => {
              if (drag.current) {
                const s = 800 / e.currentTarget.clientWidth;
                P({
                  x: e.clientX * s - drag.current.x,
                  y: e.clientY * s - drag.current.y,
                });
              }
            }}
            onLostPointerCapture={() => (drag.current = null)}
          >
            <g
              transform={
                "translate(" +
                (400 + pan.x) +
                " " +
                (315 + pan.y) +
                ") scale(" +
                zoom +
                ") translate(-400 -315)"
              }
            >
              {edges.map((e) => {
                const a = byId(coords, e.a),
                  b = byId(coords, e.b);
                return (
                  a &&
                  b && (
                    <line
                      key={e.a + "-" + e.b}
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke={
                        a.id === selected.id || b.id === selected.id
                          ? "#cfb3ff"
                          : "#665282"
                      }
                      strokeDasharray={e.link ? "" : "4 6"}
                    />
                  )
                );
              })}
              {coords.map((n) => {
                const c = colors[subjects.indexOf(n.collection) % 8],
                  active = n.id === selected.id;
                return (
                  <g
                    key={n.id}
                    role="button"
                    aria-label={n.title}
                    tabIndex={0}
                    opacity={!q || matches(n.title, q) ? 1 : 0.27}
                    className="cursor-pointer"
                    transform={"translate(" + n.x + " " + n.y + ")"}
                    onClick={() => I(n.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") I(n.id);
                    }}
                  >
                    <title>{n.title}</title>
                    <circle fill={c} r={active ? 23 : 14} opacity=".18" />
                    <circle fill={c} r={active ? 12 : 6} />
                    <text
                      y={active ? 37 : 26}
                      fill="#edf2f7"
                      fontSize="12"
                      textAnchor="middle"
                    >
                      {n.title.slice(0, 17)}
                      {n.title.length > 17 ? "…" : ""}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
          <div className="row">
            {subjects.map((c, i) => (
              <small key={c} style={{ color: colors[i % 8] }}>
                ● {c}
              </small>
            ))}
          </div>
        </Card>
        {selected ? (
          <Card className="stack" title={selected.title}>
            <small>{selected.collection}</small>
            <Preview note={selected} />
            <Link href={"/knowledge?id=" + selected.id} className="btn primary">
              Open note
            </Link>
            <Links key={selected.id} note={selected} go={(n) => I(n.id)} />
          </Card>
        ) : (
          <Empty>Create a note first</Empty>
        )}
      </div>
    </Page>
  );
}
