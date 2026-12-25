/* What all five movements share: finding the surfaces of a view, tidying up, and telling a movement when a menu, sheet or dialog appears.
   No movement lives here. Every library brings its own in its own file. */
(function () {
  const { $, $$, clamp, mix } = O, B = (window.MB = {});
  const W = () => innerWidth, H = () => innerHeight;
  /* surfaces of a view in reading order: slabs first, otherwise the blocks the view is made of */
  B.parts = (el, max = 14) => {
    const see = (e) => { const r = e.getBoundingClientRect(); return r.width > 24 && r.height > 14 && r.bottom > 0 && r.top < H() && r.right > 0 && r.left < W() && !/^(CANVAS|STYLE|SCRIPT)$/.test(e.tagName) && getComputedStyle(e).visibility !== "hidden"; };
    let l = $$(".a-sl,.a-sk,.pane", el).filter((e) => !e.parentElement.closest(".a-sl,.a-sk,.pane") && see(e));
    /* headings and rows that stand beside the slabs belong to the picture too */
    const walk = (n, d) => { for (const c of n.children) { if (!see(c) || l.includes(c)) continue; if (l.some((x) => c.contains(x))) { walk(c, d + 1); continue; } if (c.children.length === 1 && d < 4 && !c.classList.contains("a-sl") && c.firstElementChild.children.length > 1) { walk(c, d + 1); continue; } add.push(c); } }, add = [];
    if (l.length < max) walk(el, 0);
    if (!l.length && add.length < 3) { const deep = add.flatMap((a) => [...a.children].filter(see)); if (deep.length > add.length) add.splice(0, add.length, ...deep); }
    l = [...l, ...add].map((e) => ({ e, r: e.getBoundingClientRect() }));
    l.sort((a, b) => a.r.top * 0.6 + a.r.left - (b.r.top * 0.6 + b.r.left));
    return l.slice(0, max);
  };
  B.far = (r, x, y) => Math.hypot(clamp(x, r.left, r.right) - x, clamp(y, r.top, r.bottom) - y);
  /* transforms are written as separate properties, so a surface that is already rotated or moved by its own style keeps that */
  const OWN = ["translate", "scale", "rotate", "opacity", "clipPath", "maskImage", "webkitMaskImage", "transformOrigin", "perspective", "zIndex", "willChange", "transform", "visibility"];
  B.keep = (els) => { const old = new Map(); els.forEach((e) => e && old.set(e, OWN.map((k) => e.style[k]))); return () => old.forEach((v, e) => OWN.forEach((k, i) => (e.style[k] = v[i]))); };
  B.put = (e, { x = 0, y = 0, s = 1, o = 1 }) => { e.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`; e.style.scale = s.toFixed(4); e.style.opacity = clamp(o, 0, 1).toFixed(3); };
  /* a plate that carries the island from one size to another. turn(set, end) runs the clock of the library */
  B.morph = (el, was, open, turn) => {
    el.morph9 && el.morph9();
    const now = el.getBoundingClientRect(), g = document.createElement("div"), cs = getComputedStyle(el);
    g.style.cssText = `position:absolute;z-index:44;pointer-events:none;border-radius:${cs.borderRadius};background:${cs.backgroundImage};box-shadow:${cs.boxShadow}`;
    el.parentElement.appendChild(g);
    const p0 = el.parentElement.getBoundingClientRect(), bg = el.style.background, sh = el.style.boxShadow; el.style.background = "none"; el.style.boxShadow = "none";
    const set = (p) => { g.style.left = mix(was.left, now.left, p) - p0.left + "px"; g.style.top = mix(was.top, now.top, p) - p0.top + "px"; g.style.width = Math.max(20, mix(was.width, now.width, p)) + "px"; g.style.height = Math.max(20, mix(was.height, now.height, p)) + "px"; const q = clamp((p - (open ? 0.45 : 0.3)) / 0.5, 0, 1); [...el.children].forEach((c) => (c.style.opacity = q)); };
    let over = 0, stop;
    const end = () => { if (over) return; over = 1; stop && stop(); g.remove(); el.style.background = bg; el.style.boxShadow = sh; [...el.children].forEach((c) => (c.style.opacity = "")); el.morph9 = null; };
    el.morph9 = end; set(0); stop = turn(set, end); if (over) stop && stop(); setTimeout(end, 1500);
  };
  /* where a menu, sheet or dialog comes from */
  let at = { x: W() / 2, y: H() / 2 };
  addEventListener("pointerdown", (e) => (at = { x: e.clientX, y: e.clientY }), true);
  addEventListener("keydown", () => { const a = document.activeElement; if (a && a !== document.body) { const r = a.getBoundingClientRect(); at = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; } }, true);
  B.at = () => at;
  const KIND = { "a-mn": "menu", sh0: "sheet", po: "pop", dg: "dialog", bulk: "bulk" };
  B.watch = (host) => new MutationObserver((l) => l.forEach((m) => m.addedNodes.forEach((n) => { if (O.reduced || n.nodeType !== 1 || n.classList.contains("lv0")) return; const k = Object.keys(KIND).find((c) => n.classList.contains(c)); k && APP.motion.open && APP.motion.open(n, KIND[k], at); }))).observe(host, { childList: true, subtree: true });
  /* origin of a floating part, so it grows out of what was pressed */
  B.origin = (el, p) => { const r = el.getBoundingClientRect(); return `${clamp(p.x - r.left, 0, r.width)}px ${clamp(p.y - r.top, 0, r.height)}px`; };
  B.body = (el, kind) => (kind === "dialog" ? el.firstElementChild : el);
})();
