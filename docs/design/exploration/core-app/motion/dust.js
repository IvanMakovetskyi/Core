/* 5, Tween.js. Dust. A line of light crosses the page. What it touches falls into grain, the grain drifts over and becomes the edges and words of the next view. */
(window.MOTION ||= []).push((() => {
  const { Tween, Easing, Group } = TWEEN, G = new Group(), { clamp, mix } = O;
  let on = 0; const tick = (t) => { G.update(t); G.getAll().length ? requestAnimationFrame(tick) : (on = 0); };
  const tw = (from, to, ms, ease, upd, end, delay = 0) => { const v = { ...from }, t = new Tween(v, G).to(to, ms).easing(ease).delay(delay).onUpdate(() => upd(v)).onComplete(() => { G.remove(t); end && end(); }).start(performance.now()); if (!on) { on = 1; requestAnimationFrame(tick); } return () => { t.stop(); G.remove(t); }; };
  const T = { first: 1500, page: 1150, tab: 820, view: 640 }, N = { first: 9000, page: 9000, tab: 7000, view: 5200 };
  let cv, cx;
  const sheet = () => { if (!cv) { cv = document.createElement("canvas"); cv.className = "du9"; APP.host.appendChild(cv); cx = cv.getContext("2d"); } const d = Math.min(1.5, devicePixelRatio || 1), w = APP.host.clientWidth, h = APP.host.clientHeight; cv.width = w * d; cv.height = h * d; cx.setTransform(d, 0, 0, d, 0, 0); cv.hidden = false; return [w, h]; };
  /* a view as places for grain: edges of surfaces, lines of text, a little of the area */
  const places = (el, n, w, h) => {
    const L = []; MB.parts(el, 16).forEach(({ r }) => { L.push([0, r, (r.width + r.height) * 0.9]); L.push([2, r, Math.sqrt(r.width * r.height) * 0.5]); });
    O.$$("h1,h2,b,button,.a-r,.r2,small,p", el).slice(0, 140).forEach((e) => { const r = e.getBoundingClientRect(); if (r.width > 8 && r.height > 6 && r.width < 700 && r.top < h && r.bottom > 0) L.push([1, r, Math.min(260, r.width)]); });
    const sum = L.reduce((a, l) => a + l[2], 0), out = new Float32Array(n * 2); if (!sum) { for (let i = 0; i < n; i++) { out[i * 2] = Math.random() * w; out[i * 2 + 1] = Math.random() * h; } return out; }
    let j = 0, acc = L[0][2];
    for (let i = 0; i < n; i++) { const q = ((i + 0.5) / n) * sum; while (acc < q && j < L.length - 1) acc += L[++j][2]; const [k, r] = L[j], a = Math.random(), b = Math.random(); let x, y;
      if (k === 0) { const p = a * 2 * (r.width + r.height); if (p < r.width) (x = r.left + p), (y = r.top); else if (p < r.width + r.height) (x = r.right), (y = r.top + p - r.width); else if (p < 2 * r.width + r.height) (x = r.left + p - r.width - r.height), (y = r.bottom); else (x = r.left), (y = r.top + p - 2 * r.width - r.height); }
      else (x = r.left + a * r.width), (y = r.top + (k === 1 ? 0.25 + 0.5 * b : b) * r.height);
      out[i * 2] = x; out[i * 2 + 1] = y; }
    return out;
  };
  const mask = (e, dir, x, soft, keep, off) => { /* keep: 1 shows what the light has not reached yet, 0 what it has passed */ const a = dir > 0 ? "90deg" : "270deg", w = APP.host.clientWidth, p = (dir > 0 ? x : w - x) + off, m = keep ? `linear-gradient(${a}, #0000 ${p - soft}px, #000 ${p}px)` : `linear-gradient(${a}, #000 ${p - soft}px, #0000 ${p}px)`; e.style.maskImage = m; };
  const veil = (el, dir, ms, end, out) => { const r = el.getBoundingClientRect(); return tw({ p: 0 }, { p: 1 }, ms, Easing.Cubic.Out, ({ p }) => { const q = (out ? 1 - p : p) * 130; el.style.maskImage = `linear-gradient(${dir}, #000 ${q - 30}%, #0000 ${q}%)`; }, () => { el.style.maskImage = ""; end && end(); void r; }); };
  /* a short breath of grain around a small part */
  const puff = (r, n, ms, dir) => { const g = [...Array(n)].map(() => { const p = Math.random() * 2 * (r.width + r.height); const x = p < r.width ? r.left + p : p < r.width + r.height ? r.right : p < 2 * r.width + r.height ? r.left + p - r.width - r.height : r.left, y = p < r.width ? r.top : p < r.width + r.height ? r.top + p - r.width : p < 2 * r.width + r.height ? r.bottom : r.top + p - 2 * r.width - r.height, a = Math.random() * 6.3, d = 12 + Math.random() * 60; return [x, y, Math.cos(a) * d, Math.sin(a) * d, Math.random()]; }); if (cv && !cv.hidden && cv.busy) return; sheet(); tw({ p: 0 }, { p: 1 }, ms, Easing.Quadratic.InOut, ({ p }) => { cx.clearRect(0, 0, cv.width, cv.height); const q = dir > 0 ? 1 - p : p; g.forEach(([x, y, a, b, c]) => { cx.fillStyle = c > 0.7 ? `rgba(${rgb()},${(1 - q) * 0.95})` : `rgba(255,246,232,${(1 - q) * (0.3 + c * 0.6)})`; cx.fillRect(x + a * q, y + b * q, 1.4, 1.4); }); }, () => (cv.hidden = true)); };
  const rgb = () => getComputedStyle(document.documentElement).getPropertyValue("--kr");
  return {
    n: "Dust", lib: "Tween.js",
    boot(h) { MB.watch(h); O.$$(".bar .ar, .bar .aa > *", h).forEach((e, i) => { const k = MB.keep([e]); e.style.opacity = 0; tw({ o: 0 }, { o: 1 }, 700, Easing.Quadratic.Out, ({ o }) => (e.style.opacity = o), k, 100 + i * 60); }); },
    go({ neu, old, kind, dir, done }) {
      const [w, h] = sheet(), n = Math.round(N[kind] * clamp(w / 1440, 0.5, 1.3)), ms = T[kind], back = MB.keep([neu, old]), A = old ? places(old, n, w, h) : null, Bx = places(neu, n, w, h), D = kind === "first" ? 1 : dir;
      const R = new Float32Array(n * 3); for (let i = 0; i < R.length; i++) R[i] = Math.random();
      const acc = rgb(), band = w * 0.3; cv.busy = 1; neu.style.zIndex = 2;
      const draw = (p) => {
        const x = D > 0 ? mix(-60, w + band + 60, p) : mix(w + 60, -band - 60, p); /* the light */
        old && mask(old, D, x, 70, 1, 0); mask(neu, D, x, 150, 0, -band * 0.46);
        cx.clearRect(0, 0, w, h);
        for (let c = 0; c < 4; c++) { cx.fillStyle = c === 3 ? `rgba(${acc},.95)` : `rgba(255,246,232,${0.36 + c * 0.28})`; cx.beginPath();
          for (let i = c; i < n; i += 4) { const a = R[i * 3], b = R[i * 3 + 1], ax = A ? A[i * 2] : Bx[i * 2] - D * (60 + a * 260), ay = A ? A[i * 2 + 1] : Bx[i * 2 + 1] + (b - 0.5) * 240, bx = Bx[i * 2], by = Bx[i * 2 + 1], s = D > 0 ? x - ax : ax - x; /* how long ago the light passed */
            if (s < 0) continue; const q = clamp(s / (band * (0.62 + a * 0.4)), 0, 1); if (q >= 1) { const e = D > 0 ? x - band * 0.46 - bx : bx - x - band * 0.46; if (e > 60 + a * 160) continue; }
            const e = q < 0.5 ? 4 * q * q * q : 1 - (-2 * q + 2) ** 3 / 2, m = Math.sin(q * Math.PI), th = a * 6.28 + p * 5 + ay * 0.008, z = q >= 1 || q <= 0.02 ? 1.5 : 1.5 + b * 1.1;
            cx.rect(mix(ax, bx, e) + Math.cos(th) * m * (20 + b * 70), mix(ay, by, e) + Math.sin(th * 1.3) * m * (20 + a * 70), z, z); }
          cx.fill(); }
        const lg = cx.createLinearGradient(x - 90, 0, x + 90, 0), f = clamp(Math.min(p, 1 - p) * 6, 0, 1); lg.addColorStop(0, `rgba(${acc},0)`); lg.addColorStop(0.5, `rgba(${acc},${0.13 * f})`); lg.addColorStop(1, `rgba(${acc},0)`); cx.fillStyle = lg; cx.fillRect(x - 90, 0, 180, h);
      };
      draw(0);
      const fin = () => { back(); cx.clearRect(0, 0, w, h); cv.hidden = true; cv.busy = 0; done(); }, stop = tw({ p: 0 }, { p: 1 }, ms, Easing.Sinusoidal.InOut, ({ p }) => draw(p), fin);
      return () => { stop(); back(); cx.clearRect(0, 0, w, h); cv.hidden = true; cv.busy = 0; };
    },
    part(el, { dir }) { veil(el, dir > 0 ? "90deg" : "270deg", 700); puff(el.getBoundingClientRect(), 700, 700, 1); },
    tabs(l) { l.forEach((e, i) => { const k = MB.keep([e]); e.style.opacity = 0; tw({ o: 0 }, { o: 1 }, 520, Easing.Quadratic.Out, ({ o }) => { e.style.opacity = o; e.style.maskImage = `linear-gradient(90deg,#000 ${o * 140 - 40}%,#0000 ${o * 140}%)`; }, k, 60 + i * 70); }); },
    open(el, kind) { const b = MB.body(el, kind), r = b.getBoundingClientRect(); if (kind === "dialog") tw({ o: 0 }, { o: 1 }, 260, Easing.Quadratic.Out, ({ o }) => (el.style.opacity = o), () => (el.style.opacity = "")); veil(b, kind === "sheet" ? "270deg" : "180deg", kind === "sheet" ? 620 : 420); puff(r, kind === "menu" || kind === "pop" ? 380 : 900, 520, 1); },
    out(el, kind, end) { const b = MB.body(el, kind); puff(b.getBoundingClientRect(), kind === "menu" || kind === "pop" ? 380 : 900, 420, -1); tw({ o: 1 }, { o: 0 }, 260, Easing.Quadratic.In, ({ o }) => (el.style.opacity = o), end); },
    land(gh, c, end) { const a = gh.getBoundingClientRect(), r = c.getBoundingClientRect(); if (!r.width) return end(); tw({ p: 0 }, { p: 1 }, 300, Easing.Cubic.Out, ({ p }) => { gh.style.translate = `${(r.left - a.left) * p}px ${(r.top - a.top) * p}px`; gh.style.opacity = 1 - p * 0.4; }, () => { end(); puff(r, 420, 480, -1); }); },
    move(el, was) { const r = el.getBoundingClientRect(), x = was.left - r.left, y = was.top - r.top; this.still(el); el.go9 = tw({ p: 1 }, { p: 0 }, 560, Easing.Exponential.Out, ({ p }) => (el.style.translate = `${x * p}px ${y * p}px`), () => (el.style.translate = "")); },
    still(el) { el.go9 && el.go9(); el.go9 = null; el.style.translate = ""; },
    morph(el, was, open) { MB.morph(el, was, open, (set, end) => tw({ p: 0 }, { p: 1 }, open ? 520 : 360, Easing.Cubic.InOut, ({ p }) => set(p), end)); open && puff(el.getBoundingClientRect(), 900, 760, 1); },
  };
})());
