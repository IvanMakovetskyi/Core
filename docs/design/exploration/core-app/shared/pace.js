/* When the grain is drawn. Loaded before the engine.
   While a page moves its grain stands still, printed on the slabs, so the whole processor belongs to the movement.
   At rest grain is drawn 30 times a second, and 60 while you point, type or press. No single frame may be filled up by it. */
(function () {
  const L = window.LOOK; let awake = 0, turn = 0;
  L.held = 0; L.jobs = null; L.snapping = 0;
  /* the grain of a page has its own clock. It stops during a ride and goes on from the same moment, so no grain jumps when the page lands */
  let off = 0, seen = 0; L.off = () => off;
  /* the same hash was worked out again for every grain in every frame. It never changes, so it is kept */
  L.memo = (f) => { const T = []; return (i, k) => { if (!(i >= 0 && i < 16384 && k >= 0 && k < 128) || (i | 0) !== i || (k | 0) !== k) return f(i, k); const t = T[k] || (T[k] = new Float64Array(16384).fill(-1)), v = t[i]; return v >= 0 ? v : (t[i] = f(i, k)); }; };
  L.wake = (ms = 900) => (awake = Math.max(awake, performance.now() + ms));
  ["pointermove", "pointerdown", "keydown", "wheel", "input", "hashchange"].forEach((n) => addEventListener(n, () => L.wake(n === "pointermove" ? 500 : 1200), { passive: true, capture: true }));
  L.tick = (jobs, io, t, dt) => {
    L.jobs = jobs;
    if (L.held && seen) off += t - seen; seen = t;
    const t0 = performance.now(), hot = t0 < awake, gap = (hot ? 0.0155 : 0.031), most = hot ? 9 : 6, l = [];
    jobs.forEach((j, el) => {
      if (!el.isConnected) { jobs.delete(el); io.unobserve(el); return; }
      if (O.reduced) { if (j.on) j.fn(t, dt); return; }
      if (!j.on) { j.l = t; return; }
      if (j.pg == null) j.pg = !!el.closest(".pg");
      if (L.held && j.pg) { j.l = t; return; }
      if (t - (j.l || 0) >= gap) l.push(j);
    });
    /* longest waiting first, and what does not fit into this frame comes in the next one */
    l.sort((a, b) => (a.l || 0) - (b.l || 0));
    for (const j of l) { const d = Math.min(0.05, t - (j.l || t - 0.016)); j.l = t; j.fn(j.pg ? t - off : t, d); if (performance.now() - t0 > most) break; }
    turn++;
  };
  /* put all grain of a view in its place at once, before the view is shown */
  L.snap = (root, only) => {
    if (!L.jobs || O.reduced) return;
    const l = []; L.jobs.forEach((j, el) => (only ? only.includes(el) : root.contains(el)) && l.push([j, el, el.clientWidth, el.clientHeight, el.fit9 && [[el.width, el.clientWidth], [el.height, el.clientHeight]].some(([a, b]) => Math.abs(a - Math.round(b * Math.min(2, devicePixelRatio || 1))) > 1)]));
    l.forEach((x) => x[4] && x[1].fit9());
    L.snapping = 1;
    l.forEach(([j, el, w, h]) => { if (!w || !h) return; j.on = true; try { j.fn(seen - (el.closest(".pg") ? off : 0), 0); } catch (e) { console.error(e); } });
    L.snapping = 0;
  };
})();
