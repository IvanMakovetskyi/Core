/* 6 to 10. Five movements between Plates and Weight. Every surface is a slab, and its mass follows from its size.
   The springs are worked out once and handed to the browser as curves (Web Animations), so a slab keeps gliding even when the page is busy.
   Only transform and opacity change. The grain is printed on its slab for the ride and comes back to life after it. */
(function () {
  const { $, $$, clamp, mix } = O, TAU = Math.PI * 2;
  /* ---------- a spring as a curve. z: 1 stops dead, below 1 it gives a little ---------- */
  const mem = new Map();
  const spring = (m, k, z) => {
    const id = [m.toFixed(1), k | 0, z.toFixed(2)].join(); if (mem.has(id)) return mem.get(id);
    const w = Math.sqrt(k / m), wd = w * Math.sqrt(Math.max(1e-6, 1 - z * z)), x = (t) => (z >= 0.999 ? (1 + w * t) * Math.exp(-w * t) : Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t)));
    let T = 0.12; while (T < 1.4 && Math.max(Math.abs(x(T)), Math.abs(x(T + 0.03)), Math.abs(x(T + 0.06)), Math.abs(x(T + 0.1))) > 0.006) T += 0.02;
    const n = Math.max(16, Math.round(T * 70)), s = { x, d: T * 1000, e: `linear(${[...Array(n + 1)].map((_, i) => (i === n ? 1 : (1 - x((i / n) * T)).toFixed(4))).join()})` }; mem.set(id, s); return s;
  };
  const size = (r) => clamp(Math.sqrt(r.width * r.height) / 760, 0.1, 1), heavy = (r, give = 1) => { const a = size(r); return spring(0.5 + a * 1.4, 430 - a * 90, 1 - (1 - a) * 0.3 * give); };
  /* how a slab arrives: it brakes and stands. It never passes its place, and all slabs of a page stand in the same instant.
     Weight shows in when a slab sets off and how far it comes, not in a swing at the end */
  const land = `linear(${[...Array(41)].map((_, i) => { const f = (u) => 1 - (1 + 8.5 * u) * Math.exp(-8.5 * u); return (f(i / 40) / f(1)).toFixed(5); }).join()})`;
  /* a spring for the few things that are not a plain transform */
  const run = (s, set, end) => { const t0 = performance.now(); let on = 1; const f = () => { if (!on) return; const t = performance.now() - t0; if (t >= s.d) { set(1); on = 0; end && end(); } else { set(1 - s.x(t / 1000)); requestAnimationFrame(f); } }; set(0); requestAnimationFrame(f); return () => (on = 0); };
  const T = ({ x = 0, y = 0, s = 1, sy = s, rx = 0 }) => `${rx ? "perspective(1200px) " : ""}translate(${x.toFixed(1)}px,${y.toFixed(1)}px)${rx ? ` rotateX(${rx}deg)` : ""}${s !== 1 || sy !== 1 ? ` scale(${s},${sy})` : ""}`;

  /* ---------- prints: the grain above a slab is cut out and travels with it ---------- */
  /* A list that scrolls becomes a layer of its own at the moment its slab stands still, and the browser then draws all its words once more, a hair different.
     So it rests until somebody scrolls: then the words move anyway. Its place for the bar and the mark of how long it is stay the same */
  const touch = matchMedia("(any-pointer: coarse)").matches, asleep = new Set(); addEventListener("resize", () => [...asleep].forEach((e) => e.wake9 && e.wake9()));
  /* the browser gives a whole turn of the wheel to what could scroll when it began. So the turn that wakes a list is carried out here, to its end */
  const roll = (e, x0) => {
    let to = e.scrollTop, id = 0;
    const go = (x) => { if (x.ctrlKey) return; x.preventDefault(); const d = x.deltaY * (x.deltaMode ? 32 : 1); to = clamp(to + d, 0, e.scrollHeight - e.clientHeight); e.scrollTo({ top: to, behavior: O.reduced || Math.abs(d) < 40 ? "auto" : "smooth" }); clearTimeout(id); id = setTimeout(() => e.removeEventListener("wheel", go), 350); };
    e.addEventListener("wheel", go, { passive: false }); go(x0);
  };
  const rest = (e) => {
    if (touch || e.wake9 || e.scrollHeight <= e.clientHeight + 1) return; const cs = getComputedStyle(e); if (!/auto|scroll/.test(cs.overflowY)) return;
    const h = e.clientHeight, t = Math.max(24, (h * h) / e.scrollHeight), y = (e.scrollTop / (e.scrollHeight - h)) * (h - t), has = cs.backgroundImage !== "none";
    const own = { overflow: "hidden", scrollbarGutter: "stable", backgroundImage: `linear-gradient(#4a4a4e,#4a4a4e)${has ? "," + cs.backgroundImage : ""}`, backgroundSize: `5px ${t}px${has ? "," + cs.backgroundSize : ""}`, backgroundPosition: `right 3px top ${y}px${has ? "," + cs.backgroundPosition : ""}`, backgroundRepeat: `no-repeat${has ? "," + cs.backgroundRepeat : ""}` };
    Object.assign(e.style, own); const ev = ["wheel", "keydown", "pointerdown", "pointermove", "scroll"];
    const on = (x) => {
      if (x && x.type === "pointermove" && x.clientX < e.getBoundingClientRect().right - 18) return;
      ev.forEach((n) => e.removeEventListener(n, on)); asleep.delete(e); e.wake9 = null; Object.keys(own).forEach((q) => (e.style[q] = ""));
      if (x && x.type === "wheel") roll(e, x);
    };
    ev.forEach((n) => e.addEventListener(n, on, { passive: n !== "wheel" })); e.wake9 = on; asleep.forEach((x) => x.isConnected || asleep.delete(x)); asleep.add(e);
  };
  const prints = (el, parts) => {
    const wide = $$("canvas", el).filter((c) => c.width > 4 && !parts.some((p) => p.e.contains(c))); if (!wide.length) return parts.map(() => null);
    const b = el.getBoundingClientRect(), lay = document.createElement("div"); lay.className = "prt9"; el.append(lay);
    const W = wide.map((c) => ({ c, r: c.getBoundingClientRect(), x: c.getContext("2d") })).filter((w) => w.r.width && w.x), D = Math.min(2, devicePixelRatio || 1);
    if (!W.length) { lay.remove(); return parts.map(() => null); }
    /* cut along whole pixels of the sheet, so a print is the same picture and not a resampled one */
    const w0 = W[0], q0 = w0.c.width / w0.r.width, cut = (r) => { const x = Math.floor((r.left - w0.r.left) * q0), y = Math.floor((r.top - w0.r.top) * q0); return { x, y, w: Math.ceil((r.right - w0.r.left) * q0) - x, h: Math.ceil((r.bottom - w0.r.top) * q0) - y }; };
    /* a copy of every sheet, from which the prints are taken away one after the other. So a grain is printed once, also where surfaces lie over each other */
    const left = W.map((w) => { const c = document.createElement("canvas"); c.width = w.c.width; c.height = w.c.height; const x = c.getContext("2d"); x.drawImage(w.c, 0, 0); c.x9 = x; return c; });
    const out = parts.map((p) => {
      const c = document.createElement("canvas"), x = c.getContext("2d"), k = cut(p.r); c.width = Math.max(1, k.w); c.height = Math.max(1, k.h);
      c.style.cssText = `left:${w0.r.left - b.left + k.x / q0}px;top:${w0.r.top - b.top + k.y / q0}px;width:${k.w / q0}px;height:${k.h / q0}px`;
      W.forEach((w, n) => { const q = w.c.width / w.r.width, a = n ? [(w0.r.left + k.x / q0 - w.r.left) * q, (w0.r.top + k.y / q0 - w.r.top) * q, (k.w / q0) * q, (k.h / q0) * q] : [k.x, k.y, k.w, k.h]; x.drawImage(left[n], ...a, 0, 0, c.width, c.height); left[n].x9.clearRect(...a); });
      lay.append(c); return c;
    });
    /* what lies on no slab, such as threads between them, gets a copy of its own. The sheet itself is only hidden and never changed,
       so the picture after the ride is the very picture from before it. (A sheet that was cut and faded in kept showing its old picture, and all grain stood there twice) */
    out.rest = W.map((w, n) => {
      const c = left[n];
      c.style.cssText = `left:${w.r.left - b.left}px;top:${w.r.top - b.top}px;width:${w.r.width}px;height:${w.r.height}px`; lay.prepend(c); w.was = [w.c.width, w.c.height]; w.v = w.c.style.visibility; w.c.style.visibility = "hidden"; return c;
    });
    out.back = () => W.forEach((w) => { w.c.style.visibility = w.v; if (w.c.width !== w.was[0] || w.c.height !== w.was[1]) LOOK.snap(el, [w.c]); });
    out.lay = lay; return out;
  };

  /* ---------- the stage every movement plays on ---------- */
  let was = new Map();
  const stage = ({ neu, old, from, done, only }, play) => {
    /* entrances written into the page itself would start again under the ride. They are finished before it */
    neu.getAnimations({ subtree: true }).forEach((a) => { if (a.constructor.name === "Animation") return; const t = a.effect && a.effect.getComputedTiming(); if (t && isFinite(t.endTime)) try { a.finish(); } catch { /* nothing to finish */ } });
    LOOK.snap(neu);
    const all = [], junk = [], N = only || MB.parts(neu, 16), Q = old ? MB.parts(old, 16) : [], rf = neu.getBoundingClientRect(), pn = prints(neu, N), po = old ? prints(old, Q) : [];
    /* a slab is its own layer from the first frame until its page is left. Giving the layer up at the landing made letters and edges jump by a part of a pixel */
    /* and it lies on whole pixels. A slab between two pixels is drawn sharp while it stands and soft while it moves */
    N.forEach((p) => {
      const o = p.e.px9 || [0, 0], d = [Math.round(p.r.left) - p.r.left, Math.round(p.r.top) - p.r.top];
      if ((Math.abs(d[0]) > 0.02 || Math.abs(d[1]) > 0.02) && (p.e.px9 || getComputedStyle(p.e).translate === "none")) { p.e.px9 = [o[0] + d[0], o[1] + d[1]]; p.e.style.translate = p.e.px9.map((v) => v.toFixed(3) + "px").join(" "); }
      p.e.style.willChange = "transform";
    });
    N.flatMap((p) => [p.e, ...p.e.querySelectorAll(".a-sc")]).forEach(rest);
    LOOK.held = 1; [pn.lay, po.lay].forEach((l) => l && junk.push(l));
    const oz = [neu.style.zIndex, old && old.style.zIndex]; neu.style.zIndex = 3; if (old) old.style.zIndex = 2;
    const cur = $(".bar nav [aria-current]").getBoundingClientRect(), f = from ? from.r : { x: cur.left, y: cur.top, w: cur.width, h: cur.height };
    const A = (e, kf, o) => { if (!e) return; const a = e.animate(kf, { fill: "both", ...o }); all.push(a); return a; };
    /* one slab: where it starts, how it lands, its print with it. Its own transform and opacity are kept */
    const side = (L, pr, i) => { const p = L[i], cs = (p.cs ||= (() => { const c = getComputedStyle(p.e); return { t: c.transform === "none" ? "" : " " + c.transform, o: +c.opacity }; })()); return [[p.e, cs.t, cs.o], [pr[i], "", 1]]; };
    const S = { ride: 330, N, Q, rf, f, cx: f.x + f.w / 2, cy: f.y + f.h / 2, A, junk, neu, old,
      come: (i, at, o = {}) => due.push([i, at, { d: 0, o: 95, ...o }]),
      show: (i, d, o = 170) => side(N, pn, i).forEach(([e, , op]) => A(e, { opacity: [0, op] }, { duration: o, delay: d, easing: "ease-out" })),
      leave: (i, to, { d = 0, o = 90, og } = {}) => side(Q, po, i).forEach(([e, t, op]) => { if (!e) return; if (og) { const k = e.style.transformOrigin; e.style.transformOrigin = og; undo.push(() => (e.style.transformOrigin = k)); } const w = was.get(e); A(e, { transform: [w ? w[0] : T({}) + t, T(to) + t] }, { duration: o + 40, delay: d, easing: "cubic-bezier(.45,0,.9,.55)" }); A(e, { opacity: [w ? w[1] : op, 0] }, { duration: o, delay: d, easing: "linear" }); }),
    }, undo = [], due = [];
    const arrive = () => { const T1 = Math.max(0, ...due.map((x) => x[2].d)) + S.ride; S.lands = T1; due.forEach(([i, at, { d, o, og }]) => side(N, pn, i).forEach(([e, t, op]) => { if (!e) return; if (og) { const k = e.style.transformOrigin; e.style.transformOrigin = og; undo.push(() => (e.style.transformOrigin = k)); } A(e, { transform: [T(at) + t, T({}) + t] }, { duration: T1 - d, easing: land, delay: d }); A(e, { opacity: [0, op] }, { duration: o, delay: d, easing: "ease-out" }); })); };
    /* what stands on no slab, such as threads between them, only fades */
    only || (pn.rest || []).forEach((c) => A(c, { opacity: [0, 0, 1] }, { duration: 300 })); (po.rest || []).forEach((c) => A(c, { opacity: [1, 0] }, { duration: 110 }));
    play(S); arrive(); was = new Map();
    let over = 0; const end = (stop) => {
      if (over) return; over = 1;
      if (stop) N.forEach((p) => { const c = getComputedStyle(p.e); was.set(p.e, [c.transform === "none" ? "translate(0px,0px)" : c.transform, +c.opacity]); });
      /* the grain goes back as it was, then the print is taken away, all in one frame */
      LOOK.held = 0; if (old) old.style.visibility = "hidden"; pn.back && pn.back(); po.back && po.back(); all.forEach((a) => a.cancel()); undo.forEach((u) => u()); junk.forEach((e) => e.remove()); neu.style.zIndex = oz[0]; if (old) { old.style.zIndex = oz[1]; stop ? (old.style.visibility = "") : setTimeout(() => (old.style.visibility = ""), 0); }
      LOOK.wake(600); if (!stop) done();
    };
    const last = Math.max(1, ...all.map((a) => { const t = a.effect.getComputedTiming(); return t.endTime; }));
    const id = setTimeout(() => end(0), last + 8);
    return () => { clearTimeout(id); end(1); };
  };
  const plate = (S, r, cls = "") => { const g = document.createElement("div"); g.className = "slb9 " + cls; const h = APP.host.getBoundingClientRect(); g.style.cssText = `left:${r.left - h.left}px;top:${r.top - h.top}px;width:${r.width}px;height:${r.height}px`; APP.host.insertBefore(g, S.old || S.neu); S.junk.push(g); return g; };
  const order = (L, x, y) => L.map((p, i) => [MB.far(p.r, x, y), i]).sort((a, b) => a[0] - b[0]).map((a) => a[1]);
  const slab = (p) => p.e.matches(".a-sl,.a-sk,.pane");

  /* ---------- 6 Grow: the pressed thing becomes the table, the slabs come up from it ---------- */
  const grow = (S, { kind, dir }) => {
    const { N, Q, rf, f, cx, cy, A } = S;
    if (kind === "page") {
      const g = plate(S, rf, "big"), ln = 90 + Math.min(1400, Math.max(0, ...N.map((p) => MB.far(p.r, cx, cy)))) * 0.06 + S.ride; g.style.zIndex = 2;
      A(g, { transform: [`translate(${f.x - rf.left}px,${f.y - rf.top}px) scale(${f.w / rf.width},${f.h / rf.height})`, "none"] }, { duration: ln * 0.8, easing: land }); A(g, { opacity: [0.95, 0.95, 0] }, { duration: ln * 0.72, easing: "ease-in" });
      if (S.old) { A(S.old, { transform: ["none", "scale(.955)"], opacity: [1, 0] }, { duration: 110, easing: "ease-in" }); }
      N.forEach((p, i) => { const mx = p.r.left + p.r.width / 2, my = p.r.top + p.r.height / 2, n = Math.hypot(mx - cx, my - cy) || 1, a = size(p.r); S.come(i, { x: ((cx - mx) / n) * (64 - a * 28), y: ((cy - my) / n) * (64 - a * 28), s: 0.87 + a * 0.07 }, { d: 90 + Math.min(MB.far(p.r, cx, cy), 1400) * 0.06 }); });
    } else { Q.forEach((_, i) => S.leave(i, kind === "tab" ? { x: -dir * 30, s: 0.985 } : { s: 0.97 }, { o: 85 })); N.forEach((p, i) => S.come(i, kind === "tab" ? { x: dir * 64, s: 0.965 } : kind === "view" ? { s: 0.93 } : { y: 60, s: 0.92 }, { d: (S.old ? 60 : 80) + i * (kind === "first" ? 26 : 8) })); }
  };
  /* ---------- 7 Lay: slabs are put down one by one, the nearest first. A large one lands dead, a small one gives ---------- */
  const lay = (S, { kind, dir }) => {
    const h = kind === "page" ? 1 : kind === "first" ? 1.7 : kind === "tab" ? 0.62 : 0.42, st = kind === "first" ? 60 : kind === "page" ? 30 : 18;
    order(S.Q, S.cx, S.cy).forEach((i, k) => S.leave(i, { y: 16 * h, s: 0.955 }, { d: k * 4, o: 90 }));
    order(S.N, S.cx, S.cy).forEach((i, k) => S.come(i, { x: kind === "tab" ? dir * 26 : 0, y: -52 * h, s: 1 + 0.05 * h }, { d: (S.old ? 48 : 60) + k * st }));
  };
  /* ---------- 8 Recut: slabs never vanish. The ones on the table are cut to their new size, then the new words come up in them ---------- */
  const recut = (S, { kind }) => {
    const { N, Q, A } = S, free = Q.map((p, i) => i).filter((i) => slab(Q[i])), mid = (r) => [r.left + r.width / 2, r.top + r.height / 2];
    Q.forEach((_, i) => S.leave(i, {}, { o: 90 }));
    N.map((p, i) => [size(p.r), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => {
      const p = N[i]; if (!slab(p)) return S.show(i, 80, 170);
      const [mx, my] = mid(p.r); let b = -1, bd = 1e9; free.forEach((j) => { const [x, y] = mid(Q[j].r), d = Math.hypot(x - mx, y - my) + Math.abs(Math.sqrt(Q[j].r.width * Q[j].r.height) - Math.sqrt(p.r.width * p.r.height)) * 0.6; if (d < bd) { bd = d; b = j; } });
      const g = plate(S, p.r), s = heavy(p.r, 0.4), o = b >= 0 ? Q[b].r : null; if (b >= 0) free.splice(free.indexOf(b), 1);
      g.style.transformOrigin = "0 0";
      if (o) A(g, { transform: [`translate(${o.left - p.r.left}px,${o.top - p.r.top}px) scale(${o.width / p.r.width},${o.height / p.r.height})`, "none"] }, { duration: s.d, easing: s.e });
      else { g.style.transformOrigin = "50% 50%"; A(g, { transform: ["scale(.86)", "none"] }, { duration: s.d, easing: s.e, delay: 40 }); A(g, { opacity: [0, 1] }, { duration: 140, delay: 40 }); }
      const far = o ? Math.min(1, bd / 700) : 0.3; S.show(i, (kind === "first" ? 160 : 45) + far * 70, 170);
    });
    free.forEach((j) => { const g = plate(S, Q[j].r); A(g, { opacity: [1, 0], transform: ["none", "scale(.93)"] }, { duration: 120, easing: "ease-in" }); });
  };
  /* ---------- 9 Track: slabs run in grooves. All start together, heavy ones glide in and light ones touch the end and spring back ---------- */
  const track = (S, { kind, dir }) => {
    const v = kind === "view", w = kind === "page" ? 150 : kind === "tab" ? 96 : 40, L = order(S.N, dir > 0 ? 0 : innerWidth, S.cy);
    S.Q.forEach((_, i) => S.leave(i, v ? { y: -dir * 24 } : { x: -dir * w * 0.5 }, { o: 90 }));
    L.forEach((i, k) => { const a = size(S.N[i].r); S.come(i, v ? { y: dir * w } : kind === "first" ? { x: 120 } : { x: dir * w * (1.35 - a * 0.6) }, { d: (S.old ? 80 : 60) + k * (kind === "first" ? 40 : 13) }); });
  };
  /* ---------- 10 Hinge: every slab is held at its upper edge and closed like a lid ---------- */
  const hinge = (S, { kind }) => {
    const q = kind === "page" || kind === "first" ? 1 : kind === "tab" ? 0.62 : 0.45, by = S.N.map((p, i) => [p.r.top * 1.1 + Math.abs(p.r.left - S.cx) * 0.25, i]).sort((a, b) => a[0] - b[0]);
    S.Q.forEach((_, i) => S.leave(i, { y: 8, rx: 9 * q }, { o: 90, og: "50% 100%" }));
    by.forEach(([, i], k) => { const a = size(S.N[i].r); S.come(i, { y: -12 * q, rx: -(26 - a * 14) * q }, { d: (S.old ? 80 : 60) + k * (kind === "first" ? 48 : 20) * (0.6 + q * 0.4), og: "50% 0" }); });
  };

  /* ---------- the small things: menus, sheets, dialogs, the island ---------- */
  const make = (n, play, small) => ({
    n, lib: "Springs on Web Animations",
    boot(h) { MB.watch(h); $$(".bar .ar, .bar .aa > *", h).forEach((e, i) => { const s = spring(0.9, 340, 0.8); e.animate({ transform: ["translateY(-54px)", "none"] }, { duration: s.d, easing: s.e, delay: i * 26, fill: "backwards" }); e.animate({ opacity: [0, 1] }, { duration: 160, delay: i * 26, fill: "backwards" }); }); },
    go: (o) => stage(o, (S) => play(S, o)),
    part(el, { dir, root, done }) {
      const l = [...el.children].filter((e) => e.tagName !== "CANVAS" && e.offsetWidth), t = (l.length > 1 ? l : [el]).slice(0, 16).map((e) => ({ e, r: e.getBoundingClientRect() })), at = small.part(dir);
      return stage({ neu: root, old: null, from: null, only: t, done }, (S) => { S.ride = 280; t.forEach((_, i) => S.come(i, at, { d: i * 9, o: 120 })); });
    },
    tabs(l) { l.forEach((e, i) => { e.animate({ transform: [T(small.tab), "none"] }, { duration: 320 - i * 12, easing: land, delay: i * 12, fill: "backwards" }); e.animate({ opacity: [0, 1] }, { duration: 120, delay: i * 12, fill: "backwards" }); }); },
    open(el, kind, p) {
      const b = MB.body(el, kind), r = b.getBoundingClientRect(), s = { d: 240 + size(r) * 140, e: land };
      if (kind === "dialog") el.animate({ opacity: [0, 1] }, { duration: 140 });
      if (kind === "sheet") { LOOK.held = 1; const a = b.animate({ transform: [`translateX(${r.width + 40}px)`, "none"] }, { duration: s.d, easing: s.e }); a.onfinish = a.oncancel = () => (LOOK.held = 0); return; }
      const m = small.menu; b.style.transformOrigin = m.og || MB.origin(b, p); b.animate({ transform: [T(kind === "bulk" ? { y: 70 } : m), "none"] }, { duration: s.d, easing: s.e }); b.animate({ opacity: [0, 1] }, { duration: 110 });
    },
    out(el, kind, end) { const b = MB.body(el, kind), w = b.offsetWidth; const a = b.animate(kind === "sheet" ? { transform: ["none", `translateX(${w + 40}px)`] } : { transform: ["none", T({ ...small.menu, rx: 0, s: 0.97 })], opacity: [1, 0] }, { duration: kind === "sheet" ? 210 : 120, easing: "cubic-bezier(.5,0,.9,.6)", fill: "forwards" }); if (kind === "dialog") el.animate({ opacity: [1, 0] }, { duration: 120, fill: "forwards" }); a.onfinish = end; },
    land(gh, c, end) { const a = gh.getBoundingClientRect(), r = c.getBoundingClientRect(); if (!r.width) return end(); c.style.visibility = "hidden"; const s = heavy(r), q = gh.animate({ transform: ["none", `translate(${r.left - a.left}px,${r.top - a.top}px)`] }, { duration: s.d * 0.8, easing: s.e, composite: "add", fill: "forwards" }); q.onfinish = () => { c.style.visibility = ""; end(); }; },
    move(el, w) { const r = el.getBoundingClientRect(), s = spring(1.2, 300, 0.8); this.still(el); el.go9 = el.animate({ translate: [`${w.left - r.left}px ${w.top - r.top}px`, "0px 0px"] }, { duration: s.d, easing: s.e }); },
    still(el) { el.go9 && el.go9.cancel(); el.go9 = null; },
    morph(el, w, open) { LOOK.held = 1; MB.morph(el, w, open, (set, end) => { const s = open ? spring(1, 330, 0.86) : spring(0.9, 380, 1), q = run(s, set, () => { LOOK.held = 0; end(); }); return () => { LOOK.held = 0; q(); }; }); },
  });
  (window.MOTION ||= []).push(
    make("Grow", grow, { part: () => ({ s: 0.94 }), tab: { s: 0.8 }, menu: { s: 0.72 } }),
    make("Lay", lay, { part: () => ({ y: -16, s: 1.02 }), tab: { y: -14 }, menu: { y: -22, s: 1.05 } }),
    make("Recut", recut, { part: () => ({ s: 0.98 }), tab: { y: 5 }, menu: { s: 0.96, sy: 0.6, og: "50% 0" } }),
    make("Track", track, { part: (d) => ({ x: d * 40 }), tab: { x: 22 }, menu: { x: 26 } }),
    make("Hinge", hinge, { part: () => ({ y: -6, rx: -12 }), tab: { y: -6, rx: -40 }, menu: { rx: -48, og: "50% 0" } }),
  );
})();
