/* 2, Motion. Rail. All pages stand side by side in the order of the bar. Going somewhere means travelling there, so left and right always mean the same.
   Tabs are a shorter ride on the same rail, views lie above and below. Springs carry it, and heavier surfaces arrive last. */
(window.MOTION ||= []).push((() => {
  const { animate, stagger, spring } = Motion, cl = (l, p) => () => [].concat(l).forEach((e) => p.forEach((k) => (e.style[k] = "")));
  const SP = { page: { stiffness: 190, damping: 27, mass: 1 }, tab: { stiffness: 260, damping: 28 }, view: { stiffness: 330, damping: 30 } };
  return {
    n: "Rail", lib: "Motion",
    boot(h) { MB.watch(h); const l = O.$$(".bar .ar, .bar .aa > *", h); animate(l, { x: [-60, 0], opacity: [0, 1] }, { type: "spring", stiffness: 240, damping: 24, delay: stagger(0.04) }).then(cl(l, ["transform", "opacity"])); },
    go({ neu, old, kind, dir, done }) {
      const w = innerWidth, h = neu.offsetHeight, back = MB.keep([neu, old]), P = MB.parts(neu), pb = MB.keep(P.map((p) => p.e)), run = [];
      const vert = kind === "view", D = kind === "first" ? 0 : vert ? h * 0.34 : kind === "tab" ? w * 0.42 : w + 40, sp = { type: "spring", ...(SP[kind] || SP.page) }, ax = vert ? "y" : "x";
      const put = (e, v, o) => MB.put(e, { [ax]: v, o });
      neu.style.zIndex = 2;
      if (old) { run.push(animate(0, 1, { ...sp, onUpdate: (p) => put(old, -dir * D * p * (vert ? 0.6 : 1), kind === "page" ? 1 : 1 - p * 4) })); }
      const main = D ? animate(1, 0, { ...sp, onUpdate: (p) => put(neu, dir * D * p, kind === "page" ? 1 : 1.8 - p * 2.6) }) : null; main && run.push(main);
      /* what stands further along the rail trails behind a little */
      const lead = P.map((p, i) => { const f = kind === "first" ? 1 : dir > 0 || vert ? i / P.length : 1 - i / P.length, A0 = kind === "first" ? 220 : vert ? 40 : 130; return animate(1, 0, { type: "spring", stiffness: 170 - f * 70, damping: 21 + f * 3, delay: kind === "first" ? i * 0.045 : 0, onUpdate: (q) => put(p.e, dir * A0 * (0.15 + f) * q, kind === "first" ? 1.2 - q * 1.2 : 1) }); });
      run.push(...lead);
      let dead = 0; const fin = () => { if (dead) return; dead = 1; back(); pb(); done(); };
      Promise.all(run.map((r) => r.finished || r)).then(fin, fin);
      return () => { dead = 1; run.forEach((r) => r.stop()); back(); pb(); };
    },
    part(el, { kind, dir }) { const a = kind === "view" ? "y" : "x"; animate(el, { [a]: [dir * 90, 0], opacity: [0, 1] }, { type: "spring", stiffness: 260, damping: 27 }).then(cl(el, ["transform", "opacity"])); },
    tabs(l) { animate(l, { x: [46, 0], opacity: [0, 1] }, { type: "spring", stiffness: 300, damping: 26, delay: stagger(0.03) }).then(cl(l, ["transform", "opacity"])); },
    open(el, kind, p) {
      const b = MB.body(el, kind), c = cl(b, ["transform", "opacity", "transformOrigin"]);
      if (kind === "dialog") animate(el, { opacity: [0, 1] }, { duration: 0.2 }).then(cl(el, ["opacity"]));
      if (kind === "sheet") return void animate(b, { x: [b.offsetWidth + 40, 0] }, { type: "spring", stiffness: 230, damping: 27 }).then(c);
      if (kind === "dialog" || kind === "bulk") return void animate(b, { y: [120, 0], opacity: [0, 1] }, { type: "spring", stiffness: 300, damping: 26 }).then(c);
      b.style.transformOrigin = MB.origin(b, p); animate(b, { scale: [0.72, 1], opacity: [0, 1] }, { type: "spring", stiffness: 480, damping: 27 }).then(c);
    },
    out(el, kind, end) { const b = MB.body(el, kind); if (kind === "sheet") return void animate(b, { x: b.offsetWidth + 40 }, { type: "spring", stiffness: 380, damping: 40 }).then(end); animate(b, kind === "dialog" ? { y: 60 } : { scale: 0.9 }, { duration: 0.16 }); animate(el, { opacity: 0 }, { duration: 0.16 }).then(end); },
    land(gh, c, end) { const a = gh.getBoundingClientRect(), r = c.getBoundingClientRect(); if (!r.width) return end(); c.style.visibility = "hidden"; const x0 = parseFloat(gh.style.left) || a.left, y0 = parseFloat(gh.style.top) || a.top; animate(0, 1, { type: "spring", stiffness: 420, damping: 30, onUpdate: (p) => { gh.style.translate = `${(r.left - a.left) * p}px ${(r.top - a.top) * p}px`; } }).then(() => { c.style.visibility = ""; end(); }); void x0; void y0; },
    move(el, was) { const r = el.getBoundingClientRect(); this.still(el); const x = was.left - r.left, y = was.top - r.top; el.go9 = animate(1, 0, { type: "spring", stiffness: 260, damping: 21, onUpdate: (p) => (el.style.translate = `${x * p}px ${y * p}px`), onComplete: () => (el.style.translate = "") }); },
    still(el) { el.go9 && el.go9.stop(); el.go9 = null; el.style.translate = ""; },
    morph(el, was, open) { MB.morph(el, was, open, (set, end) => { const a = animate(0, 1, { type: "spring", stiffness: open ? 260 : 340, damping: open ? 23 : 30, onUpdate: set, onComplete: end }); return () => a.stop(); }); },
  };
})());
