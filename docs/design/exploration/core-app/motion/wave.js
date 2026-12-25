/* 3, anime.js. Wave. A press sends a ring of light through the page. Where it passes, the old view goes and the new one comes up; whatever is nearer answers sooner.
   Icons near the front are drawn as lines. */
(window.MOTION ||= []).push((() => {
  const { animate, createDrawable, cleanInlineStyles, stagger, createTimeline } = anime, S = { first: 1.25, page: 0.95, tab: 0.72, view: 0.56 };
  const lines = (els, wait) => els.forEach((e, i) => { const l = e.querySelectorAll("path,line,polyline,circle,rect"); if (!l.length) return; try { const d = createDrawable(l); animate(d, { draw: ["0 0", "0 1"], duration: 620, delay: wait(e, i), ease: "inOutQuad", onComplete: () => l.forEach((n) => { n.removeAttribute("pathLength"); n.style.strokeDasharray = n.style.strokeDashoffset = n.style.strokeLinecap = ""; n.removeAttribute("stroke-dasharray"); n.removeAttribute("stroke-dashoffset"); }) }); } catch {} });
  const ring = (x, y, host, cls = "") => { const g = document.createElement("div"); g.className = "wv9 " + cls; host.appendChild(g); g.style.left = x + "px"; g.style.top = y + "px"; return g; };
  return {
    n: "Wave", lib: "anime.js",
    boot(h) { MB.watch(h); lines(O.$$(".bar nav svg, .bar .aa svg", h), (e, i) => 80 + i * 45); },
    go({ neu, old, kind, from, done }) {
      const host = APP.host, w = host.clientWidth, h = host.clientHeight, cur = kind === "view" ? O.$(".vsw [aria-pressed=true]") : kind === "tab" ? O.$(".bar .mid [aria-pressed=true]") : O.$(".bar nav [aria-current]"), c = cur && cur.getBoundingClientRect(), x = from ? from.x : kind === "first" ? 70 : c ? c.left + c.width / 2 : w / 2, y = from ? from.y : kind === "first" ? 40 : c ? c.top + c.height / 2 : 60;
      const top = neu.offsetTop, R = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) + 40, T = S[kind] * 1000, P = MB.parts(neu, 18), all = P.flatMap((p) => { const k = O.$$(":scope .a-r, :scope .r2, :scope .k, :scope tr, :scope h1, :scope .stat3 > div", p.e).slice(0, 12); return [p, ...k.map((e) => ({ e, r: e.getBoundingClientRect() }))]; }).slice(0, 70), back = MB.keep([neu, old, ...all.map((p) => p.e)]);
      const g = ring(x, y, host), v = { r: 0 }, bits = [];
      neu.style.zIndex = 2;
      const front = animate(v, { r: R, duration: T, ease: "inOutSine", onUpdate: () => {
        neu.style.clipPath = `circle(${v.r.toFixed(1)}px at ${x}px ${y - top}px)`;
        if (old) { const a = Math.max(0, v.r - 90); old.style.maskImage = `radial-gradient(circle at ${x}px ${y - top}px, #0000 ${a}px, #000 ${v.r + 10}px)`; }
        g.style.width = g.style.height = v.r * 2 + "px"; g.style.opacity = Math.min(1, (1 - v.r / R) * 1.6);
      } });
      /* time at which the ring reaches a distance, the inverse of the sine ease */
      const when = (d) => (Math.acos(1 - 2 * Math.min(1, d / R)) / Math.PI) * T;
      const P0 = new Set(P);
      all.forEach((p) => { const d = MB.far(p.r, x, y), s = { v: 1 }, big = P0.has(p), cx = p.r.left + p.r.width / 2 - x, cy = p.r.top + p.r.height / 2 - y, n = Math.hypot(cx, cy) || 1, a = big ? 26 : 12; MB.put(p.e, { x: (-cx / n) * a, y: (-cy / n) * a, s: big ? 0.97 : 1, o: 0 }); bits.push(animate(s, { v: 0, delay: when(d) * 0.92, duration: 620, ease: "outElastic(1,.72)", onUpdate: () => MB.put(p.e, { x: (-cx / n) * a * s.v, y: (-cy / n) * a * s.v, s: big ? 1 - 0.03 * s.v : 1, o: 1.5 - s.v * 1.5 }) })); });
      lines(O.$$(".a-sl svg", neu).slice(0, 26), (e) => { const r = e.getBoundingClientRect(); return when(Math.hypot(r.left - x, r.top - y)) * 0.92; });
      let dead = 0; const fin = () => { if (dead) return; dead = 1; back(); g.remove(); done(); };
      Promise.all([front, ...bits]).then(fin, fin); const t = setTimeout(fin, T + 1100);
      return () => { dead = 1; clearTimeout(t); front.pause(); bits.forEach((b) => b.pause()); g.remove(); back(); };
    },
    part(el) { const p = MB.at(), l = [...el.children].filter((e) => e.tagName !== "CANVAS"), t = l.length > 1 ? l : [el], g = ring(p.x, p.y, APP.host); animate(g, { width: [0, 900], height: [0, 900], opacity: [0.8, 0], duration: 700, ease: "outQuad", onComplete: () => g.remove() }); animate(t, { translateY: [16, 0], opacity: [0, 1], duration: 560, delay: (e) => MB.far(e.getBoundingClientRect(), p.x, p.y) * 0.45, ease: "outElastic(1,.75)", onComplete: (a) => cleanInlineStyles(a) }); },
    tabs(l) { animate(l, { translateY: [10, 0], opacity: [0, 1], duration: 520, delay: stagger(45, { from: "first" }), ease: "outElastic(1,.7)", onComplete: (a) => cleanInlineStyles(a) }); },
    open(el, kind, p) {
      const b = MB.body(el, kind), r = b.getBoundingClientRect(), x = O.clamp(p.x - r.left, 0, r.width), y = O.clamp(p.y - r.top, 0, r.height), R = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) + 50, v = { r: 0 };
      if (kind === "dialog") animate(el, { opacity: [0, 1], duration: 220, ease: "linear", onComplete: (a) => cleanInlineStyles(a) });
      b.style.clipPath = `circle(0px at ${x}px ${y}px)`; animate(v, { r: R, duration: kind === "sheet" ? 620 : 420, ease: "outQuint", onUpdate: () => (b.style.clipPath = `circle(${v.r}px at ${x}px ${y}px)`), onComplete: () => (b.style.clipPath = "") });
      const k = [...b.children].filter((e) => !/CANVAS|STYLE/.test(e.tagName)).slice(0, 16); k.length > 1 && animate(k, { translateY: [10, 0], opacity: [0, 1], duration: 460, delay: stagger(26, { start: 60 }), ease: "outQuart", onComplete: (a) => cleanInlineStyles(a) });
    },
    out(el, kind, end) { const b = MB.body(el, kind), r = b.getBoundingClientRect(), p = MB.at(), x = O.clamp(p.x - r.left, 0, r.width), y = O.clamp(p.y - r.top, 0, r.height), v = { r: Math.hypot(r.width, r.height) }; animate(v, { r: 0, duration: 260, ease: "inQuad", onUpdate: () => (b.style.clipPath = `circle(${v.r}px at ${x}px ${y}px)`) }); animate(el, { opacity: 0, duration: 260, ease: "inQuad", onComplete: end }); },
    land(gh, c, end) { const a = gh.getBoundingClientRect(), r = c.getBoundingClientRect(); if (!r.width) return end(); const v = { p: 0 }, g = ring(r.left + r.width / 2, r.top + r.height / 2, APP.host); animate(v, { p: 1, duration: 240, ease: "outQuad", onUpdate: () => (gh.style.translate = `${(r.left - a.left) * v.p}px ${(r.top - a.top) * v.p}px`), onComplete: end }); animate(g, { width: [0, 420], height: [0, 420], opacity: [1, 0], delay: 180, duration: 640, ease: "outQuad", onComplete: () => g.remove() }); },
    move(el, was) { const r = el.getBoundingClientRect(), x = was.left - r.left, y = was.top - r.top, v = { p: 1 }; this.still(el); el.go9 = animate(v, { p: 0, duration: 760, ease: "outElastic(1,.7)", onUpdate: () => (el.style.translate = `${x * v.p}px ${y * v.p}px`), onComplete: () => (el.style.translate = "") }); },
    still(el) { el.go9 && el.go9.pause(); el.go9 = null; el.style.translate = ""; },
    morph(el, was, open) { MB.morph(el, was, open, (set, end) => { const v = { p: 0 }, a = animate(v, { p: 1, duration: open ? 640 : 380, ease: open ? "outElastic(1,.85)" : "outQuint", onUpdate: () => set(v.p), onComplete: end }); return () => a.pause(); }); },
  };
})());
