export const random = (i: number, k: number) => {
  const x = Math.sin(i * 0.731 * 127.1 + (k * 13.7 + 1.3) * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const TAU = Math.PI * 2,
  mix = (a: number, b: number, t: number) => a + (b - a) * t;
export type GrainPoint = { x: number; y: number; b: number; e: number };
export type Box = {
  x: number;
  y: number;
  w: number;
  h: number;
  b: number;
  e: boolean;
  s: number;
  v: number;
  p: number[];
  k: number[];
};
type Shape = (
  o: GrainPoint,
  l: Box,
  a: number,
  b: number,
  c: number,
  i: number,
  t: number,
) => void;
export const shape: Record<string, Shape> = {
  fill: (o, l, a, b, c, i) => {
    const tr = i % 7 === 0;
    o.x = l.x + a * l.w * (tr ? 1 : l.v);
    o.y = l.y + l.h / 2 + (b - 0.5) * (tr ? 1.4 : l.h);
    o.b = tr ? 0.24 : l.b * (0.6 + 0.4 * c);
  },
  vess: (o, l, a, b, c, i, t) => {
    const top = l.y + l.h * (1 - l.v) + Math.sin(a * 7 + t * 1.3 + l.s) * 2;
    o.x = l.x + a * l.w;
    o.y = i % 6 === 0 ? top + c * 1.6 : mix(top, l.y + l.h, b);
    o.b = i % 6 === 0 ? 0.95 : l.b * (0.3 + 0.4 * c);
  },
  dust: (o, l, a, b, c) => {
    o.x = l.x + l.w / 2 + (a - 0.5) * l.w * l.v;
    o.y = l.y + l.h - b ** 2 * l.h;
    o.b = l.b * (0.5 + 0.5 * c);
  },
  blob: (o, l, a, b, c) => {
    const r =
      Math.min(l.w, l.h) *
      0.5 *
      Math.sqrt(l.v) *
      Math.sqrt(b) *
      (c > 0.9 ? 1.25 : 1);
    o.x = l.x + l.w / 2 + Math.cos(a * TAU) * r;
    o.y = l.y + l.h / 2 + Math.sin(a * TAU) * r;
    o.b = l.b * (1.1 - b * 0.7);
  },
  ring: (o, l, a, b, c, i) => {
    const r = Math.min(l.w, l.h) / 2,
      tr = i % 5 === 0,
      an = a * TAU * (tr ? 1 : l.v) - TAU / 4,
      q = r * (tr ? 0.95 : 0.88 + b * 0.12);
    o.x = l.x + l.w / 2 + Math.cos(an) * q;
    o.y = l.y + l.h / 2 + Math.sin(an) * q;
    o.b = tr ? 0.2 : l.b * (0.6 + 0.4 * c);
  },
  wave: (o, l, a, b, c, i, t) => {
    o.x = l.x + a * l.w;
    const e = Math.sin(a * Math.PI);
    o.y =
      l.y +
      l.h / 2 +
      (Math.sin(a * 9 + t * 1.5 + l.s) * 0.5 +
        Math.sin(a * 23 - t * 2.1) * 0.22) *
        l.h *
        0.5 *
        l.v *
        e +
      (b - 0.5) * l.h * 0.3 * l.v * e * c;
    o.b = l.b * (0.35 + 0.65 * e) * (1 - Math.abs(b - 0.5));
  },
  path: (o, l, a, b, c, i) => {
    const n = l.p.length - 1,
      u = a * n,
      k = Math.min(n - 1, u | 0),
      y = mix(l.p[k], l.p[k + 1], u - k),
      ln = i % 5 < 2;
    o.x = l.x + a * l.w;
    o.y = l.y + l.h - y * l.h * (ln ? 1 : b) + (ln ? (b - 0.5) * 1.6 : 0);
    o.b = ln ? 0.95 : l.b * 0.45 * c;
  },
  bars: (o, l, a, b, c) => {
    if (!l.p) {
      o.b = 0;
      return;
    }
    const n = l.p.length,
      k = Math.floor(a * n),
      u = a * n - k,
      v = l.p[k];
    o.x = l.x + ((k + 0.14 + u * 0.72) / n) * l.w;
    o.y = l.y + l.h - b * Math.max(0.03, v) * l.h;
    o.b = l.b * (b > 0.9 ? 1.4 : 0.4 + 0.45 * c);
    if (l.e && k === l.v) o.e = 1;
    else o.e = 0;
  },
  line: (o, l, a, b) => {
    o.x = l.x + a * l.w;
    o.y = l.y + l.h / 2 + (b - 0.5) * 2;
    o.b = l.b;
  },
  tick: (o, l, a, b, c) => {
    const u = a * 1.6,
      r = Math.min(l.w, l.h) * 0.36;
    o.x =
      l.x +
      l.w / 2 +
      (u < 0.5 ? -1 + u * 1.3 : -0.35 + (u - 0.5) * 1.25) * r +
      b * 1.8;
    o.y =
      l.y +
      l.h / 2 +
      (u < 0.5 ? u * 1.3 - 0.05 : 0.6 - (u - 0.5) * 1.45) * r +
      c * 1.8;
    o.b = l.v ? 1 : 0;
  },
  link: (o, l, a, b) => {
    const m = 1 - a,
      k = l.k;
    o.x =
      m * m * m * k[0] +
      3 * m * m * a * k[2] +
      3 * m * a * a * k[4] +
      a * a * a * k[6] +
      (b - 0.5) * l.w;
    o.y =
      m * m * m * k[1] +
      3 * m * m * a * k[3] +
      3 * m * a * a * k[5] +
      a * a * a * k[7] +
      (b - 0.5) * l.w;
    o.b = l.b;
  },
};
