/* The shared components the MVP list asks for and the approved set does not have. IDs start with CC. See components.html */
(function () {
  const { $, $$, ic, clamp, mix, clock, dur } = O,
    { esc, c, g } = P,
    E = X.E,
    R = K.R,
    TAU = Math.PI * 2,
    C = (window.C3 = {}),
    pad = (n) => String(n).padStart(2, "0"),
    still = () => O.reduced && O.kick();
  C.hm = (m) => `${pad(Math.floor((((m % 1440) + 1440) % 1440) / 60))}:${pad(m % 60)}`;
  C.pc = (x) => (x == null ? "Not measured" : Math.round(x * 100) + "%");
  C.eur = (v) => "€" + Math.round(v).toLocaleString("en-GB");
  C.h = (m) => dur(Math.round(m));
  /* typed time: 9, 930, 9:30, 21.15 */
  C.parse = (s) => {
    const m = String(s).match(/^\s*(\d{1,2})[:. ]?(\d{2})?\s*$/);
    return m && +m[1] < 24 && +(m[2] || 0) < 60 ? +m[1] * 60 + +(m[2] || 0) : null;
  };

  /* ---------- grain. Six textures, so a category can be told apart without colour ---------- */
  const tex = (k, o, x0, y0, u, i) => {
    const x = o.x - x0,
      y = o.y - y0;
    if (k === 0) o.y = y0 + Math.round(y / 6) * 6;
    if (k === 1) o.y = y0 + Math.round(y / 9) * 9 + Math.sin(x * 0.22) * 2.6;
    if (k === 2) {
      const a = u * TAU, r = 2.6 * Math.sqrt(R(i, 61));
      o.x = x0 + Math.round(x / 10) * 10 + Math.cos(a) * r;
      o.y = y0 + Math.round(y / 10) * 10 + Math.sin(a) * r;
    }
    if (k === 3) o.x = x0 + Math.round((x + y) / 8) * 8 - y;
    if (k === 4) { o.x = x0 + Math.round(x / 6) * 6; o.y = y0 + Math.round(y / 6) * 6; }
    if (k === 5) o.x = x0 + Math.round(x / 5) * 5;
  };
  C.tex = tex;
  const inside = (o, l) => o.x >= l.x && o.x <= l.x + l.w && o.y >= l.y && o.y <= l.y + l.h;
  Object.assign(P.shape, {
    /* a filled part of a rectangle with the texture p */
    tex: (o, l, a, b, q, i) => {
      o.x = l.x + a * l.w * l.v; o.y = l.y + b * l.h;
      tex(l.p ? l.p[0] : 9, o, l.x, l.y, q, i);
      o.b = inside(o, l) ? l.b * (0.65 + 0.35 * q) : 0;
    },
    /* one upright bar of up to six parts. p: parts, v: full height */
    stack: (o, l, a, b, q, i) => {
      const s = l.p.reduce((x, y) => x + y, 0) || 1;
      let t = b * s, k = 0, y0 = 0;
      while (k < l.p.length - 1 && t > l.p[k]) { t -= l.p[k]; y0 += l.p[k]; k++; }
      const H = l.h * l.v, y1 = l.y + l.h - (y0 / s) * H, h = (l.p[k] / s) * H;
      o.x = l.x + a * l.w; o.y = y1 - (t / s) * H;
      const top = i % 9 === 0;
      if (top) { o.y = y1 - h + 0.8; o.b = 0.95; } else { tex(k, o, l.x, l.y, q, i); o.b = o.x > l.x + l.w || o.y > y1 || o.y < y1 - h ? 0 : l.b * (0.6 + 0.4 * q); }
    },
    /* part of a circle. p: from, to (0 to 1, clockwise from the top), inner and outer radius, texture */
    arc: (o, l, a, b, q, i) => {
      const [f, t, r0, r1, k = 9] = l.p, r = Math.min(l.w, l.h) / 2, an = (f + a * (t - f)) * TAU - TAU / 4, ed = i % 6 === 0;
      let d = mix(r0, r1, ed ? 1 : b) * r, n = an;
      if (!ed && k < 6) { const z = { x: an * r, y: d }; tex(k, z, 0, 0, q, i); n = z.x / r; d = z.y; if (d > r1 * r || d < r0 * r) { o.b = 0; return; } }
      o.x = l.x + l.w / 2 + Math.cos(n) * d; o.y = l.y + l.h / 2 + Math.sin(n) * d;
      o.b = ed ? Math.min(1, l.b * 1.5 + 0.06) : l.b * (0.55 + 0.45 * q);
    },
    /* cells. p: values row by row, v: number of columns. A dark cell is a small value, an empty one is not measured (-1) */
    heat: (o, l, a, b, q, i) => {
      const n = l.p.length, k = Math.floor(R(i, 44) * n), cols = l.v, rows = Math.ceil(n / cols), w = l.w / cols, h = l.h / rows, v = l.p[k];
      o.x = l.x + ((k % cols) + 0.1 + a * 0.8) * w; o.y = l.y + (Math.floor(k / cols) + 0.1 + b * 0.8) * h;
      o.b = v < 0 ? 0 : q < 0.12 + v * 0.95 ? l.b * (0.25 + v * 0.75) : 0;
    },
    /* six axes. p: six values */
    radar: (o, l, a, b, q, i) => {
      const n = l.p.length, u = a * n, k = Math.floor(u) % n, f = u - Math.floor(u), r = Math.min(l.w, l.h) / 2, P0 = (j) => { const t = (j / n) * TAU - TAU / 4; return [Math.cos(t) * l.p[j % n] * r, Math.sin(t) * l.p[j % n] * r]; };
      const [x0, y0] = P0(k), [x1, y1] = P0((k + 1) % n), e = i % 5 < 2 ? 1 : Math.sqrt(b);
      o.x = l.x + l.w / 2 + mix(x0, x1, f) * e; o.y = l.y + l.h / 2 + mix(y0, y1, f) * e;
      o.b = i % 5 < 2 ? 0.95 * l.b + 0.1 : l.b * 0.4 * q;
    },
    /* line without sand under it */
    curve: (o, l, a, b, q, i) => {
      const n = l.p.length - 1, u = a * n, k = Math.min(n - 1, u | 0);
      o.x = l.x + a * l.w; o.y = l.y + l.h - mix(l.p[k], l.p[k + 1], u - k) * l.h + (b - 0.5) * 1.8; o.b = l.b;
    },
    /* the noise of something nobody wrote down */
    noise: (o, l, a, b, q) => { o.x = l.x + a * l.w; o.y = l.y + b * l.h; o.b = l.b * q * 0.55; },
    /* small sound bars */
    voice: (o, l, a, b, q, i, t) => {
      const n = Math.max(8, Math.floor(l.w / 6)), k = Math.floor(a * n), h = (0.15 + 0.85 * Math.abs(Math.sin(k * 1.7 + l.s) * Math.sin(k * 0.43 + 1 + l.s))) * (k / n < l.v ? 1 : 0.55);
      o.x = l.x + ((k + 0.3 + q * 0.35) / n) * l.w; o.y = l.y + l.h / 2 + (b - 0.5) * h * l.h; o.b = k / n < l.v ? 0.95 : 0.3; o.e = 0;
    },
  });
  /* category mark */
  C.sw = (k, st = "") => (k == null ? `<span class="cs" style="${st}">${ic("circle")}</span>` : `<span class="cs" style="${st}">${g("tex", 1, { n: 0.45, b: 0.45, p: k, st: "position:absolute;inset:1px" })}${ic(L.cats[k].ic)}</span>`);
  C.cat = (k) => (k == null ? "No category" : L.cats[k].n);

  /* ---------- floating: popover CC-01, dialog CC-02 ---------- */
  P.pop = (at, html, { w = 360, on, shut } = {}) => {
    P.unpop && P.unpop();
    const back = document.activeElement, m = E("div", "po", $(".app"), html), r = at.getBoundingClientRect ? at.getBoundingClientRect() : { left: at.x, right: at.x, top: at.y, bottom: at.y };
    m.dataset.keep = 1; m.setAttribute("role", "dialog"); m.style.width = w + "px";
    const out = (e) => { if (!m.contains(e.target) && !e.target.closest(".a-mn")) P.unpop(); },
      key = (e) => { if (e.key === "Escape" && !$(".a-mn")) { e.stopPropagation(); P.unpop(1); } };
    P.unpop = (f) => { P.unpop = null; m.remove(); at.setAttribute && at.setAttribute("aria-expanded", "false"); removeEventListener("pointerdown", out, true); removeEventListener("keydown", key, true); shut && shut(); f && back && back.isConnected && back.focus({ preventScroll: true }); };
    on && on(m); Z.wire(m); P.live(m, 1500, { part: 0 });
    at.setAttribute && at.setAttribute("aria-expanded", "true");
    const h = m.offsetHeight; m.style.left = clamp(r.left, 12, innerWidth - w - 12) + "px";
    m.style.top = (r.bottom + 8 + h < innerHeight - 40 ? r.bottom + 8 : r.top - 8 - h > 10 ? r.top - 8 - h : Math.max(12, innerHeight - 46 - h)) + "px";
    setTimeout(() => addEventListener("pointerdown", out, true)); addEventListener("keydown", key, true);
    const f = $("input:not([type=hidden]),button", m); f && f.focus({ preventScroll: true });
    return m;
  };
  /* yes and no name what they do. Harmful ones have to be held */
  P.ask = (title, text, { yes, icon = "check", no = "Leave it", hold, body = "", w = 560, on, act } = {}) => {
    const back = document.activeElement, o = E("div", "dg", $(".app"), `<div role="dialog" aria-modal="true" aria-label="${esc(title)}" style="--w:${w}px"><h2 class="a-t" style="font-size:27px">${title}</h2>${text ? `<p style="font-size:16.5px;text-wrap:pretty">${text}</p>` : ""}<div class="bd">${body}</div><div class="rw" style="justify-content:flex-end;margin-top:6px">${c(no, "", "data-no")}${yes ? P.b(yes, icon, `data-yes ${hold ? `data-hold="Keep holding"` : ""}`, hold ? "hd" : "pp") : ""}</div></div>`), d = o.firstChild;
    const shut = () => { o.remove(); removeEventListener("keydown", key, true); back && back.isConnected && back.focus({ preventScroll: true }); },
      key = (e) => {
        if (e.key === "Escape" && !$(".a-mn") && !P.unpop) { e.stopPropagation(); shut(); }
        if (e.key === "Tab") { const f = $$("button,input,textarea,[tabindex='0']", d).filter((x) => x.offsetParent && !x.disabled), a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
      };
    addEventListener("keydown", key, true); on && on(d, shut); Z.wire(d); P.live(d, 1400, { part: 0 });
    $("[data-no]", d).onclick = shut;
    const y = $("[data-yes]", d), go = () => { if (act && act(d) === false) return; shut(); };
    if (y) {
      if (hold) { let t0 = 0; const st = () => { clearTimeout(t0); t0 = 0; y.style.setProperty("--p", 0); y.classList.remove("shk"); }; const beg = () => { if (t0) return; y.classList.add("shk"); y.style.setProperty("transition", "none"); const s = performance.now(), run = () => { if (!t0) return; const u = (performance.now() - s) / 900; y.style.setProperty("--p", Math.min(1, u)); u < 1 ? (t0 = setTimeout(run, 16)) : (st(), go()); }; t0 = setTimeout(run, 16); }; y.onpointerdown = beg; ["pointerup", "pointerleave", "pointercancel"].forEach((n) => y.addEventListener(n, st)); y.addEventListener("keydown", (e) => { if (/^(Enter| )$/.test(e.key)) { e.preventDefault(); beg(); } }); y.addEventListener("keyup", st); }
      else y.onclick = go;
    }
    (y || $("[data-no]", d)).focus({ preventScroll: true });
    return { el: d, shut };
  };

  /* ---------- pickers ---------- */
  const DAY = (n) => new Date(Date.UTC(2026, 11, 22 + n)), wd = (n) => (DAY(n).getUTCDay() + 6) % 7;
  C.day = (n) => (n === 0 ? "Today" : n === 1 ? "Tomorrow" : n === -1 ? "Yesterday" : `${D.days[wd(n)]} ${P.date(n)}`);
  /* CC-03. days count from today. range: v = [from, to] */
  C.date = (host, { v = 0, range, on, quick = true } = {}) => {
    let mo = 0, a = range ? v[0] : v, z = range ? v[1] : v, step = 0, hov = null;
    const QK = range ? [["This week", [-1, 5]], ["Next week", [6, 12]], ["Last 30 days", [-30, 0]], ["Until New Year", [0, 9]]] : [["Today", 0], ["Tomorrow", 1], ["Saturday", 4], ["Next Monday", 6], ["In two weeks", 14], ["No day", null]];
    const draw = () => {
      const f = new Date(Date.UTC(2026, 11 + mo, 1)), off = Math.round((f - DAY(0)) / 864e5), lead = wd(off), n = new Date(Date.UTC(2026, 12 + mo, 0)).getUTCDate(), rows = Math.ceil((lead + n) / 7);
      host.innerHTML = `<div class="rw sb" style="margin-bottom:8px">${c("", "left", 'data-m="-1" aria-label="Month before"')}<b class="hi" style="font-weight:400;font-size:16.5px">${f.toLocaleString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })}</b>${c("", "right", 'data-m="1" aria-label="Next month"')}</div><div class="cal" role="grid">${D.days.map((d) => `<span>${d}</span>`).join("")}${[...Array(rows * 7)].map((_, i) => { const d = off - lead + i, lo = a == null ? 1e9 : Math.min(a, step ? hov ?? a : z), hi = a == null ? -1e9 : Math.max(a, step ? hov ?? a : z); return `<button data-d="${d}" class="${i < lead || i >= lead + n ? "out" : ""} ${d === 0 ? "td" : ""} ${range && d > lo && d < hi ? "in" : ""} ${d === lo || d === hi ? "a" : ""}" aria-label="${C.day(d)}">${DAY(d).getUTCDate()}</button>`; }).join("")}</div>${quick ? `<div class="rw wr g8" style="margin-top:12px">${QK.map((q, i) => c(q[0], "", `data-q="${i}"`)).join("")}</div>` : ""}${range ? `<p class="sm" style="margin-top:10px">${step ? "Now choose the last day" : `${P.date(Math.min(a, z))} to ${P.date(Math.max(a, z))}, ${Math.abs(z - a) + 1} days`}</p>` : ""}`;
      $$("[data-m]", host).forEach((b) => (b.onclick = () => { mo += +b.dataset.m; draw(); $(`[data-m="${b.dataset.m}"]`, host).focus(); }));
      $$("[data-d]", host).forEach((b) => {
        b.onclick = () => { const d = +b.dataset.d; if (!range) { a = z = d; draw(); on && on(d); } else if (!step) { a = d; z = d; step = 1; hov = d; draw(); } else { z = d; step = 0; if (z < a) [a, z] = [z, a]; draw(); on && on([a, z]); } $(`[data-d="${d}"]`, host)?.focus({ preventScroll: true }); };
        if (range) b.onpointerenter = () => { if (step && hov !== +b.dataset.d) { hov = +b.dataset.d; $$("[data-d]", host).forEach((x) => { const d = +x.dataset.d; x.classList.toggle("in", d > Math.min(a, hov) && d < Math.max(a, hov)); x.classList.toggle("a", d === a || d === hov); }); } };
        b.onkeydown = (e) => { const s = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!s) return; e.preventDefault(); const t = +b.dataset.d + s; let q = $(`[data-d="${t}"]`, host); if (!q) { mo += s > 0 ? 1 : -1; draw(); q = $(`[data-d="${t}"]`, host); } q && q.focus(); };
      });
      $$("[data-q]", host).forEach((b) => (b.onclick = () => { const q = QK[+b.dataset.q][1]; if (range) { [a, z] = q; step = 0; } else a = z = q; mo = 0; if (a != null) { const t = DAY(a); mo = (t.getUTCFullYear() - 2026) * 12 + t.getUTCMonth() - 11; } draw(); on && on(q); }));
    };
    draw();
  };
  /* a day as a ruler. One hand sets a time, two set a span */
  const ruler = (host, { v, two, on, step = 5, busy = [] }) => {
    host.className = "ru"; host.tabIndex = 0; host.setAttribute("role", "slider"); host.setAttribute("aria-label", two ? "From and until" : "Time");
    host.innerHTML = `${busy.map((b) => `<i style="position:absolute;top:0;bottom:26px;left:${b.s / 14.4}%;width:${(b.e - b.s) / 14.4}%;background:rgba(255,243,226,.07)" title="${esc(b.t)}"></i>`).join("")}${g("tex", 1, { n: 1.4, b: 0.75, p: 5, cls: "f", st: "position:absolute;top:0;bottom:26px" })}${g("line", 1, { n: 0.4, b: 0.35, st: "position:absolute;left:0;right:0;bottom:26px;height:2px" })}${[0, 6, 12, 18, 24].map((h) => `<span style="left:${clamp(h / 0.24, 4, 96)}%">${pad(h)}:00</span>`).join("")}<b></b>${two ? "<b></b>" : ""}`;
    const B = $$("b", host), f = $(".f", host); let k = 0;
    const up = (say) => { const a = two ? v[0] : 0, z = two ? v[1] : v; B[0].style.left = (two ? a : z) / 14.4 + "%"; if (two) B[1].style.left = z / 14.4 + "%"; f.style.left = a / 14.4 + "%"; f.style.width = (z - a) / 14.4 + "%"; host.setAttribute("aria-valuetext", two ? `${C.hm(a)} to ${C.hm(z)}` : C.hm(z)); host.setAttribute("aria-valuenow", z); say && on && on(v); still(); };
    const at = (e, first) => { const r = host.getBoundingClientRect(), m = clamp(Math.round((((e.clientX - r.left) / r.width) * 1440) / step) * step, 0, 1440 - (two ? 0 : step)); if (!two) v = m; else { if (first) k = Math.abs(m - v[0]) < Math.abs(m - v[1]) ? 0 : 1; v = [...v]; v[k] = k ? Math.max(m, v[0] + step) : Math.min(m, v[1] - step); } up(1); };
    let d = 0; host.onpointerdown = (e) => { d = 1; host.setPointerCapture(e.pointerId); at(e, 1); }; host.onpointermove = (e) => d && at(e); host.onpointerup = host.onpointercancel = () => (d = 0);
    host.onkeydown = (e) => { const s = { ArrowLeft: -step, ArrowRight: step, ArrowUp: 60, ArrowDown: -60 }[e.key]; if (!s) return; e.preventDefault(); if (!two) v = clamp(v + s, 0, 1435); else { const i = e.shiftKey ? 0 : 1; v = [...v]; v[i] = i ? clamp(v[1] + s, v[0] + step, 1440) : clamp(v[0] + s, 0, v[1] - step); } up(1); };
    up(); return { set: (x) => { v = x; up(); } };
  };
  C.ruler = ruler;
  /* CC-04 */
  C.time = (host, { v = 960, on, busy } = {}) => {
    host.innerHTML = `<div class="rw g14" style="margin-bottom:12px"><input class="a-w tv" style="width:118px;font-size:25px;font-weight:300;text-align:center" aria-label="Type a time" /><span class="sm gro">Type it, or pull the line</span></div><div class="rl"></div><div class="rw wr g8" style="margin-top:12px">${[["Now", 860], ["After lunch", 780], ["16:00", 960], ["Evening", 1140], ["21:00", 1260]].map(([n, m]) => c(n, "", `data-t="${m}"`)).join("")}</div>`;
    const i = $(".tv", host), r = ruler($(".rl", host), { v, busy, on: (x) => { v = x; i.value = C.hm(v); on && on(v); } }); i.value = C.hm(v);
    const set = (m) => { v = m; r.set(m); i.value = C.hm(m); on && on(m); };
    i.onchange = () => { const m = C.parse(i.value); m == null ? ((i.value = C.hm(v)), O.toast("Write a time like 9:30")) : set(m); }; i.onkeydown = (e) => e.key === "Enter" && i.onchange();
    $$("[data-t]", host).forEach((b) => (b.onclick = () => set(+b.dataset.t)));
  };
  /* CC-05. Start, length and end always agree */
  C.dur = (host, { v = 45, from = 960, on } = {}) => {
    const T = [5, 10, 15, 25, 45, 60, 90, 120, 180];
    const draw = () => {
      host.innerHTML = `<div class="rw sb" style="margin-bottom:12px"><b class="md">${dur(v)}</b><span class="a-m">${C.hm(from)} to ${C.hm(from + v)}</span></div><div class="rw wr g8">${T.map((t) => `<button class="a-c" data-l="${t}" aria-pressed="${t === v}" style="position:relative;padding:0 12px 6px">${dur(t)}</button>`).join("")}</div><div class="rw g8" style="margin-top:12px"><input class="a-w" data-s aria-label="Start" value="${C.hm(from)}" style="text-align:center" /><span class="sm">to</span><input class="a-w" data-e aria-label="End" value="${C.hm(from + v)}" style="text-align:center" /></div>`;
      $$("[data-l]", host).forEach((b) => (b.onclick = () => { v = +b.dataset.l; draw(); on && on(v, from); $(`[data-l="${v}"]`, host).focus(); }));
      $(":not(i)[data-s]", host).onchange = (e) => { const m = C.parse(e.target.value); if (m != null) from = m; draw(); on && on(v, from); };
      $(":not(i)[data-e]", host).onchange = (e) => { const m = C.parse(e.target.value); if (m != null) v = m > from ? m - from : m + 1440 - from; draw(); on && on(v, from); };
    };
    draw();
  };
  /* CC-06. A sentence and the days it hits. Press a day to leave it out */
  C.rec = (host, { v = {}, on } = {}) => {
    const s = Object.assign({ n: 1, u: "week", days: [6], mode: "day", end: "without an end", skip: [], anchor: "date" }, v), U = ["day", "week", "month", "year"];
    const hits = (d) => { const w = wd(d), wk = Math.floor((d + 1) / 7), dt = DAY(d); if (d < 0) return false; if (s.u === "day") return d % s.n === 0; if (s.u === "week") return s.days.includes(w) && wk % s.n === 0; if (s.u === "month") return s.mode === "day" ? dt.getUTCDate() === 22 : w === 1 && dt.getUTCDate() > 21 && dt.getUTCDate() < 29; return dt.getUTCDate() === 22 && dt.getUTCMonth() === 11; };
    C.recsay = (q = s) => `Every ${q.n > 1 ? q.n + " " + q.u + "s" : q.u}${q.u === "week" ? " on " + q.days.map((d) => D.days[d]).join(", ") : q.u === "month" ? (q.mode === "day" ? " on the 22nd" : " on the fourth Tuesday") : q.u === "year" ? " on 22 December" : ""}`;
    const draw = () => {
      host.innerHTML = `<p style="font-weight:250;font-size:25px;line-height:1.4;letter-spacing:-.02em;color:var(--tx)">Every <button class="wd0" data-w="n">${s.n}</button> <button class="wd0" data-w="u">${s.n > 1 ? s.u + "s" : s.u}</button>${s.u === "month" ? ` on <button class="wd0" data-w="mode">${s.mode === "day" ? "the 22nd" : "the fourth Tuesday"}</button>` : ""}, <button class="wd0" data-w="end">${s.end}</button>.</p>${s.u === "week" ? `<div class="rw g4" style="margin-top:12px">${D.days.map((d, i) => `<button class="a-c gro" data-wd="${i}" aria-pressed="${s.days.includes(i)}" style="padding:0;justify-content:center">${d}</button>`).join("")}</div>` : ""}<div class="cal" style="margin-top:14px;gap:2px">${[...Array(42)].map((_, i) => { const d = i - 1, h = hits(d), sk = s.skip.includes(d); return `<button data-x="${d}" ${h ? "" : "tabindex=-1"} class="${d === 0 ? "td" : ""}" style="height:30px;font-size:14px;${h ? "color:#fff" : "color:#64625d"};${sk ? "text-decoration:line-through;opacity:.6" : ""}" aria-label="${C.day(d)}${h ? (sk ? ", left out" : ", rings") : ""}">${h && !sk ? g("blob", 1, { n: 0.7, b: 0.5, st: "position:absolute;inset:0;margin:auto;width:28px;height:28px" }) : ""}<span style="position:relative;z-index:2;text-shadow:0 0 4px #111,0 0 4px #111">${DAY(d).getUTCDate()}</span></button>`; }).join("")}</div><p class="sm" style="margin-top:8px">${s.skip.length ? `${s.skip.length} left out. ` : ""}Press a marked day to leave it out.</p>`;
      const M = { n: [1, 2, 3, 4, 6].map((n) => [String(n)]), u: U.map((u) => [u]), mode: [["the 22nd"], ["the fourth Tuesday"]], end: [["without an end"], ["until 31 January"], ["10 times"]] };
      $$("[data-w]", host).forEach((b) => (b.onclick = () => P.menu(b, M[b.dataset.w], (i, x) => { const k = b.dataset.w; s[k] = k === "n" ? +x : k === "mode" ? (i ? "nth" : "day") : x; draw(); on && on(s); })));
      $$("[data-wd]", host).forEach((b) => (b.onclick = () => { const d = +b.dataset.wd; s.days = s.days.includes(d) ? (s.days.length > 1 ? s.days.filter((x) => x !== d) : s.days) : [...s.days, d].sort(); draw(); on && on(s); $(`[data-wd="${d}"]`, host).focus(); }));
      $$("[data-x]", host).forEach((b) => (b.onclick = () => { const d = +b.dataset.x; if (!hits(d)) return; s.skip = s.skip.includes(d) ? s.skip.filter((x) => x !== d) : [...s.skip, d]; draw(); on && on(s); $(`[data-x="${d}"]`, host).focus(); }));
      still();
    };
    draw();
  };
  /* CC-07. Six roots, the chosen one opens its own */
  C.cats = (host, { v = null, sub = null, on } = {}) => {
    const draw = () => {
      host.innerHTML = `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px">${L.cats.map((k) => `<button class="k ${v === k.id ? "on" : "q"}" data-k="${k.id}" aria-pressed="${v === k.id}" style="height:86px;overflow:hidden;padding:10px 12px">${g("tex", 1, { n: 1, b: v === k.id ? 0.62 : 0.3, p: k.id, st: "position:absolute;inset:34px 0 0" })}<span class="rw g8" style="position:relative;z-index:2">${ic(k.ic)}${k.n}</span></button>`).join("")}</div>${v == null ? `<p class="sm" style="margin-top:10px">Not sorted yet. It still counts as effective, but in no category.</p>` : `<div class="rw wr g8" style="margin-top:10px">${L.cats[v].subs.map((s) => `<button class="a-c" data-s="${s}" aria-pressed="${sub === s}">${s}</button>`).join("")}${c("", "plus", 'data-n aria-label="New subcategory"')}</div>`}`;
      $$("[data-k]", host).forEach((b) => (b.onclick = () => { const k = +b.dataset.k; v = v === k ? null : k; sub = null; draw(); on && on(v, sub); $(`[data-k="${k}"]`, host).focus(); }));
      $$(":not(i)[data-s]", host).forEach((b) => (b.onclick = () => { sub = sub === b.dataset.s ? null : b.dataset.s; draw(); on && on(v, sub); }));
      const n = $(":not(i)[data-n]", host); if (n) n.onclick = () => { const i = E("input", "a-w"); i.placeholder = "Name"; i.setAttribute("aria-label", "Name of the subcategory"); i.style.cssText = "width:150px;min-height:44px"; n.replaceWith(i); i.focus(); i.onkeydown = (e) => { if (e.key === "Enter" && i.value.trim()) { L.cats[v].subs.push(esc(i.value.trim())); sub = i.value.trim(); draw(); on && on(v, sub); } }; };
      still();
    };
    draw();
  };
  /* CC-08. Everything that can be linked */
  C.pool = () => [...D.tasks.filter((t) => t.col !== "Gone").map((t) => ["Tasks", t.title, "tasks", t.project]), ...L.tree.map((p) => ["Projects", p.n, "folder", p.what]), ...L.goals.map((q) => ["Goals", q.n, "target", q.kind]), ...D.notes.map((n) => ["Notes", n.title, "notes", n.type])];
  C.link = (host, { v = [], on, kinds = ["All", "Tasks", "Projects", "Goals", "Notes"], many = true } = {}) => {
    let k = kinds[0], q = "";
    host.innerHTML = `<label class="fld">${ic("search")}<input aria-label="Search" placeholder="Find something to link" /></label><div class="rw g4 wr ks" style="margin:10px 0 6px"></div><div class="ls a-sc" style="height:236px" role="listbox" aria-label="Results"></div>`;
    const i = $("input", host), draw = () => {
      const l = C.pool().filter((p) => (k === "All" || p[0] === k) && p[1].toLowerCase().includes(q.toLowerCase())).sort((a, b) => v.includes(b[1]) - v.includes(a[1])).slice(0, 14);
      $(".ks", host).innerHTML = kinds.map((n) => `<button class="a-c" data-k="${n}" aria-pressed="${n === k}" style="padding:0 11px">${n}</button>`).join("");
      $(".ls", host).innerHTML = l.map((p) => `<button class="r2" role="option" aria-checked="${v.includes(p[1])}" data-n="${esc(p[1])}" style="min-height:50px;grid-template-columns:22px minmax(0,1fr) auto">${`<i class="ck">${ic("check")}</i>`}<span class="ell">${esc(p[1])}</span><em style="font-size:14px">${p[0].slice(0, -1)}</em></button>`).join("") || `<p class="a-m" style="padding:14px">Nothing with those words</p>`;
      $$("[data-k]", host).forEach((b) => (b.onclick = () => { k = b.dataset.k; draw(); }));
      $$(":not(i)[data-n]", host).forEach((b) => (b.onclick = () => { const n = b.dataset.n; v = v.includes(n) ? v.filter((x) => x !== n) : many ? [...v, n] : [n]; const s = $(".ls", host).scrollTop; draw(); $(".ls", host).scrollTop = s; on && on(v, n); }));
    };
    i.oninput = () => { q = i.value; draw(); }; draw();
  };
  /* CC-09 */
  C.tags = (host, { v = ["design", "grain"], all = ["design", "grain", "core", "sleep", "reading", "winter", "ask Ola"], on } = {}) => {
    const draw = (f) => {
      host.innerHTML = `<div class="fld">${v.map((t) => `<span class="tag">${esc(t)}<button data-x="${esc(t)}" aria-label="Remove ${esc(t)}">${ic("x")}</button></span>`).join("")}<input placeholder="${v.length ? "" : "Add a tag"}" aria-label="Add a tag" /></div><div class="rw wr g4 sg" style="margin-top:8px;min-height:44px"></div>`;
      const i = $("input", host), add = (t) => { t = t.trim(); if (t && !v.includes(t)) { v = [...v, t]; all.includes(t) || all.push(t); on && on(v); } draw(1); },
        sug = () => { const q = i.value.trim().toLowerCase(), l = all.filter((t) => !v.includes(t) && t.toLowerCase().includes(q)).slice(0, 4); $(".sg", host).innerHTML = l.map((t) => c(esc(t), "tag", `data-a="${esc(t)}"`)).join("") + (q && !all.includes(q) ? c(`New: ${esc(q)}`, "plus", `data-a="${esc(q)}"`) : ""); $$("[data-a]", host).forEach((b) => (b.onclick = () => add(b.dataset.a))); };
      i.oninput = sug; sug(); i.onkeydown = (e) => { if ((e.key === "Enter" || e.key === ",") && i.value.trim()) { e.preventDefault(); add(i.value); } if (e.key === "Backspace" && !i.value && v.length) { v = v.slice(0, -1); on && on(v); draw(1); } };
      $$("[data-x]", host).forEach((b) => (b.onclick = () => { v = v.filter((t) => t !== b.dataset.x); on && on(v); draw(1); })); f && i.focus();
    };
    draw();
  };
  /* CC-10. state: 1 kept, 0..1 on its way, -1 missing */
  C.files = (host, l = [["whiteboard.jpg", "image", "2.1 MB", 1], ["seminar notes.pdf", "file", "840 KB", 1], ["voice, 0:42", "mic", "Telegram", 1], ["draft-3.docx", "clip", "4.8 MB", 0.6], ["old scan.png", "image", "The file is not in the folder", -1]]) => {
    const draw = () => {
      host.innerHTML = `<div class="fl g8">${l.map(([n, i, s, p], k) => `<div class="file"><i>${i === "mic" ? g("voice", 0.4, { n: 1.2, st: "position:absolute;inset:8px 4px" }) : i === "image" && p === 1 ? g("dust", 1, { n: 0.9, b: 0.6, st: "position:absolute;inset:14px 4px 4px" }) + ic(i) : ic(p < 0 ? "warn" : i)}</i><span class="ell">${n}<small ${p < 0 ? 'class="bad"' : ""}>${p > 0 && p < 1 ? `${Math.round(p * 100)}% of ${s}` : s}</small>${p > 0 && p < 1 ? g("fill", p, { n: 0.7, b: 0.9, st: "height:5px;margin-top:4px" }) : ""}</span><span class="rw g4">${p < 0 ? c("Find it", "search", `data-r="${k}"`) : p === 1 ? c("", "eye", `data-v="${k}" aria-label="Look at ${n}"`) : ""}${c("", p > 0 && p < 1 ? "x" : "trash", `data-d="${k}" aria-label="${p < 1 && p > 0 ? "Stop" : "Remove"} ${n}"`)}</span></div>`).join("")}<button class="k q rw" data-add style="justify-content:center;min-height:56px;box-shadow:inset 0 0 0 1px rgba(var(--warm),.16)">${ic("up3")}Drop a file here, or choose one</button></div>`;
      $$("[data-d]", host).forEach((b) => (b.onclick = () => { const k = +b.dataset.d, o = l[k]; l.splice(k, 1); draw(); P.undo(`${o[0]} removed`, () => { l.splice(k, 0, o); draw(); }); }));
      $$("[data-r]", host).forEach((b) => (b.onclick = () => { l[+b.dataset.r] = ["old scan.png", "image", "310 KB, found again", 1]; draw(); }));
      $$(":not(i)[data-v]", host).forEach((b) => (b.onclick = () => O.toast("The preview opens here. Example files only")));
      $("[data-add]", host).onclick = () => O.toast("Choosing files is outside this reference"); still();
    };
    draw();
  };
  /* CC-11. A filter is a sentence of parts. Each part opens a menu */
  C.OPT = { Category: L.cats.map((k) => k.n), Project: ["core", "Agent", "College", "Velvet", "IBPA", "Home"], Stage: ["Backlog", "Planned", "Doing", "Waiting", "Done"], Due: ["today", "this week", "later", "never"], Length: ["under 30m", "30m to 1h", "over 1h"], Tag: ["design", "grain", "sleep"] };
  C.filter = (host, { v = [["Category", "is", "Logic"], ["Due", "is", "this week"]], saved = ["Deep work", "Short ones", "Waits for others"], on } = {}) => {
    const draw = () => {
      host.innerHTML = `<div class="rw wr g8">${v.map(([a, b, x], i) => `${i ? '<span class="sm">and</span>' : ""}<span class="tag" style="height:44px;gap:0;padding:0 4px"><button data-f="${i}" data-j="0" style="width:auto;height:36px;padding:0 9px;font-size:15.5px">${a}</button><button data-f="${i}" data-j="1" style="width:auto;height:36px;padding:0 4px;color:var(--mu)">${b}</button><button data-f="${i}" data-j="2" style="width:auto;height:36px;padding:0 9px;color:#fff;font-size:15.5px">${x}</button><button data-f="${i}" data-j="3" aria-label="Remove this condition">${ic("x")}</button></span>`).join("")}${c(v.length ? "" : "Filter", v.length ? "plus" : "filter", 'data-add aria-label="Add a condition"')}${v.length ? c("Clear", "", "data-clr") : ""}<span class="gro"></span>${c("Saved", "down", "data-sv")}</div>`;
      const go = () => { draw(); on && on(v); };
      $$("[data-f]", host).forEach((b) => (b.onclick = () => { const i = +b.dataset.f, j = +b.dataset.j; if (j === 3) { v = v.filter((_, k) => k !== i); return go(); } P.menu(b, (j === 0 ? Object.keys(C.OPT) : j === 1 ? ["is", "is not"] : C.OPT[v[i][0]]).map((x) => [x]), (_, x) => { v[i][j] = x; if (!j) v[i][2] = C.OPT[x][0]; go(); }); }));
      $("[data-add]", host).onclick = (e) => P.menu(e.currentTarget, Object.keys(C.OPT).map((x) => [x]), (_, x) => { v = [...v, [x, "is", C.OPT[x][0]]]; go(); });
      const q = $("[data-clr]", host); if (q) q.onclick = () => { const o = v; v = []; go(); P.undo("Filter cleared", () => { v = o; go(); }); };
      $("[data-sv]", host).onclick = (e) => P.menu(e.currentTarget, [...saved.map((s) => [s, "filter"]), ["Save this one", "plus"]], (i, x) => { if (i === saved.length) { saved.push(v.map((a) => a[2]).join(", ") || "All"); return O.toast("Kept with the other filters"); } v = [[["Category", "is", "Logic"], ["Length", "is", "over 1h"]], [["Length", "is", "under 30m"]], [["Stage", "is", "Waiting"]]][i] || v; go(); });
    };
    draw();
  };
  /* CC-12. Lists where many can be chosen: a mark on the left, Shift for a span, Ctrl A for all */
  C.many = (host, sel, acts, { key = "id" } = {}) => {
    const S = new Set(); let last = null, bar;
    const rows = () => $$(sel, host).filter((r) => r.offsetParent), sync = () => {
      rows().forEach((r) => { const on = S.has(r.dataset[key]); r.setAttribute("aria-checked", on); $(".ck", r)?.classList.toggle("on", on); });
      if (!S.size) { bar && bar.remove(); bar = null; return; }
      if (!bar || !bar.isConnected) { bar = E("div", "bulk", host.closest(".vb,.pg") || host); bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", "Change all chosen"); bar.dataset.keep = 1; }
      bar.innerHTML = `<span role="status">${S.size} chosen</span>${acts.map(([n, i], k) => c(n, i, `data-a="${k}"`)).join("")}${c("All", "", "data-all")}${c("", "x", 'data-x aria-label="Choose none"')}`;
      $$("[data-a]", bar).forEach((b) => (b.onclick = () => acts[+b.dataset.a][2]([...S], b, () => { S.clear(); sync(); }))); $("[data-x]", bar).onclick = () => { S.clear(); sync(); }; $("[data-all]", bar).onclick = () => { rows().forEach((r) => S.add(r.dataset[key])); sync(); };
    };
    host.addEventListener("click", (e) => { const m = e.target.closest(".ck"), r = m && m.closest(sel); if (!r || !host.contains(r)) return; e.stopPropagation(); e.preventDefault(); const id = r.dataset[key], l = rows().map((x) => x.dataset[key]); if (e.shiftKey && last != null) { const [a, b] = [l.indexOf(last), l.indexOf(id)].sort((x, y) => x - y); l.slice(a, b + 1).forEach((x) => S.add(x)); } else S.has(id) ? S.delete(id) : S.add(id); last = id; sync(); }, true);
    host.addEventListener("keydown", (e) => { const r = e.target.closest(sel); if (r && e.key.toLowerCase() === "x" && !/INPUT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); $(".ck", r)?.click(); } if ((e.ctrlKey || e.metaKey) && e.key === "a" && r) { e.preventDefault(); rows().forEach((x) => S.add(x.dataset[key])); sync(); } if (e.key === "Escape" && S.size) { S.clear(); sync(); } });
    return { S, sync, set: (l) => { S.clear(); l.forEach((x) => S.add(String(x))); sync(); } };
  };
  /* CC-13 */
  C.crumbs = (l) => `<nav class="crb" aria-label="Where you are">${l.map((n, i) => `${i ? ic("chev") : ""}<button data-cr="${i}">${esc(n)}</button>`).join("")}</nav>`;
  /* CC-14: [when, what, old, new, by] */
  C.hist = (l) => `<div class="hs3">${l.map(([w, t, a, b], i) => `<div><small>${w}</small><span>${t}${a != null ? ` <s>${a}</s> ${b}` : ""}</span>${a != null ? `<button class="lk" data-back="${i}">Put back</button>` : ""}</div>`).join("")}</div>`;
  C.backs = (host, l) => $$("[data-back]", host).forEach((b) => (b.onclick = () => { const h = l[+b.dataset.back]; P.undo(`${h[1]} is ${h[2]} again`, () => {}); b.disabled = true; b.textContent = "Put back"; b.style.opacity = 0.5; }));
  /* CC-15 */
  C.steps = (host, names, cur, on) => { host.className = "stp"; host.innerHTML = names.map((n, i) => `<button data-i="${i}" ${i === cur ? 'aria-current="step"' : ""}>${n}${g("fill", i < cur ? 1 : i === cur ? 0.5 : 0.02, { n: 0.7, b: i <= cur ? 0.95 : 0.3 })}</button>`).join(""); $$("button", host).forEach((b) => (b.onclick = () => on(+b.dataset.i))); };
  /* CC-16: two or three words, one is chosen. Quieter than tabs */
  C.seg = (l, v, attr = "sg") => `<span class="rw g4" role="group" style="width:fit-content;flex:none;padding:4px;border-radius:12px;background:#0f1011;box-shadow:inset 1px 2px 6px #000a">${l.map((n, i) => `<button class="a-c" data-${attr}="${i}" aria-pressed="${i === v}" style="min-height:38px;${i === v ? "" : "background:none"}">${n}</button>`).join("")}</span>`;
  /* CC-17: number with steps */
  C.num = (label, v, unit = "", a = "") => `<span class="rw g4" data-num ${a} style="padding:4px;border-radius:12px;background:#0d0e0f;box-shadow:inset 2px 3px 8px #000a"><button class="a-c ic" data-st="-1" aria-label="${label}, less">${ic("minus")}</button><input inputmode="numeric" aria-label="${label}" value="${v}" style="width:54px;text-align:center;font-size:18px;height:44px;outline:0" />${unit ? `<span class="sm" style="margin-left:-6px;padding-right:4px">${unit}</span>` : ""}<button class="a-c ic" data-st="1" aria-label="${label}, more">${ic("plus")}</button></span>`;
  C.nums = (host, on, { min = 0, max = 100, step = 5 } = {}) => $$("[data-num]", host).forEach((n) => { const i = $("input", n), set = (v) => { v = clamp(Math.round(v) || 0, min, max); i.value = v; on(v, n); }; $$("[data-st]", n).forEach((b) => (b.onclick = () => set(+i.value + b.dataset.st * step))); i.onchange = () => set(+i.value); i.onkeydown = (e) => { if (/Arrow(Up|Down)/.test(e.key)) { e.preventDefault(); set(+i.value + (e.key === "ArrowUp" ? 1 : -1) * (e.shiftKey ? 10 : 1)); } }; });

  /* ---------- time ---------- */
  /* one line of the day. l: blocks {t, s, e, k, c}. from, to in minutes */
  C.ribbon = (l, { from = 360, to = 1440, now = 860, cls = "", plan, names = 1, sel } = {}) => {
    const q = 100 / (to - from);
    return `${l.filter((b) => b.e > from && b.s < to).map((b, i) => { const s = Math.max(b.s, from), e = Math.min(b.e, to), w = (e - s) * q; return `<button data-b="${b.id ?? i}" class="b-${plan ? "plan" : b.k} ${b.live ? "b-live" : ""} ${sel === (b.id ?? i) ? "on" : ""} ${cls}" style="left:calc(${(s - from) * q}% + 1px);width:calc(${w}% - 2px)" aria-label="${esc(b.t || "Not recorded")}, ${C.hm(b.s)} to ${C.hm(b.e)}">${b.k === "gap" ? g("noise", 1, { n: 0.3 + w / 30, b: 0.8, st: "position:absolute;inset:2px" }) : b.c != null && b.k !== "sleep" ? g("tex", 1, { n: 0.25 + w / 12, b: plan ? 0.28 : 0.5, p: b.c, e: b.live, st: "position:absolute;left:2px;right:2px;bottom:3px;top:58%" }) : b.k === "sleep" ? g("wave", 0.5, { n: 0.8, b: 0.4, st: "position:absolute;inset:40% 4px 4px" }) : ""}${names ? `<span>${esc(b.t || "?")}</span>${w > 5 ? `<span class="sm" style="font-size:13px">${dur(b.e - b.s)}</span>` : ""}` : ""}</button>`; }).join("")}${now > from && now < to ? `<i class="nowl" style="left:${(now - from) * q}%"></i>` : ""}`;
  };
  C.hours = (from, to, st = 120) => { const o = []; for (let m = Math.ceil(from / st) * st; m <= to; m += st) o.push(`<span class="c" style="left:${((m - from) / (to - from)) * 100}%">${C.hm(m)}</span>`); return `<div class="ax">${o.join("")}</div>`; };
  /* one upright day */
  C.col = (l, { from = 420, to = 1380, now = null, plan, names = 1, min = 0 } = {}) => {
    const q = 100 / (to - from);
    return `${l.filter((b) => b.e > from && b.s < to && b.e - b.s >= min).map((b, i) => { const s = Math.max(b.s, from), e = Math.min(b.e, to), h = (e - s) * q; return `<button data-b="${b.id ?? i}" class="b-${plan ? "plan" : b.k} ${b.live ? "b-live" : ""}" style="top:calc(${(s - from) * q}% + 1px);height:calc(${h}% - 2px)" aria-label="${esc(b.t || "Not recorded")}, ${C.hm(b.s)} to ${C.hm(b.e)}">${b.k === "gap" ? g("noise", 1, { n: 0.3 + h / 14, b: 0.75, st: "position:absolute;inset:2px" }) : b.c != null && b.k !== "sleep" && !plan ? g("tex", 1, { n: 0.2 + h / 12, b: 0.42, p: b.c, e: b.live, st: "position:absolute;right:2px;width:26%;top:2px;bottom:2px" }) : ""}${names ? `<span style="position:relative;z-index:3">${esc(b.t || "Not recorded")}<small>${C.hm(b.s)}</small></span>` : ""}</button>`; }).join("")}${now != null ? `<i class="nowh" style="top:${(now - from) * q}%"></i>` : ""}`;
  };
  C.hcol = (from, to, st = 120) => { const o = []; for (let m = Math.ceil(from / st) * st; m <= to; m += st) o.push(`<span style="top:${((m - from) / (to - from)) * 100}%">${C.hm(m)}</span>`); return o.join(""); };

  /* ---------- charts. All are read by pointing, and with the arrows ---------- */
  C.read = (el, n, say, rest = "", { at = (i) => ((i + 0.5) / n) * 100 } = {}) => {
    const s = $(".say", el) || E("p", "say", el), cu = $(".cur", el) || E("i", "cur", el); let k = -1;
    el.tabIndex = 0; el.setAttribute("role", "img"); s.setAttribute("aria-live", "polite"); s.innerHTML = rest;
    const set = (i) => { k = i; if (i < 0) { cu.style.opacity = 0; s.innerHTML = rest; return; } cu.style.opacity = 1; cu.style.left = at(i) + "%"; s.innerHTML = say(i); };
    el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); set(clamp(Math.floor(((e.clientX - r.left) / r.width) * n), 0, n - 1)); });
    el.addEventListener("pointerleave", () => set(-1)); el.addEventListener("blur", () => set(-1));
    el.addEventListener("keydown", (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); set(clamp(k + d, 0, n - 1)); } });
    return set;
  };
  C.axis = (l) => `<div class="ax">${l.map((n, i) => `<span class="c" style="left:${((i + 0.5) / l.length) * 100}%">${n}</span>`).join("")}</div>`;
  /* parts of a whole in one bar: [name, value, kind or texture] */
  C.parts = (l, { h = 44, say = C.h } = {}) => { const s = l.reduce((a, x) => a + x[1], 0) || 1; return `<div style="display:flex;gap:3px;height:${h}px">${l.map(([n, v, k]) => `<i title="${n}, ${say(v)}" style="position:relative;flex:${v / s} 0 0;border-radius:5px;background:#101113;overflow:hidden">${k === "gap" ? g("noise", 1, { n: 0.2 + (v / s) * 3, b: 0.7, st: "position:absolute;inset:0" }) : k === "ine" ? g("tex", 1, { n: 0.2 + (v / s) * 3, b: 0.3, p: 9, st: "position:absolute;inset:0" }) : g("tex", 1, { n: 0.3 + (v / s) * 7, b: 0.85, p: k, st: "position:absolute;inset:0" })}</i>`).join("")}</div>`; };
  /* ring of a day split into parts */
  C.donut = (l, { r0 = 0.72, r1 = 1, n = 6, b = 0.8 } = {}) => { const s = l.reduce((a, x) => a + x[1], 0) || 1; let at = 0; return l.map(([, v, k]) => { const f = at / s, t = (at + v) / s; at += v; return v ? g("arc", 1, { n: 0.2 + (v / s) * n, b: k === "gap" ? 0.18 : k === "ine" ? 0.32 : b, p: [f + 0.004, t - 0.004, r0, r1, typeof k === "number" ? k : 9].join(","), st: "position:absolute;inset:0" }) : ""; }).join(""); };
  /* a number, what it is, and what it was */
  C.stat = (n, v, was = "", big = "md") => `<div><p class="a-m">${n}</p><b class="${big}" style="display:block;margin:2px 0 3px">${v}</b>${was ? `<p class="sm">${was}</p>` : ""}</div>`;
  /* how a number was made, CC-20 */
  C.how = (at, rows, note) => P.pop(at, `<h3 class="t2" style="margin-bottom:8px">How this is counted</h3><div class="lns">${rows.map(([a, b, h]) => `<div class="ln0" style="${h ? "color:#fff" : ""}"><span>${a}</span><b>${b}</b></div>`).join("")}</div><p class="sm" style="margin-top:12px;font-size:14.5px;line-height:1.5">${note}</p>`, { w: 400 });
  C.effHow = (at, s, when = "Until now") => C.how(at, [["Time awake", C.h(s.W)], ["Effective", C.h(s.E)], ["Not effective, written down", C.h(s.I)], ["Not recorded", C.h(s.G)], [`Effective of time awake`, C.pc(s.pct), 1], ["Written down of time awake", C.pc(s.cov), 1]], `${when}. Sleep is left out. Things done at the same time count once. Time that nobody wrote down counts as not effective, and you can still fill it.`);
  /* sheet for one real block, used by Overview, Real time, Calendar and Review */
  C.block = (b, redraw = () => {}) => {
    const o = { ...b }, put = (x, say) => { const old = { ...b }; Object.assign(b, x); redraw(); draw(); P.undo(`${b.t || "Gap"}: ${say}`, () => { Object.keys(b).forEach((k) => delete b[k]); Object.assign(b, old); redraw(); }); }; let B;
    const draw = () => {
      B.innerHTML = `<p class="a-m">${{ eff: "Effective", ine: "Not effective", gap: "Not recorded", sleep: "Sleep" }[b.k]}, ${dur(b.e - b.s)}</p><h2 class="a-t" style="font-size:27px">${esc(b.t || "What was this?")}</h2>${b.k === "gap" ? `<div class="rw wr g8">${["Scrolling", "Rest", "Cooking", "On the way", "Talking"].map((x) => c(x, "", `data-g0="${x}"`)).join("")}</div>` : ""}<div class="lns">${P.line("From", C.hm(b.s), "s", "clock")}${P.line("Until", b.live ? "Running" : C.hm(b.e), "e", "clock")}${P.line("Category", C.cat(b.c), "c", b.c != null ? L.cats[b.c].ic : "circle")}${P.line("Counts as", { eff: b.rest ? "Rest that helped" : "Effective", ine: "Not effective", gap: "Not recorded", sleep: "Sleep" }[b.k], "k", "scale")}${P.line("Belongs to", b.task != null ? D.tasks[b.task].title : "Nothing", "task", "link")}</div><h3>At the same time</h3>${b.sec ? `<div class="file" style="grid-template-columns:34px 1fr auto">${C.sw(b.sec[1])}<span>${b.sec[0]}<small>${dur(b.sec[3] - b.sec[2])}, counted once</small></span>${c("", "x", 'data-ns aria-label="Remove"')}</div>` : c("Add something", "plus", "data-sec")}<h3>Change it</h3><div class="rw wr g8">${c("Split", "scissors", "data-sp")}${c("Join with the next", "merge", "data-mg")}${c("Remove", "trash", "data-rm")}</div>`;
      const F = (k) => $(`[data-f="${k}"]`, B);
      ["s", "e"].forEach((k) => (F(k).onclick = () => P.pop(F(k), "<div></div>", { w: 390, on: (m) => C.time(m.firstChild, { v: b[k], on: (v) => { if (k === "s" ? v < b.e : v > b.s) { b[k] = v; redraw(); $("b", F(k)).textContent = C.hm(v); } } }) })));
      F("c").onclick = () => P.pop(F("c"), "<div></div>", { w: 430, on: (m) => C.cats(m.firstChild, { v: b.c, on: (v) => { b.c = v; if (b.k === "gap") b.k = "eff"; redraw(); $("b", F("c")).textContent = C.cat(v); } }) });
      F("k").onclick = () => P.menu(F("k"), [["Effective"], ["Rest that helped"], ["Not effective"], ["Sleep"]], (i, x) => put({ k: ["eff", "eff", "ine", "sleep"][i], rest: i === 1 }, x.toLowerCase()));
      F("task").onclick = () => P.pop(F("task"), "<div></div>", { w: 400, on: (m) => C.link(m.firstChild, { many: false, v: b.task != null ? [D.tasks[b.task].title] : [], on: (v) => { const t = D.tasks.findIndex((q) => q.title === v[0]); $("b", F("task")).textContent = v[0] || "Nothing"; if (t >= 0) b.task = t; } }) });
      $$("[data-g0]", B).forEach((x) => (x.onclick = () => { const n = x.dataset.g0; put({ t: n, k: n === "Scrolling" ? "ine" : "eff", c: { Rest: 3, Cooking: 4, "On the way": 4, Talking: 2 }[n] ?? null, rest: n === "Rest" }, `${C.hm(b.s)} to ${C.hm(b.e)}`); }));
      const on = (k, f) => { const x = $(`:not(i)[data-${k}]`, B); if (x) x.onclick = f; };
      on("ns", () => put({ sec: null }, "nothing else at the same time")); on("sec", (e) => P.menu(e.currentTarget, [["Podcast"], ["Phone call"], ["Reading"]], (i, x) => put({ sec: [x, [1, 2, 1][i], b.s, b.e] }, `${x} at the same time`)));
      on("sp", () => { C.split(b, redraw); }); on("mg", () => O.toast("The next one is a different kind. Change one of them first")); on("rm", () => { P.unsheet(); put({ t: "", k: "gap", c: null, task: null, sec: null, live: 0 }, "not recorded"); });
    };
    P.sheet("", { on: (x) => { B = x; draw(); } });
  };
  /* cut one interval in two or more */
  C.split = (b, redraw) => {
    const T = b.e - b.s, cut = [Math.round(T / 10) * 5];
    P.ask(`Split ${esc(b.t || "this time")}`, "Pull the cut. The two parts always add up to the same time.", { yes: "Split it", icon: "scissors", w: 640, body: `<div class="rb" style="height:84px;touch-action:none;cursor:ew-resize" tabindex="0" role="slider" aria-label="Where to cut"></div>`, on: (d) => { const r = $(".rb", d), dr = () => { const u = (cut[0] / T) * 100; r.innerHTML = `<button class="b-eff" tabindex="-1" style="left:0;width:calc(${u}% - 3px)"><span>${esc(b.t || "First part")}</span><span class="sm">${dur(cut[0])}</span></button><button class="b-eff" tabindex="-1" style="left:calc(${u}% + 3px);right:0"><span>Something else</span><span class="sm">${dur(T - cut[0])}, from ${C.hm(b.s + cut[0])}</span></button>`; }; dr(); let on = 0; const at = (e) => { const q = r.getBoundingClientRect(); cut[0] = clamp(Math.round((((e.clientX - q.left) / q.width) * T) / 5) * 5, 5, T - 5); dr(); }; r.onpointerdown = (e) => { on = 1; r.setPointerCapture(e.pointerId); at(e); }; r.onpointermove = (e) => on && at(e); r.onpointerup = () => (on = 0); r.onkeydown = (e) => { const s = { ArrowLeft: -5, ArrowRight: 5 }[e.key]; if (s) { cut[0] = clamp(cut[0] + s, 5, T - 5); dr(); } }; }, act: () => { const l = L.real, i = l.indexOf(b), e0 = b.e; if (i < 0) return; const n = { ...b, id: l.length + 50, t: "Something else", s: b.s + cut[0], live: b.live, task: null }; b.e = n.s; b.live = 0; l.splice(i + 1, 0, n); redraw(); P.unsheet && P.unsheet(); P.undo(`${b.t} is two parts now`, () => { l.splice(l.indexOf(n), 1); b.e = e0; redraw(); }); } });
  };
  /* a small list for pages: rows with an icon, a title, a line and something at the end */
  C.row = (icon, t, d, end = "", attr = "", tag = "button") => `<${tag} class="r2 ${icon ? "" : "n"}" ${attr}>${icon ? (icon.startsWith("<") ? icon : ic(icon)) : ""}<span>${t}${d ? `<small>${d}</small>` : ""}</span>${end === "" ? "<em></em>" : /^</.test(end) ? end : `<em>${end}</em>`}</${tag}>`;
  C.each = (root, sel, fn) => $$(sel, root).forEach(fn);
  C.on = (root, sel, fn, ev = "click") => $$(sel, root).forEach((b, i) => b.addEventListener(ev, (e) => fn(b, i, e)));
})();
