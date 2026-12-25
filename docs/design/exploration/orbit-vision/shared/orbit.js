/* Synthetic day shared by every reference. Fixed "now": Tue 22 Dec, 14:20. No real records. Money is integer cents. */
(function () {
  const q = new URLSearchParams(location.search);
  const reduced = q.has("still") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const now = 14 * 60 + 20, bed = 22 * 60 + 30;
  const T = (id, title, short, area, s, e, urgency, done) => ({ id, title, short, area, s, e, urgency, done: !!done });
  const tasks = [
    T("t1", "Plan the day", "Plan", "Mind", 450, 480, 1, 1),
    T("t2", "Gym, push day", "Gym", "Body", 510, 570, 2, 1),
    T("t3", "Review the reminder snooze change", "Review", "Craft", 600, 660, 3, 1),
    T("t4", "Pay the electricity bill", "Bill", "Money", 750, 765, 3, 1),
    T("t5", "Design the calendar heat view", "Heat view", "Craft", 840, 930, 5),
    T("t6", "Call Mom", "Call Mom", "People", 960, 980, 4),
    T("t7", "Read The Order of Time", "Read", "Mind", 1020, 1065, 1),
    T("t8", "Meal prep for three days", "Meal prep", "Home", 1110, 1170, 2),
    T("t9", "Weekly review", "Weekly review", "Mind", 1230, 1260, 3),
  ];
  const current = tasks.find((t) => t.s <= now && t.e > now), next = tasks.filter((t) => t.s > now);
  const freeAt = (m) => Math.max(0, bed - m) - tasks.reduce((a, t) => a + Math.max(0, Math.min(t.e, bed) - Math.max(t.s, m)), 0);
  const daily = [2140, 5120, 980, 6230, 8410, 1200, 3340, 0, 4125, 2260, 1899, 7480, 3105, 1450, 0, 2890, 3675, 6120, 5240, 1980, 2745];
  const spent = 74180; daily.push(spent - daily.reduce((a, b) => a + b, 0));
  const budget = 116000, days = 31, today = 22;
  const money = { budget, spent, left: budget - spent, daily, days, today, pace: Math.round((budget * today) / days), perDay: Math.floor((budget - spent) / (days - today)) };
  money.under = money.pace - spent;
  const week = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const g = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s));
  const jitter = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
  /* 0..1 for day d (0 = Mon) and hour h */
  const field = {
    focus: (d, h) => ([0.72, 0.8, 0.62, 1, 0.7, 0.3, 0.22][d] * g(h, 10.3 + (d % 3) * 0.3, 1.5) + [0.4, 0.66, 0.72, 0.5, 0.3, 0.42, 0.12][d] * g(h, 15.6 + (d % 2) * 0.8, 1.6)) * (0.86 + 0.14 * jitter(d, Math.floor(h))),
    energy: (d, h) => 0.88 * g(h, 10.5 + d * 0.08, 2.4) + 0.58 * g(h, 17.4 - d * 0.1, 2.1) + (d > 4 ? 0.12 : 0),
    spend: (d, h) => [0.15, 0.2, 0.18, 0.3, 0.62, 1, 0.5][d] * g(h, d > 4 ? 13 : 19, 1.7) + [0.2, 0.22, 0.25, 0.2, 0.3, 0.35, 0.2][d] * g(h, 12.6, 0.9),
  };
  const refs = [
    ["01", "monolith", "Monolith", "Move the cursor: it is the only light. Click a slab to raise it. Click the slit to let ORBIT speak."],
    ["02", "aperture", "Aperture", "Click any arc or line. The iris closes, changes subject and opens again."],
    ["03", "smoke", "Smoke", "Scroll, use the arrow keys or click a pane to travel through depth."],
    ["04", "exploded", "Exploded View", "Drag to turn it. Use the slider to assemble or separate. Click a plate to pull it out."],
    ["05", "field", "Field", "Ask a question at the bottom. The same particles become the answer."],
    ["06", "terrain", "Terrain", "Switch between focus, energy and spending. Drag to turn. Hover to read an hour."],
    ["07", "gravity", "Gravity", "Drag objects. Rearrange the table by time, area or urgency."],
    ["08", "sentence", "Sentence", "Click a bright phrase to open it. Change altitude from now to life."],
    ["09", "night-flight", "Night Flight", "Drag the time tape or use the arrow keys to fly ahead through the day."],
    ["10", "mercury", "Mercury", "Approve or decline a request and watch the metal take it. Hold the mic to talk."],
    ["11", "core", "Core", "Click a time block, a slab or a glass card. The grains in the well become the answer."],
    ["12", "strata", "Strata", "Scroll or use the arrow keys. The same grains travel from pane to pane."],
    ["13", "relief", "Relief", "Slabs pick the day, the wheel picks the hour. Switch between landscape, one day and grid. Arrow keys work too."],
    ["14", "flow", "Flow", "Click a small slab to promote it. Its grains flow into the large one."],
    ["15", "horizon", "Horizon", "Turn the day by dragging or scrolling. Approve a request and the card turns into grains."],
    ["16", "desk", "Desk", "Drag tasks or their ends. Click empty time to add. Switch Circle and Column. Keys 1 to 5 change the stat."],
    ["17", "rise", "Rise", "Just start typing. Turn the horizon, or stand the day up as a column. Click a number to fill the sky."],
    ["18", "halo", "Halo", "Hold the mouse on empty space, flick, and write. Hold a stat to peek, click to keep it."],
    ["19", "fold", "Fold", "Pick a stat and it grows out of its key. Drag the divider, or close anything. Type to capture. Space clears the screen."],
    ["20", "open", "Open", "Open up to three widgets, fold or close them. The planner takes back the space. Type to capture. Space clears the screen."],
  ];
  const areas = [["Craft", 640, 900], ["Mind", 310, 420], ["Body", 260, 300], ["Money", 70, 120], ["Home", 150, 180], ["People", 120, 240]].map(([id, min, goal]) => ({ id, min, goal, p: min / goal }));
  const goals = [["Ship ORBIT v2", 0.62, "31 Jan"], ["Run a half marathon", 0.41, "12 Apr"], ["Six-month emergency fund", 0.74, "1 Mar"], ["Read 24 books", 0.875, "31 Dec"]].map(([t, p, due]) => ({ t, p, due }));
  const nav = [["dashboard", "Mission Control"], ["inbox", "Quicknote"], ["tasks", "Tasking"], ["rings", "Rings"], ["calendar", "Calendar & Focus"], ["notes", "Zettelkasten"], ["graph", "Knowledge Graph"], ["money", "Money Flow"], ["review", "Review & Radar"], ["settings", "Settings"]];

  const kicks = []; let queued = false;
  const O = window.O = {
    reduced, now, bed, tasks, current, next, freeAt, free: freeAt(now), money, week, field, refs, areas, goals, nav, jitter,
    inbox: 6, recall: 9, sleep: 430,
    clock: (m) => String(Math.floor(m / 60) % 24).padStart(2, "0") + ":" + String(Math.floor(m % 60)).padStart(2, "0"),
    dur: (m) => { m = Math.round(m); const h = Math.floor(m / 60), r = m % 60; return h ? (r ? `${h}h ${r}m` : `${h}h`) : `${r}m`; },
    eur: (c, cents) => (c < 0 ? "−" : "") + "€" + (Math.abs(c) / 100).toLocaleString("en-IE", { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 }),
    ic: (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${window.ICONS[n] || ""}</svg>`,
    $: (s, r = document) => r.querySelector(s), $$: (s, r = document) => [...r.querySelectorAll(s)],
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)), mix: (a, b, t) => a + (b - a) * t,
    /* frame-rate independent smoothing; snaps when motion is reduced */
    to: (c, t, k, dt) => (reduced ? t : c + (t - c) * (1 - Math.exp(-k * dt))),
    loop(fn) {
      if (reduced) { const d = () => fn(8, 0); kicks.push(d); d(); return; }
      let last = performance.now(); const t0 = last;
      const f = (n) => { const dt = Math.min(0.05, Math.max(0, (n - last) / 1000)); last = n; fn((n - t0) / 1000, dt); requestAnimationFrame(f); };
      requestAnimationFrame(f);
    },
    fit(c, cap = 2) {
      const s = { w: 0, h: 0, d: 1 };
      const r = () => { s.d = Math.min(cap, devicePixelRatio || 1); s.w = c.clientWidth; s.h = c.clientHeight; c.width = Math.round(s.w * s.d); c.height = Math.round(s.h * s.d); if (reduced) O.kick(); };
      new ResizeObserver(r).observe(c); r(); return s;
    },
    kick() { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; kicks.forEach((k) => k()); }); },
    toast(m) { let t = O.$(".toast"); if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.append(t); } t.textContent = m; clearTimeout(O._t); O._t = setTimeout(() => (t.textContent = ""), 2200); },
    demo: (n) => O.toast(`${n} is outside this reference`),
    program(gl, vs, fs) {
      const p = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s.trim()); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
      return p;
    },
  };
  if (reduced) document.fonts.load("400 14px Outfit").then(() => O.kick());
  if (reduced) ["pointermove", "click", "input", "wheel", "keyup"].forEach((e) => addEventListener(e, () => O.kick(), { passive: true }));
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-demo]"); if (b) O.demo(b.dataset.demo); });

  addEventListener("DOMContentLoaded", () => {
    if (q.has("bare")) document.body.classList.add("bare");
    const id = document.body.dataset.ref, k = refs.findIndex((r) => r[0] === id); if (k < 0) return;
    const url = (r) => `${r[0]}-${r[1]}.html`, p = refs[(k + refs.length - 1) % refs.length], n = refs[(k + 1) % refs.length];
    const s = document.createElement("div"); s.className = "strip";
    s.innerHTML = `<a href="index.html">All references</a><b>${id} ${refs[k][2]}</b><span>${refs[k][3]}</span><a href="${url(p)}">Previous</a><a href="${url(n)}">Next</a>`;
    document.body.append(s);
    addEventListener("keydown", (e) => { if (/INPUT/.test(e.target.tagName)) return; if (e.key === "[") location.href = url(p); if (e.key === "]") location.href = url(n); });
  });
})();
