"use client";
import {
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  type CSSProperties,
} from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { CustomEase } from "gsap/CustomEase";
import { random, shape, type Box, type GrainPoint } from "./shapes";
if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, CustomEase);
  CustomEase.create("answer", "0.2,1,0.3,1");
}
export const Motion = createContext({
  still: false,
  amount: 70,
  calm: false,
  ember: "255,122,60",
});
export const clamp = (n: number, min = 0, max = 1) =>
  Math.max(min, Math.min(max, n));
export type Generator = (
  i: number,
  a: number,
  b: number,
  c: number,
  w: number,
  h: number,
  t: number,
  point: GrainPoint,
) => void;
type Frame = (time: number, dt: number) => void;
const frames = new Set<Frame>();
function tick(time: number, delta: number) {
  if (!document.hidden)
    for (const draw of frames) draw(time, Math.min(0.06, delta / 1000));
}
// Fields use the same deterministic seeds and drift. Grow once to the
// largest live field instead of reseeding every canvas on each page switch.
function seeds(size: number) {
  const values = (k: number) =>
    Float32Array.from({ length: size }, (_, i) => random(i, k));
  return {
    a: values(1),
    b: values(2),
    c: values(3),
    share: values(41),
    sx: values(71),
    sy: values(72),
    speed: values(73),
    dx: new Float32Array(size),
    dy: new Float32Array(size),
    time: -1,
    count: 0,
  };
}
let shared = seeds(0);
function drift(t: number, n: number) {
  if (shared.time !== t) {
    shared.time = t;
    shared.count = 0;
  }
  for (let i = shared.count; i < n; i++) {
    shared.dx[i] = Math.sin(t * 0.9 + i);
    shared.dy[i] = Math.cos(t * 0.8 + i * 1.7);
  }
  shared.count = Math.max(shared.count, n);
}
type Target = Box & { kind: string; weight: number; clip: DOMRect };
function field(
  canvas: HTMLCanvasElement,
  n: number,
  still: boolean,
  ember: string,
  dark: boolean,
  k: number,
  part: number,
  getGenerator: () => Generator | undefined,
  calm: boolean,
  fixed: boolean,
  sweep: boolean,
  origin: boolean,
  amplitude: number,
) {
  const root = canvas.parentElement!,
    ctx = canvas.getContext("2d")!;
  const colors = [0, 1, 2].flatMap((color) =>
    Array.from({ length: 10 }, (_, i) =>
      color === 1
        ? "rgba(" + ember + "," + (0.3 + i * 0.078) + ")"
        : color === 2
          ? "rgba(27,26,24," + (0.05 + i * 0.068) + ")"
          : "rgba(255,246,232," + (0.04 + i * 0.106) + ")",
    ),
  );
  if (shared.a.length < n) shared = seeds(Math.ceil(n / 4096) * 4096);
  const arr = () => new Float32Array(n),
    px = arr(),
    py = arr(),
    vx = arr(),
    vy = arr(),
    light = arr(),
    targets = fixed ? new Float32Array(n * 4) : null,
    owner = new Int32Array(n),
    head = new Int32Array(30),
    next = new Int32Array(n);
  let w = 0,
    h = 0,
    frame = 0,
    boxes: Target[] = [],
    signature = "",
    mx = -1e4,
    my = -1e4,
    visible = true,
    dirty = true;
  const scan = () => {
    const bounds = canvas.getBoundingClientRect();
    const elements = Array.from(
      root.querySelectorAll<HTMLElement>("[data-g]"),
    ).filter(
      (el) => el.offsetParent && getComputedStyle(el).visibility !== "hidden",
    );
    boxes = elements.map((el) => {
      const r = el.getBoundingClientRect(),
        d = el.dataset,
        clip = el.closest(".a-sc")?.getBoundingClientRect() || bounds;
      return {
        kind: d.g!,
        x: r.x - bounds.x,
        y: r.y - bounds.y,
        w: r.width,
        h: r.height,
        b: Number(d.b ?? 0.7),
        v: Number(d.v ?? 1),
        s: Number(d.s || 0),
        e: "e" in d,
        p: (d.p || "0,0").split(",").map(Number),
        k: (d.k || "").split(",").map(Number),
        weight: Number(d.n) || 1,
        clip: new DOMRect(
          clip.left - bounds.left,
          clip.top - bounds.top,
          clip.width,
          clip.height,
        ),
      };
    });
    const sig = boxes.map((box) => box.kind + box.weight).join();
    if (sig !== signature) {
      signature = sig;
      const total = boxes.reduce((v, l) => v + l.weight, 0);
      for (let i = 0; i < n; i++) {
        let r = shared.share[i] * total,
          j = 0;
        while (j < boxes.length - 1 && (r -= boxes[j].weight) > 0) j++;
        owner[i] = j;
      }
    }
  };
  const o: GrainPoint = { x: 0, y: 0, b: 0, e: 0 };
  const draw: Frame = (time, dt) => {
    if (!visible) return;
    const t = still ? 0 : calm ? time * 0.35 : time,
      gen = getGenerator();
    const W = dirty ? canvas.clientWidth : w,
      H = dirty ? canvas.clientHeight : h;
    if (!W || !H) return;
    const resized = W !== w || H !== h;
    if (resized) {
      w = W;
      h = H;
      const ratio = Math.min(2, devicePixelRatio);
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    if (!gen && (dirty || resized || frame % 5 === 0 || still)) scan();
    const aim = dirty || resized || !frame;
    dirty = false;
    ctx.clearRect(0, 0, w, h);
    head.fill(-1);
    if (!still) drift(t, n);
    const { a, b, c, sx, sy, speed, dx: driftX, dy: driftY } = shared;
    const band = sweep && !still ? ((t * 0.45) % 1.5) - 0.2 : null;
    const decay = Math.exp(-dt * 4.5),
      fade = still ? 1 : Math.min(1, dt * 9),
      repel = part > 0 && mx !== -1e4;
    for (let i = 0; i < n; i++) {
      const j = i * 4;
      if (targets && !aim) {
        o.x = targets[j];
        o.y = targets[j + 1];
        o.b = targets[j + 2];
        o.e = targets[j + 3];
      } else {
        o.e = 0;
        o.b = 0;
        o.x = w / 2;
        o.y = h / 2;
        if (gen) gen(i, a[i], b[i], c[i], w, h, t, o);
        else {
          const l = boxes[owner[i]];
          if (l) {
            o.e = Number(l.e);
            shape[l.kind](o, l, a[i], b[i], c[i], i, t);
            if (
              o.y < l.clip.top ||
              o.y > l.clip.bottom ||
              o.x < l.clip.left ||
              o.x > l.clip.right
            )
              o.b = 0;
          }
        }
        if (targets) {
          targets[j] = o.x;
          targets[j + 1] = o.y;
          targets[j + 2] = o.b;
          targets[j + 3] = o.e;
        }
      }
      if (band !== null) o.b += 0.55 * Math.exp(-(((o.x / w - band) * 5) ** 2));
      if (!frame) {
        // DOM placements gather from the center. Custom outlines can
        // start at the canvas origin or scatter around the resting shape.
        px[i] = (origin ? 0 : gen ? o.x : w / 2) + (sx[i] - 0.5) * w * 0.25;
        py[i] = (origin ? 0 : gen ? o.y : h / 2) + h * 0.3 * sy[i];
      }
      if (!still) {
        o.x += driftX[i] * amplitude;
        o.y += driftY[i] * amplitude;
      }
      if (!still && repel) {
        const dx = o.x - mx,
          dy = o.y - my,
          d = dx * dx + dy * dy;
        if (d < part * part) {
          const f =
            ((1 - d / (part * part)) * part * 0.34) / (Math.sqrt(d) + 1);
          o.x += dx * f;
          o.y += dy * f;
        }
      }
      const q = still ? 1 : 1 - Math.exp(-dt * k * (0.55 + 0.9 * speed[i]));
      px[i] += (o.x - px[i]) * q + vx[i] * dt;
      py[i] += (o.y - py[i]) * q + vy[i] * dt;
      vx[i] *= decay;
      vy[i] *= decay;
      light[i] += (o.b - light[i]) * fade;
      if (light[i] < 0.02) continue;
      const bucket =
        clamp(Math.round(light[i] * 9), 0, 9) + (o.e ? 10 : dark ? 20 : 0);
      next[i] = head[bucket];
      head[bucket] = i;
    }
    for (let j = 0; j < 30; j++)
      if (head[j] >= 0) {
        ctx.fillStyle = colors[j];
        for (let i = head[j]; i >= 0; i = next[i])
          ctx.fillRect(px[i], py[i], 1.25, 1.25);
      }
    frame++;
  };
  const move = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    mx = e.clientX - r.x;
    my = e.clientY - r.y;
  };
  const leave = () => {
    mx = my = -1e4;
  };
  const burst = () => {
    if (still) return;
    for (let i = 0; i < n; i++) {
      const dx = px[i] - w / 2,
        dy = py[i] - h / 2,
        f = (260 * (0.3 + shared.c[i])) / (Math.hypot(dx, dy) || 1);
      vx[i] += dx * f;
      vy[i] += dy * f;
    }
  };
  const refresh = () => {
    dirty = true;
    if (still) draw(0, 0.016);
  };
  const resize = new ResizeObserver(refresh),
    observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) refresh();
    });
  observer.observe(canvas);
  resize.observe(canvas);
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerleave", leave);
  root.addEventListener("burst", burst);
  root.addEventListener("scroll", refresh, true);
  if (!still) {
    frames.add(draw);
    if (frames.size === 1) gsap.ticker.add(tick);
  }
  return {
    refresh,
    dispose() {
      frames.delete(draw);
      if (!frames.size) gsap.ticker.remove(tick);
      resize.disconnect();
      observer.disconnect();
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
      root.removeEventListener("burst", burst);
      root.removeEventListener("scroll", refresh, true);
    },
  };
}
export function Field({
  n = 4200,
  generate,
  fixed = false,
  sweep = false,
  origin = false,
  amplitude = generate ? 0.6 : 0.35,
  k = 6,
  part = 24,
  dark = false,
  style,
}: {
  n?: number;
  generate?: Generator;
  /** Cache targets until a render or resize. Drift, pointer forces and settling remain live. */
  fixed?: boolean;
  /** Move the waiting highlight independently of the underlying outline. */
  sweep?: boolean;
  origin?: boolean;
  amplitude?: number;
  k?: number;
  part?: number;
  dark?: boolean;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLCanvasElement>(null),
    gen = useRef(generate),
    instance = useRef<ReturnType<typeof field> | null>(null),
    { still, amount, ember, calm } = useContext(Motion);
  useGSAP(
    () => {
      const f = field(
        ref.current!,
        Math.round((n * amount) / 70),
        still,
        ember,
        dark,
        k,
        part,
        () => gen.current,
        calm,
        fixed,
        sweep,
        origin,
        amplitude,
      );
      instance.current = f;
      return () => {
        f.dispose();
        instance.current = null;
      };
    },
    {
      scope: ref,
      dependencies: [
        n,
        amount,
        still,
        ember,
        dark,
        k,
        part,
        calm,
        fixed,
        sweep,
        origin,
        amplitude,
      ],
      revertOnUpdate: true,
    },
  );
  useLayoutEffect(() => {
    gen.current = generate;
    instance.current?.refresh();
  });
  return (
    <canvas
      className="cvx"
      ref={ref}
      aria-hidden
      style={{ zIndex: 1, ...style }}
    />
  );
}
export function Grain({
  kind = "fill",
  v = 1,
  n = 1,
  b = 0.7,
  e = false,
  p,
  s = 0,
  style,
  className,
}: {
  kind?: string;
  v?: number;
  n?: number;
  b?: number;
  e?: boolean;
  p?: number[];
  s?: number;
  style?: CSSProperties;
  className?: string;
}) {
  return (
    <i
      aria-hidden
      className={className}
      data-g={kind}
      data-v={v}
      data-n={n}
      data-b={b}
      data-e={e ? "" : undefined}
      data-p={p?.join()}
      data-s={s}
      style={style}
    />
  );
}
