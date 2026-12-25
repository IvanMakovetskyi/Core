/* Projects, vessels: the grain inside behaves like a liquid. It rises towards the pointer, leans when the hand comes from a side and keeps rocking for a moment.
   Smaller vessels inside follow a little later. With reduced motion the level only stands still. */
(function () {
  const { $$ } = O, TAU = Math.PI * 2;
  P.shape.slosh = (o, l, a, b, c, i, t) => {
    const host = l.el && l.el.ves9 ? l.el.ves9 : null, s = host && host.liq, sf = i % 6 === 0;
    let y = Math.sin(a * 7 + t * 1.3 + l.s) * 2, swirl = 0;
    if (s) {
      const r = l.el.lag9 ? s.late : s, u = l.el.pos9 ? (s.p - l.el.pos9[0]) / l.el.pos9[1] : s.p;
      y += (a - 0.5) * r.tilt * Math.min(70, l.h * 0.5) + Math.sin(a * TAU * 1.5 - t * 4.2) * r.h * 4 * (0.4 + Math.min(1, Math.abs(r.tilt)));
      y -= Math.exp(-(((a - u) / 0.17) ** 2)) * r.h * Math.min(26, l.h * 0.16);
      swirl = r.h;
    }
    const top = Math.max(l.y + 3, l.y + l.h * (1 - l.v) + y), bt = l.y + l.h;
    o.x = l.x + a * l.w; o.y = sf ? top + c * 1.6 : O.mix(top, bt, b); o.b = sf ? 0.95 : l.b * (0.3 + 0.4 * c);
    if (swirl > 0.02 && !sf) { const q = t * (1.1 + c) + c * TAU, d = swirl * (6 + 9 * (1 - b)); o.x = O.clamp(o.x + Math.cos(q) * d, l.x + 1, l.x + l.w - 1); o.y = O.clamp(o.y + Math.sin(q) * d * 0.6, top, bt); o.b *= 1 + swirl * (0.25 + 0.5 * (1 - b)); }
    if (sf && s) o.e = s.h > 0.3 ? 3 : o.e;
  };
  /* call after every redraw. Keeps the movement of a vessel that is still there */
  P.liquid = (root) => {
    $$(".ves", root).forEach((v) => {
      const s = (v.liq = { h: 0, on: 0, p: 0.5, tilt: 0, vt: 0, late: { h: 0, tilt: 0 } }), box = v.getBoundingClientRect();
      $$("[data-g]", v).forEach((g) => { g.dataset.g = "slosh"; g.ves9 = v; const r = g.getBoundingClientRect(); if (g.closest(".ins")) { g.lag9 = 1; g.pos9 = [(r.left - box.left) / box.width, r.width / box.width]; } });
      let lx = null;
      v.addEventListener("pointerenter", (e) => { const r = v.getBoundingClientRect(); s.on = 1; lx = e.clientX; s.vt += (e.clientX < r.left + r.width / 2 ? 1 : -1) * 3.4; });
      v.addEventListener("pointermove", (e) => { const r = v.getBoundingClientRect(); s.p = (e.clientX - r.left) / r.width; if (lx != null) s.vt += O.clamp(e.clientX - lx, -40, 40) * 0.055; lx = e.clientX; });
      v.addEventListener("pointerdown", () => (s.vt += 2.5)); v.addEventListener("pointerleave", () => { s.on = 0; s.vt *= 1.3; });
      v.addEventListener("focus", () => { if (v.matches(":focus-visible")) { s.on = 1; s.p = 0.5; s.vt += 2; } }); v.addEventListener("blur", () => (s.on = 0));
    });
  };
  P.rock = (root) => X.run(root, (t, dt) => { if (O.reduced) return; $$(".ves", root).forEach((v) => { const s = v.liq; if (!s) return; s.h += (s.on - s.h) * Math.min(1, dt * 5); s.vt += (-s.tilt * 46 - s.vt * 2.1) * dt; s.tilt = O.clamp(s.tilt + s.vt * dt, -1.1, 1.1); s.late.h += (s.h - s.late.h) * Math.min(1, dt * 4); s.late.tilt += (s.tilt - s.late.tilt) * Math.min(1, dt * 6); }); });
})();
