/* Round 2 kit: moving light, time wheel, grain field and grain diagrams. Coordinates are px from the stage's top left. */
(function () {
  const { clamp, mix, jitter, $, tasks, money: M } = O, TAU = Math.PI * 2;
  const R = (i, k) => jitter(i * 0.731, k * 13.7 + 1.3);
  const K = (window.K = { R });

  K.nav = (el) => { el.classList.add("nav"); el.setAttribute("aria-label", "Modules"); el.innerHTML = O.nav.map(([k, n], i) => `<button data-demo="${n}" title="${n}" aria-label="${n}" ${i ? "" : "aria-current=page"}>${O.ic(k)}</button>`).join(""); };
  K.say = (el, s) => { el.classList.add("say"); el.innerHTML = s.split(" ").map((w, i) => `<span style="animation-delay:${0.15 + i * 0.03}s">${w} </span>`).join(""); };
  K.labels = (el, a) => { el.innerHTML = a.map(([x, y, t, hi]) => `<span class="${hi ? "hi" : ""}" style="left:${x}px;top:${y}px">${t}</span>`).join(""); };
  K.rect = (el, st, pad = 0) => { const a = el.getBoundingClientRect(), b = st.getBoundingClientRect(); return { x: a.left - b.left + pad, y: a.top - b.top + pad, w: a.width - pad * 2, h: a.height - pad * 2 }; };

  /* One light. Every .lit element casts a shadow away from it; data-h is its height. */
  K.light = (st) => {
    const L = { x: 420, y: -40, items: [] }; let P = null, seen = -99, clock = 0;
    st.addEventListener("pointermove", (e) => { const r = st.getBoundingClientRect(); P = { x: e.clientX - r.left, y: e.clientY - r.top }; seen = clock; });
    L.scan = () => { const old = new Map(L.items.map((i) => [i.el, i])); L.items = O.$$(".lit, .sunk", st).map((el) => old.get(el) || { el, h: 0, v: 0 }); L.measure(); };
    L.measure = () => { const r = st.getBoundingClientRect(); L.items.forEach((s) => { const b = s.el.getBoundingClientRect(); s.b = { x: b.left - r.left, y: b.top - r.top, w: b.width, h: b.height, k: s.el.offsetWidth ? b.width / s.el.offsetWidth : 1 }; }); };
    new ResizeObserver(() => L.measure()).observe(st); document.fonts.ready.then(() => L.measure());
    L.tick = (t, dt, live) => {
      clock = t; if (live) L.measure(); const W = st.clientWidth, H = st.clientHeight, idle = !P || t - seen > 5;
      const tx = idle ? W * (0.4 + 0.3 * Math.sin(t * 0.16 - 0.9)) : P.x, ty = idle ? H * (0.1 + 0.16 * Math.sin(t * 0.23)) : P.y;
      L.x = O.to(L.x, tx, idle ? 0.8 : 6, dt); L.y = O.to(L.y, ty, idle ? 0.8 : 6, dt); st.style.setProperty("--lx", L.x + "px"); st.style.setProperty("--ly", L.y + "px");
      for (const s of L.items) {
        const want = +s.el.dataset.h, b = s.b, y = s.el.style; if (O.reduced) s.h = want; else { s.v += ((want - s.h) * 90 - s.v * 13) * dt; s.h += s.v * dt; }
        const dx = b.x + b.w / 2 - L.x, dy = b.y + b.h / 2 - L.y, d = Math.hypot(dx, dy) || 1, h = Math.max(0, s.h), len = h * (7 + 9 * Math.min(1, d / 420)), ux = dx / d, uy = dy / d;
        if (s.el.classList.contains("sunk")) { y.setProperty("--in", `inset ${(ux * 7).toFixed(1)}px ${(uy * 7).toFixed(1)}px 14px rgba(0,0,0,.75), inset ${(-ux).toFixed(1)}px ${(-uy).toFixed(1)}px 0 rgba(255,243,226,.09)`); continue; }
        const sh = []; for (let j = 1; j <= 6; j++) sh.push(`${(ux * len * j / 6).toFixed(1)}px ${(uy * len * j / 6).toFixed(1)}px ${(1 + j * len / 13).toFixed(1)}px rgba(4,4,6,${(0.42 - j * 0.045).toFixed(3)})`);
        y.setProperty("--sh", sh.join(",")); y.setProperty("--px", (L.x - b.x) / b.k + "px"); y.setProperty("--py", (L.y - b.y) / b.k + "px"); y.setProperty("--h", h.toFixed(2));
      }
    };
    return L;
  };

  /* Time wheel: 24 hours, midnight on top unless rotated. Blocks are raised graphite, "now" is the only ember. */
  K.angle = (m) => (m / 1440) * TAU - Math.PI / 2;
  K.wheel = (x, o) => {
    const { cx, cy, R: Ro, L, dpr = 1, rot = 0, sel, hover, band = Ro * 0.15, rim = Ro * 0.055, at = O.now, hand = true } = o, r1 = Ro - rim, r0 = r1 - band, inn = r0 - rim * 0.9;
    const an = (m) => K.angle(m) + rot, arc = (a, b, p, q) => { x.beginPath(); x.arc(cx, cy, b, p, q); x.arc(cx, cy, a, q, p, true); x.closePath(); };
    const lit = (...c) => { const g = x.createRadialGradient(L.x, L.y, 0, L.x, L.y, 900); c.forEach((v, i) => g.addColorStop(i / (c.length - 1), v)); return g; };
    const d = Math.hypot(cx - L.x, cy - L.y) || 1, ux = (cx - L.x) / d, uy = (cy - L.y) / d;
    x.save(); x.shadowColor = "rgba(0,0,0,.85)"; x.shadowBlur = 60 * dpr; x.shadowOffsetX = ux * 34 * dpr; x.shadowOffsetY = uy * 34 * dpr; x.beginPath(); x.arc(cx, cy, Ro, 0, TAU); x.fillStyle = "#17181a"; x.fill(); x.restore();
    arc(inn, Ro, 0, TAU); x.fillStyle = lit("#67666a", "#36363a", "#202124", "#17181a"); x.fill();
    x.lineWidth = 1; x.beginPath(); x.arc(cx, cy, Ro - 0.5, 0, TAU); x.strokeStyle = lit("rgba(255,243,226,.75)", "rgba(255,243,226,.16)", "rgba(255,243,226,.04)"); x.stroke();
    arc(r0, r1, 0, TAU); x.fillStyle = "#0d0e0f"; x.fill(); x.strokeStyle = "rgba(255,243,226,.1)"; for (const q of [r0, r1]) { x.beginPath(); x.arc(cx, cy, q, 0, TAU); x.stroke(); }
    for (let i = 0; i < 96; i++) { const a = an(i * 15), c = Math.cos(a), s = Math.sin(a), big = i % 12 === 0; x.beginPath(); x.moveTo(cx + c * (Ro - 3), cy + s * (Ro - 3)); x.lineTo(cx + c * (Ro - (big ? rim * 0.72 : rim * 0.36)), cy + s * (Ro - (big ? rim * 0.72 : rim * 0.36))); x.strokeStyle = `rgba(255,243,226,${big ? 0.85 : 0.25})`; x.stroke(); }
    for (const t of o.blocks || tasks) {
      const on = t.id === sel || t.id === hover, now = t === O.current, e = on ? band * 0.02 : band * 0.13, lift = (on ? 1.6 : t.done ? 0.35 : 1) * band * 0.16;
      x.save(); x.shadowColor = now ? "rgba(255,100,40,.55)" : "rgba(0,0,0,.95)"; x.shadowBlur = (now ? 24 : lift * 1.3) * dpr; if (!now) { x.shadowOffsetX = ux * lift * dpr; x.shadowOffsetY = uy * lift * dpr; }
      const g = 2.2 / Ro; arc(r0 + e, r1 - e, an(t.s) + g, an(t.e) - g); x.fillStyle = now ? lit("#ffa06e", "#f5733a", "#c4501f") : t.done ? lit("#4b4a4d", "#2a2b2e", "#222326") : lit("#f6efe4", "#b3aea6", "#827f7a"); x.fill(); x.restore();
      if (on) { x.strokeStyle = "#fff"; x.lineWidth = 1.5; x.stroke(); x.lineWidth = 1; }
    }
    if (o.names) for (const t of tasks) { const a = an((t.s + t.e) / 2), wide = ((t.e - t.s) / 1440) * TAU * Ro > 74, c = Math.cos(a), s = Math.sin(a); if (s > -0.45 || !wide) continue; x.save(); x.translate(cx + c * (wide ? (r0 + r1) / 2 : r0 - 18), cy + s * (wide ? (r0 + r1) / 2 : r0 - 18)); x.rotate(a + Math.PI / 2); x.font = "450 15px Outfit"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = wide ? (t.done ? "#c9c5bd" : "#171614") : "#c9c5bd"; x.fillText(t.short, 0, 0); x.restore(); }
    if (hand) { const a = an(at); x.beginPath(); x.moveTo(cx + Math.cos(a) * (inn - 2), cy + Math.sin(a) * (inn - 2)); x.lineTo(cx + Math.cos(a) * (Ro + 5), cy + Math.sin(a) * (Ro + 5)); x.strokeStyle = "#fff"; x.lineWidth = 2; x.stroke(); x.lineWidth = 1; }
    if (o.well !== false) { x.save(); x.beginPath(); x.arc(cx, cy, inn, 0, TAU); x.clip(); x.fillStyle = "#0b0c0d"; x.fillRect(cx - inn, cy - inn, inn * 2, inn * 2); x.shadowColor = "#000"; x.shadowBlur = 46 * dpr; x.shadowOffsetX = ux * 20 * dpr; x.shadowOffsetY = uy * 20 * dpr; x.beginPath(); x.arc(cx, cy, inn + 12, 0, TAU); x.strokeStyle = "#2a2a2d"; x.lineWidth = 24; x.stroke(); x.restore(); x.beginPath(); x.arc(cx, cy, inn, 0, TAU); x.strokeStyle = "rgba(255,243,226,.16)"; x.lineWidth = 1; x.stroke(); }
    return { r0, r1, inn };
  };
  K.minuteAt = (px, py, cx, cy, rot = 0) => { const a = Math.atan2(py - cy, px - cx) + Math.PI / 2 - rot; return ((((a % TAU) + TAU) % TAU) / TAU) * 1440; };
  K.taskAt = (px, py, o) => { const d = Math.hypot(px - o.cx, py - o.cy); if (d < o.r0 - 6 || d > o.r1 + 10) return null; const m = K.minuteAt(px, py, o.cx, o.cy, o.rot); return tasks.find((t) => m >= t.s - 8 && m <= t.e + 8) || null; };

  /* Grain field. show(fn) sends every grain to fn(i) = [x, y, z, light]. light 0..1 is graphite to warm white, 2 is ember. */
  K.field = (cv, n = 42000) => {
    const S = O.fit(cv), gl = cv.getContext("webgl2", { antialias: false, alpha: true, premultipliedAlpha: false });
    const pg = O.program(gl, `#version 300 es
in vec4 a; in vec4 b; in float r; uniform float m, t, dpr, spin, press, sr; uniform vec2 res, mouse, c; out float L;
void main(){
  float e = clamp(m * 1.55 - r * .55, 0., 1.); e = e * e * e * (e * (e * 6. - 15.) + 10.);
  vec3 p = mix(a.xyz, b.xyz, e); L = mix(a.w, b.w, e); float mid = sin(e * 3.14159);
  p += mid * vec3(sin(p.y * .013 + r * 9. + t), cos(p.x * .011 + r * 7. - t * .8), sin(p.x * .01 + r * 11.)) * (34. + 105. * r);
  if (spin > .001) { vec3 q = vec3(p.xy - c, p.z), n = q / sr; float w = sin(n.x * 3.1 + t * .9) * sin(n.y * 2.7 - t * .7) * sin(n.z * 3.3 + t * .6) + .5 * sin(n.y * 6. + t * 1.3 + n.x * 4.); vec3 g = q * (1. + .17 * w); float k = cos(t * .16), s = sin(t * .16); g = vec3(g.x * k + g.z * s, g.y, -g.x * s + g.z * k); float in_ = spin * step(length(q), sr * 1.25); L *= mix(1., clamp(.65 - g.z / sr * .62 + w * .55, .05, 1.5), in_); p = mix(p, vec3(g.xy + c, g.z), in_); }
  p.xy += vec2(sin(t * .7 + r * 40.), cos(t * .6 + r * 57.)) * 1.1;
  float k = 900. / (900. + p.z); vec2 s = c + (p.xy - c) * k, d = s - mouse; float q = length(d) + .01; s += d / q * press * 40. * exp(-q * q / 4200.);
  gl_Position = vec4(s.x / res.x * 2. - 1., 1. - s.y / res.y * 2., 0., 1.); gl_PointSize = dpr * (1.3 + min(L, 1.) * .8) * k; }`, `#version 300 es
precision highp float; in float L; out vec4 o; void main(){ float d = length(gl_PointCoord - .5), a = smoothstep(.5, .28, d); vec3 c = mix(vec3(.44,.43,.43), vec3(.97,.94,.89), clamp(L, 0., 1.)); c = mix(c, vec3(1.,.52,.27), smoothstep(1.35, 1.8, L)); o = vec4(c, a * clamp(.2 + L * .66, 0., 1.)); }`);
    gl.useProgram(pg); const u = Object.fromEntries(["m", "t", "dpr", "res", "mouse", "c", "spin", "press", "sr"].map((k) => [k, gl.getUniformLocation(pg, k)])), A = new Float32Array(n * 4), B = new Float32Array(n * 4), rr = Float32Array.from({ length: n }, (_, i) => R(i, 9));
    const buf = (k, s, d) => { const b = gl.createBuffer(), l = gl.getAttribLocation(pg, k); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, 0, 0); return b; };
    for (let i = 0; i < n; i++) { const s = [R(i, 1) * S.w, R(i, 2) * S.h, (R(i, 3) - 0.5) * 300, 0.05]; A.set(s, i * 4); B.set(s, i * 4); }
    const bA = buf("a", 4, A), bB = buf("b", 4, B); buf("r", 1, rr); let m = 1, press = 0, spin = 0, mo = { x: -9999, y: -9999 };
    const F = { S, n, center: null, push: 1, sr: 200, spin: 0, speed: 1.8 };
    F.show = (fn, instant) => { for (let i = 0; i < n; i++) { let e = clamp(m * 1.55 - rr[i] * 0.55, 0, 1); e = e * e * e * (e * (e * 6 - 15) + 10); for (let j = 0; j < 4; j++) A[i * 4 + j] = mix(A[i * 4 + j], B[i * 4 + j], e); B.set(fn(i), i * 4); } m = O.reduced || instant ? 1 : 0; F.up(); };
    /* throw part of the field out of a rectangle, e.g. a card that dissolves */
    F.from = (r, share) => { for (let i = 0; i < n; i++) if (R(i, 21) < share) A.set([r.x + R(i, 22) * r.w, r.y + R(i, 23) * r.h, 0, 0.9], i * 4); m = O.reduced ? 1 : 0; F.up(); };
    /* carry settled grains from one rectangle to another without recomputing them, e.g. while a divider is dragged */
    F.move = (p, q) => { for (let i = 0; i < n; i++) { const x = B[i * 4], y = B[i * 4 + 1]; if (x < p.x - 60 || x > p.x + p.w + 60 || y < p.y - 60 || y > p.y + p.h + 60) continue; B[i * 4] = q.x + ((x - p.x) * q.w) / p.w; B[i * 4 + 1] = q.y + ((y - p.y) * q.h) / p.h; } A.set(B); m = 1; F.up(); };
    F.up = () => { gl.bindBuffer(gl.ARRAY_BUFFER, bA); gl.bufferData(gl.ARRAY_BUFFER, A, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, bB); gl.bufferData(gl.ARRAY_BUFFER, B, gl.DYNAMIC_DRAW); if (O.reduced) O.kick(); };
    F.track = (st) => st.addEventListener("pointermove", (e) => { const r = st.getBoundingClientRect(); mo = { x: e.clientX - r.left, y: e.clientY - r.top }; });
    F.tick = (t, dt) => { m = Math.min(1, m + dt / F.speed); press = O.to(press, mo.x > -999 ? F.push : 0, 3, dt); spin = O.to(spin, F.spin, 3, dt); const c = F.center || { x: S.w / 2, y: S.h / 2 };
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform1f(u.m, m); gl.uniform1f(u.t, t); gl.uniform1f(u.dpr, S.d); gl.uniform2f(u.res, S.w, S.h); gl.uniform2f(u.mouse, mo.x, mo.y); gl.uniform2f(u.c, c.x, c.y); gl.uniform1f(u.spin, spin); gl.uniform1f(u.press, press); gl.uniform1f(u.sr, F.sr); gl.drawArrays(gl.POINTS, 0, n); };
    return F;
  };

  /* Smooth relief per metric: h(u, v), u = 06:00..24:00, v = Mon..Sun */
  const GX = 109, GZ = 61, cache = {};
  K.relief = (mode) => {
    if (!cache[mode]) { const f = O.field[mode], days = Array.from({ length: 7 }, (_, d) => Array.from({ length: GX }, (_, i) => { let s = 0; for (let k = -4; k <= 4; k++) s += f(d, 6 + (i / (GX - 1)) * 18 + k * 0.22); return s / 9; })), g = (cache[mode] = new Float32Array(GX * GZ)); for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) { const d = (j / (GZ - 1)) * 6; let s = 0, w = 0; for (let k = 0; k < 7; k++) { const q = Math.exp(-((d - k) ** 2) / 0.24); s += q * days[k][i]; w += q; } g[j * GX + i] = s / w; } }
    const g = cache[mode]; return (u, v) => { const a = clamp(u, 0, 1) * (GX - 1), b = clamp(v, 0, 1) * (GZ - 1), i = Math.min(GX - 2, a | 0), j = Math.min(GZ - 2, b | 0), p = a - i, q = b - j; return mix(mix(g[j * GX + i], g[j * GX + i + 1], p), mix(g[(j + 1) * GX + i], g[(j + 1) * GX + i + 1], p), q); };
  };

  /* Grain diagrams. Each takes a rectangle and returns { at(i), labels, pos? } */
  const G = (K.g = {});
  G.mix = (...list) => { const sum = list.reduce((a, l) => a + l[0], 0); let c = 0; const cut = list.map((l) => (c += l[0] / sum)); return { at: (i) => { const q = R(i, 31); return list[Math.max(0, cut.findIndex((v) => q <= v))][1].at(i); }, labels: list.flatMap((l) => l[1].labels || []) }; };
  /* quiet orbit of spare grains, keeps small diagrams from turning solid */
  G.halo = (cx, cy, a, b) => ({ at: (i) => { const q = R(i, 14) * TAU, d = mix(a, b, Math.sqrt(R(i, 15))) + Math.sin(q * 3 + 1) * (b - a) * 0.18; return [cx + Math.cos(q) * d, cy + Math.sin(q) * d, 0, 0.1 + 0.32 * R(i, 16) ** 3]; } });
  G.sphere = (r, k = 0.42) => { const rad = Math.min(r.w, r.h) * k, cx = r.x + r.w / 2, cy = r.y + r.h / 2; return { rad, cx, cy, at: (i) => { const y = 1 - 2 * R(i, 11), q = Math.sqrt(1 - y * y), a = R(i, 12) * TAU, f = i % 5 ? 1 : 0.3 + 0.6 * R(i, 2); return [cx + Math.cos(a) * q * rad * f, cy + y * rad * f, Math.sin(a) * q * rad * f, i % 5 ? 0.8 : 0.4]; } }; };
  G.energy = (r, { from = 6, to = 23, labels = true, day = 1 } = {}) => { const n = Math.round(clamp(r.w / 16, 24, 72)), e = (h) => O.field.energy(day, h) / 0.92, top = Array.from({ length: n }, (_, c) => e(from + (c / n) * (to - from)) + 0.05), sum = top.reduce((a, b) => a + b); let q = 0; const cdf = top.map((v) => (q += v / sum)), base = r.y + r.h, X = (m) => r.x + ((m / 60 - from) / (to - from)) * r.w;
    return { at: (i) => { const u = R(i, 1), c = Math.max(0, cdf.findIndex((v) => v >= u)), m = (from + (c / n) * (to - from)) * 60, t = tasks.find((k) => m + 8 >= k.s && m + 8 < k.e), past = m < O.now; return [r.x + (c / n) * r.w + R(i, 3) * (r.w / n) * 0.66, base - Math.pow(R(i, 2), 0.8) * top[c] * r.h * 0.95, (R(i, 4) - 0.5) * 20, t ? (t === O.current ? 2 : past ? 0.5 : 1) : past ? 0.16 : 0.3]; },
      labels: labels ? [6, 9, 12, 15, 18, 21].map((h) => [X(h * 60) + 6, base + 10, O.clock(h * 60)]).concat([O.current, ...O.next].filter(Boolean).map((t) => [X((t.s + t.e) / 2), base - (Math.max(e(t.s / 60), e((t.s + t.e) / 120), e(t.e / 60)) + 0.05) * r.h * 0.95 - 28, t.short, 1])) : [] }; };
  G.money = (r, { labels = true } = {}) => { const cum = M.daily.reduce((a, v) => (a.push(a.at(-1) + v), a), [0]), at = (d) => { const k = Math.floor(d); return d >= 22 ? mix(M.spent, M.budget * 0.985, (d - 22) / 9) : mix(cum[k], cum[k + 1], d - k); }, base = r.y + r.h, X = (d) => r.x + (d / 31) * r.w, Y = (v) => base - (v / M.budget) * r.h, th = Math.max(2.5, r.h * 0.016);
    return { at: (i) => { const g = i % 10, d = R(i, 1) * 31, e = R(i, 1) * 22; if (g < 4) return [X(e), Y(at(e)) + (R(i, 2) - 0.5) * th, 0, e > 21 ? 2 : 1.1]; if (g < 8) return [X(e), mix(base, Y(at(e)), Math.pow(R(i, 2), 0.6)), (R(i, 3) - 0.5) * 40, 0.24 + 0.2 * R(i, 5)]; if (g === 8) { const f = 22 + R(i, 1) * 9; return [X(f), Y(at(f)) + (R(i, 2) - 0.5) * r.h * 0.13 * ((f - 21) / 9), 0, 0.36]; } return [X(d), Y((M.budget * d) / 31) + (R(i, 2) - 0.5) * 2, 0, 0.36]; },
      labels: labels ? [[X(1), base + 10, "1 Dec"], [X(22), base + 10, "Today", 1], [X(30.4), base + 10, "31 Dec"], [X(22) + 58, Y(M.spent) + 12, O.eur(M.spent) + " spent", 1], [X(10), Y(M.budget * 0.33) - 34, "Plan"]] : [] }; };
  G.heat = (r, mode = "focus", { day = -1, labels = true } = {}) => { const cw = r.w / 18, ch = r.h / 7, pos = (d, h) => [r.x + (h - 6) * cw, r.y + (d + 0.5) * ch], f = K.relief(mode); return { pos, at: (i) => { let d = 0, c = 0, v = 0; for (let k = 0; k < 7; k++) { d = (R(i, 40 + k) * 7) | 0; c = (R(i, 50 + k) * 18) | 0; v = f((c + 0.5) / 18, d / 6); if (R(i, 60 + k) < 0.1 + v) break; } return [r.x + (c + 0.08 + R(i, 2) * 0.84) * cw, r.y + (d + 0.1 + R(i, 3) * 0.8) * ch, 0, 0.24 + v * (day < 0 || day === d ? 1.1 : 0.6)]; }, labels: labels ? O.week.map((n, d) => [r.x - 26, r.y + (d + 0.5) * ch - 10, n, d === (day < 0 ? 1 : day)]).concat([6, 9, 12, 15, 18, 21].map((h) => [r.x + (h - 6) * cw + 4, r.y + r.h + 9, O.clock(h * 60)])) : [] }; };
  /* Fixed-camera landscape. Monday is in front; hidden slopes are culled so ridges stay readable. */
  G.terrain = (r, mode = "focus", { day = -1, labels = true } = {}) => { const f = K.relief(mode), k = (v) => 1 - 0.3 * v, P = (u, v) => [r.x + r.w / 2 + (u - 0.5) * r.w * k(v), r.y + r.h * (0.97 - 0.52 * v) - f(u, v) * r.h * 0.56 * (1 - 0.2 * v)], seen = (u, v) => { const [x, y] = P(u, v), n = (x - r.x - r.w / 2) / r.w; for (let q = v - 0.045; q >= 0; q -= 0.045) { const w = n / k(q) + 0.5; if (w >= 0 && w <= 1 && P(w, q)[1] < y - 1) return false; } return true; };
    return { pos: (d, h) => P((h - 6) / 18, d / 6), at: (i) => { let u, v, line; for (let q = 0; q < 6; q++) { line = i % 4 === 0; u = R(i, 1 + q * 3); v = line ? ((R(i, 2 + q * 3) * 7) | 0) / 6 : R(i, 2 + q * 3); if (seen(u, v)) break; if (q === 5) return [r.x + R(i, 3) * r.w, r.y + r.h * 0.97 + R(i, 4) * 14, 0, 0.04]; } const [x, y] = P(u, v), h = f(u, v), sl = f(u - 0.012, v) - h, c = h > 0.07 && (h * 11) % 1 < 0.16, on = day < 0 || Math.abs(v - day / 6) < 0.012, past = day < 0 && line && Math.round(v * 6) === 1; return [x, y, 0, (line ? (day >= 0 && on ? 1.25 : past ? 1.1 : 0.6) : c ? 0.75 : 0.3 + clamp(-sl * 9, 0, 0.6)) * (0.62 + h * 0.6)]; },
      labels: labels ? O.week.map((n, d) => { const p = P(1, d / 6); return [p[0] + 26, p[1] - 10, n, d === (day < 0 ? 1 : day)]; }).concat([6, 9, 12, 15, 18, 21].map((h) => [P((h - 6) / 18, 0)[0] + 4, r.y + r.h + 8, O.clock(h * 60)])) : [] }; };
  G.ridge = (r, mode, day, { labels = true } = {}) => { const f = K.relief(mode), X = (h) => r.x + ((h - 6) / 18) * r.w, Y = (h) => r.y + r.h - f((h - 6) / 18, day / 6) * r.h * 0.92; return { pos: (d, h) => [X(h), Y(h)], at: (i) => { const h = 6 + R(i, 1) * 18, g = i % 10, t = day === 1 && tasks.find((k) => h * 60 >= k.s && h * 60 < k.e), y = Y(h); if (g < 4) return [X(h), y + (R(i, 2) - 0.5) * 4, 0, 1.1]; if (g === 9) { const d = (R(i, 7) * 7) | 0; return [X(h), r.y + r.h - f((h - 6) / 18, d / 6) * r.h * 0.92, 60, 0.26]; } return [X(h), mix(r.y + r.h, y, Math.pow(R(i, 2), 0.6)), 0, t ? (t === O.current ? 2 : 0.85) : 0.24]; }, labels: labels ? [6, 9, 12, 15, 18, 21].map((h) => [X(h) + 4, r.y + r.h + 9, O.clock(h * 60)]) : [] }; };
  G.text = (r, str, L = 1) => { const c = document.createElement("canvas"), W = 1000, H = 260; c.width = W; c.height = H; const x = c.getContext("2d", { willReadFrequently: true }); x.font = "300 230px Outfit"; const tw = x.measureText(str).width, s = Math.min(1, 980 / tw); x.font = `300 ${230 * s}px Outfit`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(str, W / 2, 138); const d = x.getImageData(0, 0, W, H).data, p = []; for (let y = 0; y < H; y += 2) for (let q = 0; q < W; q += 2) if (d[(y * W + q) * 4 + 3] > 120) p.push([q - W / 2, y - 130]); const k = Math.min(r.w / Math.min(1000, tw * s), r.h / 175); return { at: (i) => { const v = p[(R(i, 1) * p.length) | 0], dust = i % 11 === 0; return dust ? [r.x + r.w / 2 + v[0] * k * 1.06 + (R(i, 2) - 0.5) * 90 * k, r.y + r.h / 2 + v[1] * k + (R(i, 3) - 0.5) * 130 * k, 0, 0.16] : [r.x + r.w / 2 + (v[0] + R(i, 2) * 2) * k, r.y + r.h / 2 + (v[1] + R(i, 3) * 2) * k, (R(i, 4) - 0.5) * 8, L]; } }; };
  G.wheel = (r) => { const cx = r.x + r.w / 2, cy = r.y + r.h / 2, q = Math.min(r.w, r.h) / 2, P = (a, d) => [cx + Math.cos(a) * d, cy + Math.sin(a) * d, 0]; const tot = tasks.reduce((a, t) => a + t.e - t.s, 0); return { at: (i) => { const g = i % 10; if (g < 2) { const n = (R(i, 1) * 96) | 0; return [...P(K.angle(n * 15), q * (n % 12 ? 0.95 + 0.05 * R(i, 2) : 0.9 + 0.1 * R(i, 2))), n % 12 ? 0.35 : 1]; } if (g < 4) return [...P(R(i, 1) * TAU, q * (R(i, 5) < 0.5 ? 0.62 : 0.86) + (R(i, 2) - 0.5) * 2), 0.3]; let w = R(i, 1) * tot, t = tasks[0]; for (t of tasks) { if (w < t.e - t.s) break; w -= t.e - t.s; } return [...P(K.angle(t.s + w), q * Math.sqrt(mix(0.65 ** 2, 0.83 ** 2, R(i, 2)))), t === O.current ? 2 : t.done ? 0.26 : 0.95]; }, labels: [[cx, cy - q - 26, "00:00"], [cx + q + 26, cy - 10, "06:00"], [cx, cy + q + 7, "12:00"], [cx - q - 26, cy - 10, "18:00"]] }; };
  G.ring = (r, p) => { const cx = r.x + r.w / 2, cy = r.y + r.h / 2, q = Math.min(r.w, r.h) / 2; return { at: (i) => { const a = R(i, 1), d = q * (0.86 + 0.14 * R(i, 2)); return [cx + Math.cos(a * TAU - Math.PI / 2) * d, cy + Math.sin(a * TAU - Math.PI / 2) * d, 0, a < p ? 1 : 0.14]; } }; };
  G.goals = (r) => { const n = O.goals.length; return { at: (i) => { const g = i % n, u = R(i, 1), p = O.goals[g].p, on = i % 5 ? u * p : p + u * (1 - p), y = r.y + ((g + 0.62) / n) * r.h; return [r.x + on * r.w, y + (R(i, 2) - 0.5) * (i % 5 ? 4 + 20 * (on / p) ** 3 : 2), (R(i, 3) - 0.5) * 16, i % 5 ? 0.35 + 0.75 * (on / p) : 0.22]; }, labels: O.goals.flatMap((g, k) => [[r.x + g.p * r.w, r.y + ((k + 0.62) / n) * r.h + 16, Math.round(g.p * 100) + "%", 1]]) }; };
})();
