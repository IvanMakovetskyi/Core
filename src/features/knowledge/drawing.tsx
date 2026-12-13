import { useState, type PointerEvent } from "react";
import { Modal, Tabs, Delete } from "@/components/ui";
import { type Note, put } from "@/services/model";
import { change } from "@/services/workspace";
const colors = [
  "#b99bff",
  "#f4d4a3",
  "#79b5dd",
  "#e0788b",
  "#87d7bf",
  "#edf2f7",
];
export function Illustration({ note }: { note: Note }) {
  const [edit, E] = useState(false);
  return (
    <>
      <div className="between">
        <h3>Illustration · {note.drawing.length} strokes</h3>
        <button onClick={() => E(true)}>Edit drawing</button>
      </div>
      {!!note.drawing.length && (
        <svg viewBox="0 0 480 230" className="drawing">
          {note.drawing.map((s, i) => (
            <path key={i} d={s.path} stroke={s.color} />
          ))}
        </svg>
      )}
      {edit && <Drawing note={note} close={() => E(false)} />}
    </>
  );
}
function Drawing({ note, close }: { note: Note; close: () => void }) {
  const [strokes, S] = useState(note.drawing),
    [path, P] = useState(""),
    [index, I] = useState(-1),
    [color, C] = useState(colors[0]),
    [mode, M] = useState(strokes.length ? "Select" : "Draw");
  function xy(e: PointerEvent<SVGSVGElement>) {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      e.currentTarget.getScreenCTM()?.inverse(),
    );
    return Math.round(p.x) + " " + Math.round(p.y);
  }
  function select(i: number) {
    I(i);
    C(strokes[i].color);
  }
  return (
    <Modal title="Drawing studio" close={close}>
      <Tabs
        items={["Select", "Draw"]}
        value={mode}
        onChange={(v) => {
          M(v);
          I(-1);
        }}
      />
      <svg
        className="drawing touch-none"
        viewBox="0 0 480 230"
        onPointerDown={(e) => {
          if (mode === "Draw") {
            e.currentTarget.setPointerCapture(e.pointerId);
            P("M" + xy(e));
          }
        }}
        onPointerMove={(e) => {
          if (path) P(path + " L" + xy(e));
        }}
        onPointerCancel={() => P("")}
        onPointerUp={() => {
          if (path.includes("L")) S([...strokes, { path, color }]);
          P("");
        }}
      >
        {strokes.map((s, i) => (
          <g
            key={i}
            onClick={() => {
              if (mode === "Select") select(i);
            }}
          >
            <path
              d={s.path}
              stroke={s.color}
              style={{ strokeWidth: i === index ? 5 : 2.5 }}
            />
            <path
              d={s.path}
              stroke="transparent"
              style={{
                strokeWidth: 12,
                cursor: mode === "Select" ? "pointer" : "crosshair",
              }}
            />
          </g>
        ))}
        <path d={path} stroke={color} />
      </svg>
      {mode === "Select" && (
        <select
          aria-label="Stroke"
          value={index}
          onChange={(e) => select(+e.target.value)}
        >
          <option disabled value="-1">
            Select a stroke to recolor
          </option>
          {strokes.map((s, i) => (
            <option key={i} value={i}>
              Stroke {i + 1}
            </option>
          ))}
        </select>
      )}
      <div className="row">
        {colors.map((c) => (
          <button
            key={c}
            aria-label={"Color " + c}
            style={{
              background: c,
              width: 32,
              height: 32,
              outline: c === color ? "2px solid white" : "",
            }}
            onClick={() => {
              C(c);
              if (index >= 0)
                S(
                  strokes.map((s, i) => (i === index ? { ...s, color: c } : s)),
                );
            }}
          />
        ))}
        {index >= 0 && (
          <Delete
            label="Delete stroke"
            onDelete={() => {
              S(strokes.filter((_, i) => i !== index));
              I(-1);
            }}
          />
        )}
      </div>
      <div className="between">
        <button
          disabled={!strokes.length}
          onClick={() => {
            S(strokes.slice(0, -1));
            I(-1);
          }}
        >
          Undo last stroke
        </button>
        <button
          className="primary"
          onClick={() => {
            change(
              (d) => put(d.notes, { ...note, drawing: strokes }),
              "Drawing saved",
            );
            close();
          }}
        >
          Save drawing
        </button>
      </div>
    </Modal>
  );
}
