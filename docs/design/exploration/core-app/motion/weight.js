/* 4, React Spring. Weight. The page grows out of the thing you pressed, and every surface has a mass that follows from its size:
   a small tile is quick and swings a little, a large slab is slow and stops dead. */
(window.MOTION ||= []).push((() => {
  const { Controller } = ReactSpring, run = (from, to, config, on, end, delay = 0) => { const c = new Controller(from); let over = 0; c.start({ to, config, delay, onChange: (r) => !over && on(r.value), onRest: (r) => { if (!over && r.finished !== false) { over = 1; end && end(); } } }); on(from); return () => { over = 1; c.stop(true); }; };
  const heavy = (r) => { const a = O.clamp(Math.sqrt(r.width * r.height) / 760, 0.12, 1); return { mass: 0.5 + a * 1.7, tension: 260 - a * 60, friction: 15 + a * 21, precision: 0.002 }; };
  const box = (e, r0, rf, p, rad) => { const l = O.mix(r0.x - rf.left, 0, p), t = O.mix(r0.y - rf.top, 0, p), r = O.mix(rf.right - r0.x - r0.w, 0, p), b = O.mix(rf.bottom - r0.y - r0.h, 0, p); e.style.clipPath = `inset(${Math.max(0, t)}px ${Math.max(0, r)}px ${Math.max(0, b)}px ${Math.max(0, l)}px round ${rad * (1 - Math.min(1, p))}px)`; };
  return {
    n: "Weight", lib: "React Spring",
    boot(h) { MB.watch(h); O.$$(".bar .ar, .bar .aa > *", h).forEach((e, i) => { const k = MB.keep([e]); run({ v: 1 }, { v: 0 }, { mass: 1 + i * 0.12, tension: 210, friction: 17 }, ({ v }) => MB.put(e, { y: -70 * v, o: 1.2 - v }), k, i * 30); }); },
    go({ neu, old, kind, dir, from, done }) {
      const P = MB.parts(neu), back = MB.keep([neu, old, ...P.map((p) => p.e)]), stops = [], rf = neu.getBoundingClientRect();
      let left = 1; const fin = () => { if (--left > 0) return; left = -1; back(); done(); }, add = (...a) => { left++; stops.push(run(a[0], a[1], a[2], a[3], fin, a[4])); };
      neu.style.zIndex = 2;
      const cur = O.$(".bar nav [aria-current]").getBoundingClientRect(), f = from ? from.r : { x: cur.left, y: cur.top, w: cur.width, h: cur.height }, cx = f.x + f.w / 2, cy = f.y + f.h / 2;
      if (kind === "page") {
        /* the pressed thing opens into the page, the old page steps back */
        const g = document.createElement("div"); g.className = "gr9"; APP.host.insertBefore(g, neu);
        const px = (p) => { const q = Math.max(0, p); g.style.left = O.mix(f.x, rf.left, q) + "px"; g.style.top = O.mix(f.y, rf.top, q) + "px"; g.style.width = O.mix(f.w, rf.width, q) + "px"; g.style.height = O.mix(f.h, rf.height, q) + "px"; g.style.opacity = O.clamp(2.6 - q * 2.6, 0, 1); };
        add({ p: 0 }, { p: 1 }, { mass: 1.2, tension: 190, friction: 27, precision: 0.002 }, ({ p }) => { box(neu, f, rf, p, 18); px(p); neu.style.opacity = O.clamp(p * 2.2, 0, 1); }); stops.push(() => g.remove());
        const fin0 = done; done = () => { g.remove(); fin0(); };
        old && add({ p: 0 }, { p: 1 }, { mass: 1, tension: 200, friction: 28, precision: 0.002 }, ({ p }) => MB.put(old, { s: 1 - 0.07 * p, o: 1 - p * 1.35 }));
      } else if (old) add({ p: 0 }, { p: 1 }, { tension: 330, friction: 32, precision: 0.004 }, ({ p }) => MB.put(old, { x: kind === "tab" ? -dir * 70 * p : 0, s: 1 - 0.035 * p, o: 1 - p * 3 }));
      P.forEach((p, i) => {
        const c = heavy(p.r), mx = p.r.left + p.r.width / 2, my = p.r.top + p.r.height / 2, n = Math.hypot(mx - cx, my - cy) || 1;
        const D = kind === "page" ? [((cx - mx) / n) * 120, ((cy - my) / n) * 120, 0.86] : kind === "tab" ? [dir * 190, 0, 0.97] : kind === "view" ? [0, 46, 0.94] : [0, -150, 0.94];
        const d = kind === "first" ? 60 + i * 55 : kind === "page" ? 30 + (n / 1600) * 150 : i * 14;
        add({ v: 1 }, { v: 0 }, c, ({ v }) => MB.put(p.e, { x: D[0] * v, y: D[1] * v, s: 1 - (1 - D[2]) * v, o: kind === "page" ? 1.35 - 1.35 * v : 1.9 - 2.6 * v }), d);
      });
      fin();
      return () => { left = -1; stops.forEach((s) => s()); O.$$(".gr9").forEach((g) => g.remove()); back(); };
    },
    part(el, { dir }) { const l = [...el.children].filter((e) => e.tagName !== "CANVAS"), t = l.length > 1 ? l : [el]; t.forEach((e, i) => { const k = MB.keep([e]); run({ v: 1 }, { v: 0 }, heavy(e.getBoundingClientRect()), ({ v }) => MB.put(e, { x: dir * 80 * v, o: 1.3 - 1.3 * v }), k, i * 22); }); },
    tabs(l) { l.forEach((e, i) => { const k = MB.keep([e]); run({ v: 1 }, { v: 0 }, { mass: 0.8, tension: 320, friction: 15 }, ({ v }) => MB.put(e, { y: -26 * v, o: 1.2 - v }), k, i * 30); }); },
    open(el, kind, p) {
      const b = MB.body(el, kind), k = MB.keep([el, b]), r = b.getBoundingClientRect();
      if (kind === "dialog") run({ o: 0 }, { o: 1 }, { tension: 300, friction: 30 }, ({ o }) => (el.style.opacity = o));
      if (kind === "sheet") return void run({ v: 1 }, { v: 0 }, heavy(r), ({ v }) => MB.put(b, { x: (r.width + 40) * v }), k);
      b.style.transformOrigin = MB.origin(b, p); run({ v: 1 }, { v: 0 }, { mass: 0.7 + r.width / 900, tension: 330, friction: 19 }, ({ v }) => MB.put(b, { s: 1 - (kind === "dialog" ? 0.55 : 0.4) * v, o: 1.4 - 1.4 * v }), k);
    },
    out(el, kind, end) { const b = MB.body(el, kind), r = b.getBoundingClientRect(); run({ v: 0 }, { v: 1 }, { tension: 420, friction: 38, clamp: true }, ({ v }) => { if (kind === "sheet") MB.put(b, { x: (r.width + 40) * v }); else { MB.put(b, { s: 1 - 0.2 * v }); el.style.opacity = 1 - v; } }, end); },
    land(gh, c, end) { const a = gh.getBoundingClientRect(), r = c.getBoundingClientRect(); if (!r.width) return end(); c.style.visibility = "hidden"; run({ p: 0 }, { p: 1 }, { ...heavy(r), tension: 380 }, ({ p }) => (gh.style.translate = `${(r.left - a.left) * p}px ${(r.top - a.top) * p}px`), () => { c.style.visibility = ""; end(); }); },
    move(el, was) { const r = el.getBoundingClientRect(), x = was.left - r.left, y = was.top - r.top; this.still(el); el.go9 = run({ p: 1 }, { p: 0 }, { mass: 1.3, tension: 230, friction: 17 }, ({ p }) => (el.style.translate = `${x * p}px ${y * p}px`), () => (el.style.translate = "")); },
    still(el) { el.go9 && el.go9(); el.go9 = null; el.style.translate = ""; },
    morph(el, was, open) { MB.morph(el, was, open, (set, end) => run({ p: 0 }, { p: 1 }, open ? { mass: 1.1, tension: 260, friction: 21 } : { tension: 300, friction: 30 }, ({ p }) => set(p), end)); },
  };
})());
