(function () {
  const { ic, $, $$, clock, dur, clamp, to, mix } = O,
    { W, P, INK } = Z,
    R = K.R,
    E = X.E,
    NOW = O.now;
  const X0 = {
    t5: ["Fits well", "2 done before, 95m each"],
    t6: ["Any time", "Usually runs 10m over"],
    t7: ["Low energy is fine", "9 days in a row"],
    t8: ["Any time", "Last one took 55m"],
    t9: ["Best after 20:00", "Skipped last week"],
  };
  /* one canvas over the list. Grains are the length bar; holding pulls them across the row; finishing blows them up into a tick, then they land in the count below */
  const list = (el, o) => {
    const T = O.tasks.filter((t) => !t.done).map((t) => ({ ...t, h: 0, p: 0, d: 0, x: null })),
      N = 620,
      L = E("div", "tk " + (o.cls || ""), el);
    let dn = 4;
    L.innerHTML =
      (o.head || "") +
      T.map(
        (t) =>
          `<div class="tr" data-id="${t.id}"><button class="tb0" aria-label="Hold to finish ${t.title}"><em></em><span class="tt">${t.title}</span></button>${o.cols ? o.cols(t) : `<span class="tw">${t.id === "t5" ? "now" : clock(t.s)}</span><span class="td">${dur(t.e - t.s)}</span>`}<span class="ta">${[
            ["clock", "Change time"],
            ["later", "Later"],
            ["trash", "Delete"],
          ]
            .map(([i, n]) => `<button aria-label="${n}: ${t.title}" data-n="${n}">${ic(i)}</button>`)
            .join(
              "",
            )}</span><div class="tm0"><dl><div><dt>Area</dt><dd>${t.area}</dd></div><div><dt>Urgency</dt><dd>${t.urgency} of 5</dd></div><div><dt>Energy</dt><dd>${X0[t.id][0]}</dd></div><div><dt>History</dt><dd>${X0[t.id][1]}</dd></div></dl></div></div>`,
      ).join("") +
      `<div class="te0"><span role="status"><b>4</b> finished</span><button class="un" hidden>${ic("undo")}Undo</button></div>`;
    const rows = $$(".tr", L),
      cnt = $(".te0 b", L),
      un = $(".un", L);
    let last = null,
      ut;
    const g = Z.g(L, N * T.length, () => [0, 0, 0], {
      k: 8,
      pad: 24,
      part: 18,
      drift: 0.35,
      pre: (tt, dt) => {
        const lh = L.clientHeight;
        T.forEach((t, i) => {
          const r = rows[i];
          t.h = to(t.h, r.matches(":hover,:focus-within") ? 1 : 0, 9, dt);
          t.b = { y: r.offsetTop, h: r.firstChild.offsetHeight, w: r.offsetWidth, H: r.offsetHeight };
          t.k = o.bar(t, t.b, r);
          if (t.d) t.d += dt || 9;
        });
        g.fy = $(".te0", L).offsetTop + 22;
      },
      mod: (i, q, tt, w) => {
        const t = T[i % T.length],
          a = R(i, 1),
          b = R(i, 2),
          k = t.k,
          y0 = t.b.y;
        if (t.d) {
          if (t.d < 0.75) {
            [q.x, q.y] = Z.tick(i, t.b.w / 2, y0 + t.b.h / 2, 17);
            q.b = 1;
            return;
          }
          q.x = 112 + Math.sqrt(a) * 0 + (T.indexOf(t) + dn - 4 + a * 0.82) * 0 + a * (w - 330);
          q.y = g.fy + (b - 0.5) * 4;
          q.b = 0.22 + 0.3 * R(i, 3);
          return;
        }
        q.x = k.x + a * k.w;
        q.y = k.y + (b - 0.5) * k.h;
        q.b = (k.b ?? 0.55) * (0.6 + 0.4 * R(i, 3)) + t.h * 0.2;
        const el0 = t.id === "t5" ? (NOW - t.s) / (t.e - t.s) : 0;
        if (a < el0) q.e = 1;
        if (t.p) {
          const go = R(i, 4) < t.p * 1.25;
          if (go) {
            q.x = a * t.b.w * t.p;
            q.y = y0 + 3 + b * (t.b.h - 6);
            q.b = a > 0.93 ? 1 : 0.35 + 0.5 * t.p;
            q.e = 0;
            const s = t.p * t.p * 7;
            q.x += Math.sin(tt * 47 + i) * s * 0.5;
            q.y += Math.cos(tt * 53 + i * 2) * s * 0.4;
          }
        }
      },
    });
    rows.forEach((r, i) => {
      const t = T[i],
        b = r.firstChild;
      Z.hold(
        b,
        () => {
          t.d = 0.001;
          last = [t, r, i];
          g.burst(t.b.w / 2, t.b.y + t.b.h / 2, 680);
          r.classList.add("ok");
          dn++;
          setTimeout(() => {
            if (t.d) {
              r.classList.add("go");
              r.inert = true;
              cnt.textContent = dn;
            }
          }, 760);
          un.hidden = false;
          clearTimeout(ut);
          ut = setTimeout(() => (un.hidden = true), 7000);
        },
        {
          ms: 900,
          word: null,
          back: 0,
          paint: (p) => {
            t.p = p;
            r.style.setProperty("--p", p);
          },
        },
      );
      $$(".ta button", r).forEach((a) => (a.onclick = () => O.toast(`${a.dataset.n}: demo only`)));
    });
    un.onclick = () => {
      const [t, r] = last;
      t.d = 0;
      t.p = 0;
      dn--;
      cnt.textContent = dn;
      r.classList.remove("ok", "go");
      r.inert = false;
      r.firstChild.free();
      un.hidden = true;
      g.burst(200, t.b.y, 260);
      r.firstChild.focus();
    };
  };
  const S = `.tk{position:relative;width:min(100% - 56px,var(--mx,760px));display:grid;--c:minmax(0,1fr) 62px 74px} .tk canvas{z-index:2} .tr{position:relative;display:grid;grid-template-columns:var(--c);align-items:center;border-radius:9px;transition:background .25s,opacity .4s,grid-template-rows .4s var(--e);overflow:hidden} .tb0{position:relative;isolation:isolate;min-height:56px;display:flex;align-items:center;gap:14px;padding:0 14px;color:var(--hi);font-size:17px;min-width:0;cursor:pointer} .tb0::before{display:none} .tb0 em{width:22px;height:22px;border-radius:50%;flex:none;box-shadow:inset 0 0 0 1.5px ${W}.4);transition:.2s} .tb0:hover em{box-shadow:inset 0 0 0 1.5px #fff} .shk em{background:#fff;box-shadow:0 0 18px ${W}.8)} .tt{white-space:nowrap;overflow:hidden;text-overflow:ellipsis} .tw,.td{color:var(--mu);font-size:15px;text-align:right;transition:opacity .2s} .td{padding-right:16px} .ta{position:absolute;right:8px;top:6px;display:flex;gap:2px;opacity:0;transform:translateX(10px);transition:.25s var(--e);pointer-events:none} .ta button{width:44px;height:44px;border-radius:9px;display:grid;place-items:center;color:var(--tx)} .ta button:hover{background:${W}.16);color:#fff} .tr:is(:hover,:focus-within) .ta{opacity:1;transform:none;pointer-events:auto} .tr:is(:hover,:focus-within) :is(.tw,.td){opacity:0} .tm0{grid-column:1/-1;display:grid;grid-template-rows:0fr;transition:grid-template-rows .4s var(--e)} .tm0 dl{overflow:hidden;min-height:0;display:grid;grid-template-columns:.7fr .7fr 1.1fr 1.5fr;gap:12px;padding:0 14px 0 50px;opacity:0;transition:.25s} .tr:is(:hover,:focus-within) .tm0{grid-template-rows:1fr} .tr:is(:hover,:focus-within) dl{opacity:1;padding-bottom:13px} dt{font-size:13.5px;color:var(--mu)} dd{font-size:15px;color:var(--tx)} .tr:is(:hover,:focus-within){background:${W}.05)} .ok .tb0>*,.ok>*:not(.tb0){opacity:0;transition:opacity .15s} .go{max-height:0;transition:max-height .5s var(--e)} .tr:not(.go){max-height:180px} .te0{display:flex;align-items:center;justify-content:space-between;min-height:48px;padding:0 14px;font-size:15px;color:var(--mu)} .te0 b{font-weight:400;color:var(--hi)} .un{min-height:44px;display:flex;align-items:center;gap:8px;padding:0 14px;border-radius:9px;background:${W}.1);color:var(--hi)} .un[hidden]{display:none} `;
  const I = (n, w, css, o) => [
      n,
      w,
      S + css,
      "",
      (el) => {
        if (o.sky) el.classList.add("sky");
        list(el, o);
      },
    ],
    len = (t) => (t.e - t.s) / 90;
  X.set(
    {
      file: "tasks",
      cols: 2,
      h: 560,
      lead: "The length of a task is a bar of grain. Press and hold a task to finish it: the bar runs across the row, shakes, bursts and lands in the finished count. Let go early to cancel. Hover or focus a row for its details and actions.",
    },
    [
      I(
        "Bars beside",
        "Lengths line up on the right, so the long tasks stand out first.",
        `.tk{--c:minmax(0,1fr) 150px 62px 74px} .bx{height:20px}`,
        {
          cols: (t) =>
            `<span class="bx"></span><span class="tw">${t.id === "t5" ? "now" : clock(t.s)}</span><span class="td">${dur(t.e - t.s)}</span>`,
          bar: (t, b, r) => ({ x: b.w - 286, w: 140 * len(t), y: b.y + 28, h: 9 }),
        },
      ),
    ],
  );
})();
