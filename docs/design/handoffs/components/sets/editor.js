(function () {
  const { ic, $, $$, clock, dur, clamp, to, mix } = O,
    { W, P, INK, TAU } = Z,
    R = K.R,
    E = X.E,
    NOW = O.now,
    AR = ["Craft", "Mind", "Body", "Home", "People"],
    EM = "#ff7a3c";
  const busy = O.tasks.filter((t) => !t.done && t.id !== "t6"),
    hitB = (s, L) => busy.find((t) => s < t.e && s + L > t.s),
    gaps = [];
  let c0 = NOW;
  busy.forEach((t) => {
    if (t.s - c0 >= 15) gaps.push([Math.ceil(c0 / 5) * 5, t.s]);
    c0 = Math.max(c0, t.e);
  });
  gaps.push([c0, O.bed]);
  /* one task, many controls. Every control calls set and every view listens */
  const model = (s = 960, L = 20) => {
    const f = [],
      m = {
        s,
        L,
        on: (g) => {
          f.push(g);
          g(m);
        },
        set: (a, b) => {
          m.s = clamp(Math.round(a ?? m.s), 0, 1435);
          m.L = clamp(Math.round(b ?? m.L), 5, 480);
          if (m.s + m.L > 1440) m.L = 1440 - m.s;
          f.forEach((g) => g(m));
          if (O.reduced) O.kick();
        },
        fit: () => {
          const h = hitB(m.s, m.L);
          return m.s < NOW
            ? "That time has passed"
            : h
              ? `Overlaps ${h.short}`
              : O.field.energy(1, m.s / 60) > 0.42
                ? "Free, and your energy is good"
                : "Free";
        },
      };
    return m;
  };
  const step = (e, m) => {
    const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
    if (!d) return 0;
    e.preventDefault();
    return d * (e.shiftKey ? 1 : 5);
  };
  /* shared 24 hour dial, drag the arc or its ends */
  const dial = (el, m, { grain = 1, big = 0 } = {}) => {
    const g = {};
    let dr = null;
    el.style.touchAction = "none";
    Object.entries({ role: "slider", tabindex: 0, "aria-label": "Start time", "aria-valuemin": 0, "aria-valuemax": 1439 }).forEach(([a, b]) =>
      el.setAttribute(a, b),
    );
    m.on(() => {
      el.setAttribute("aria-valuenow", m.s);
      el.setAttribute("aria-valuetext", `${clock(m.s)} to ${clock(m.s + m.L)}`);
    });
    const A = (q) => (q / 1440) * TAU - TAU / 4,
      cv = X.cv(el, (x, w, h, t, dt) => {
        const S = Math.min(w, h) / 2 - 4;
        Object.assign(g, { cx: w / 2, cy: h / 2, r1: S * 0.9, r0: S * 0.72 });
        g.s = to(g.s ?? m.s, m.s, 18, dt);
        g.e = to(g.e ?? m.s + m.L, m.s + m.L, 18, dt);
        const arc = (r, a, b, c, W1) => {
          x.beginPath();
          x.arc(g.cx, g.cy, r, A(a), A(b));
          x.strokeStyle = c;
          x.lineWidth = W1;
          x.stroke();
        };
        arc((g.r0 + g.r1) / 2, 0, 1440, "#0c0d0e", g.r1 - g.r0);
        for (let i = 0; i < 48; i++) {
          const a = A(i * 30),
            b = i % 12 === 0;
          x.beginPath();
          x.moveTo(g.cx + Math.cos(a) * (g.r1 + 4), g.cy + Math.sin(a) * (g.r1 + 4));
          x.lineTo(g.cx + Math.cos(a) * (g.r1 + (b ? 11 : 7)), g.cy + Math.sin(a) * (g.r1 + (b ? 11 : 7)));
          x.strokeStyle = `rgba(255,243,226,${b ? 0.8 : 0.28})`;
          x.lineWidth = 1;
          x.stroke();
        }
        busy.forEach((k) => arc(g.r1 - 3, k.s, k.e, "rgba(255,243,226,.34)", 3));
        arc(g.r1 + 2, g.s, g.e, "#fff", 2.5);
        [g.s, g.e].forEach((q) => {
          const a = A(q),
            r = (g.r0 + g.r1) / 2;
          x.beginPath();
          x.moveTo(g.cx + Math.cos(a) * (g.r0 - 3), g.cy + Math.sin(a) * (g.r0 - 3));
          x.lineTo(g.cx + Math.cos(a) * (g.r1 + 3), g.cy + Math.sin(a) * (g.r1 + 3));
          x.strokeStyle = "#fff";
          x.lineWidth = 2.5;
          x.stroke();
        });
        const n = A(NOW);
        x.beginPath();
        x.arc(g.cx + Math.cos(n) * (g.r0 - 7), g.cy + Math.sin(n) * (g.r0 - 7), 3, 0, TAU);
        x.fillStyle = EM;
        x.fill();
      });
    if (grain) {
      Z.g(el, big ? 3200 : 1600, () => [0, 0, 0], {
        k: 10,
        part: 0,
        mod: (i, q) => {
          if (!g.r1) return;
          const s = i % 3 ? null : busy[i % busy.length],
            a = R(i, 1),
            v = R(i, 2),
            M = s ? mix(s.s, s.e, a) : mix(g.s, g.e, a),
            r = mix(g.r0 + 4, g.r1 - 5, v);
          q.x = g.cx + Math.cos(A(M)) * r;
          q.y = g.cy + Math.sin(A(M)) * r;
          q.b = s ? 0.16 : 0.9;
        },
      });
      el.prepend(cv.c);
    }
    const mm = (e) => {
      const r = el.getBoundingClientRect();
      return [K.minuteAt(e.clientX - r.left, e.clientY - r.top, g.cx, g.cy), Math.hypot(e.clientX - r.left - g.cx, e.clientY - r.top - g.cy)];
    };
    el.addEventListener("pointerdown", (e) => {
      const [q, d] = mm(e);
      if (d < g.r0 * 0.7) return;
      el.setPointerCapture(e.pointerId);
      const nr = (a) => Math.abs(q - a) < 16,
        md = nr(m.s + m.L) ? "e" : "s";
      if (!nr(m.s) && md === "s" && !(q > m.s && q < m.s + m.L)) m.set(Math.round((q - m.L / 2) / 5) * 5);
      dr = { md, q, s: m.s, L: m.L };
    });
    el.addEventListener("pointermove", (e) => {
      if (!dr) return;
      const [q, d] = mm(e);
      let k = q - dr.q;
      if (k > 720) k -= 1440;
      if (k < -720) k += 1440;
      const st = e.shiftKey || d < g.r0 * 0.75 ? 1 : 5;
      dr.md === "e" ? m.set(null, Math.round((dr.L + k) / st) * st) : m.set(Math.round((dr.s + k) / st) * st);
    });
    ["pointerup", "pointercancel"].forEach((n) => el.addEventListener(n, () => (dr = null)));
    el.addEventListener("keydown", (e) => {
      const d = step(e, m);
      if (d) m.set(m.s + d);
    });
  };

  const lens = (c = "") =>
      `<div class="ls0 ${c}" role="group" aria-label="Length">${[15, 30, 45, 60, 90].map((n) => `<button data-l="${n}">${dur(n)}</button>`).join("")}</div>`,
    wireL = (el, m) => {
      $$("[data-l]", el).forEach((b) => (b.onclick = () => m.set(null, +b.dataset.l)));
      m.on(() => $$("[data-l]", el).forEach((b) => b.setAttribute("aria-pressed", +b.dataset.l === m.L)));
    },
    areas = `<div class="ls0 ars" role="group" aria-label="Area">${AR.map((a, i) => `<button data-a="${i}" aria-pressed="${i === 0}">${a}</button>`).join("")}</div>`,
    wireA = (el) => $$("[data-a]", el).forEach((b) => (b.onclick = () => $$("[data-a]", el).forEach((k) => k.setAttribute("aria-pressed", k === b))));
  const big = (h) =>
    `<section class="mx0" aria-label="New task"><header><span class="s">New task, today</span><button class="ib" aria-label="Close">${ic("x")}</button></header>${h}<footer><span class="ft0" role="status"></span><button class="gb" data-nx>Save and add another</button><button class="gb pp" data-work="Added">${ic("plus")}<span>Add task</span></button></footer></section>`;
  const SB = `.mx0{position:absolute;inset:0;padding:26px 34px 24px;display:flex;flex-direction:column} .mx0 header,.mx0 footer{display:flex;align-items:center;gap:10px} .mx0 header .s{flex:1;font-size:15px} .ft0{flex:1;color:var(--tx);font-size:16px} .ib{width:46px;height:46px;border-radius:10px;display:grid;place-items:center;color:var(--hi);background:${W}.08)} .ib:hover{background:${W}.18)} .bt0{width:100%;font-size:46px;font-weight:250;letter-spacing:-.035em;min-height:70px} .ls0{display:flex;gap:4px;flex-wrap:wrap} .ls0 button{min-height:44px;padding:0 14px;border-radius:9px;color:var(--mu);font-size:16px} .ls0 button:hover{color:#fff} .ls0 [aria-pressed=true]{background:${W}.14);color:#fff} .lb0{color:var(--mu);font-size:14.5px;margin:16px 0 3px} .nt0{width:100%;min-height:62px;font-size:17px;color:var(--tx);padding:10px 0} .hb0{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;pointer-events:none;text-align:center} .hb0 b{font-weight:250;font-size:46px;letter-spacing:-.04em;color:#fff;line-height:1.1} `;
  const goB = (el, m) => {
    Z.wire(el, "rise");
    m.on(() => {
      const f = $(".ft0", el);
      if (f) f.textContent = `${clock(m.s)} to ${clock(m.s + m.L)}, ${dur(m.L)}. ${m.fit()}.`;
    });
    wireL(el, m);
    wireA(el);
    const nx = $("[data-nx]", el),
      ti = $(".bt0", el);
    if (nx)
      nx.onclick = () => {
        if (ti) {
          ti.value = "";
          ti.focus({ preventScroll: true });
        }
        const g = gaps.find((q) => q[0] >= m.s + m.L) || gaps[0];
        m.set(g[0]);
      };
    $(".ib", el).onclick = () => O.toast("Closing is a demo here");
  };
  const card = (pick) =>
    `<section class="cd0" aria-label="Call Mom"><header><input class="ti0" value="Call Mom" aria-label="Title" /><button class="ib" aria-label="Close">${ic("x")}</button></header><div class="pk0">${pick}</div><p class="ft0" role="status"></p><footer><button class="gb pp dnx">${ic("check")}<span>Done</span></button><button class="gb sq" aria-label="Later today" data-lt>${ic("later")}</button><button class="gb dl" data-hold="Deleted">${ic("trash")}<span>Hold to delete</span></button></footer></section>`;
  const SC = `.cd0{position:absolute;inset:22px;max-width:430px;margin:auto;padding:18px 20px 20px;border-radius:20px;display:flex;flex-direction:column;background:linear-gradient(140deg,rgba(96,94,96,.44),rgba(22,22,25,.7) 60%,rgba(52,46,42,.5));backdrop-filter:blur(22px) brightness(.72);box-shadow:0 24px 44px #000b,inset 0 1px 0 ${W}.32),inset 0 -20px 40px -28px ${W}.3)} .cd0 header{display:flex;align-items:center;gap:8px} .ti0{flex:1;font-size:25px;font-weight:300;min-height:46px;border-bottom:1px solid #0000} .ti0:hover{border-color:${W}.2)} .ti0:focus{border-color:${W}.7)} .ib{width:46px;height:46px;border-radius:12px;display:grid;place-items:center;color:var(--hi)} .ib:hover{background:${W}.16)} .pk0{position:relative;flex:1;min-height:0;margin:8px 0} .cd0 footer{display:flex;gap:8px} .cd0 .gb{background:#0d0e0f99} .cd0 .pp{background:${P};flex:1} .dl{flex:1.5;padding:0 12px} .cd0 .ft0{font-size:15px;min-height:30px;color:var(--tx);text-align:center} .hb0{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;pointer-events:none;text-align:center} .hb0 b{font-weight:250;font-size:36px;letter-spacing:-.04em;color:#fff;line-height:1.1} .hb0 span{color:var(--mu)} .ls0{display:flex;justify-content:center;gap:2px} .ls0 button{min-height:44px;padding:0 11px;border-radius:9px;color:var(--mu);font-size:15px} .ls0 button:hover{color:#fff} .ls0 [aria-pressed=true]{background:${W}.16);color:#fff} `;
  const goC = (el, m) => {
    el.classList.add("sky");
    Z.wire(el, "rise");
    const f = $("p.ft0", el),
      cd = $(".cd0", el),
      d = $(".dnx", el);
    m.on(() => (f.textContent = m.fit() + "."));
    wireL(el, m);
    Z.work(d, "Finished", null, 260);
    $("[data-lt]", el).onclick = () => {
      const g = gaps.find((q) => q[0] > m.s && q[1] - q[0] >= m.L) || gaps[0];
      m.set(g[0]);
    };
    $(".ib", el).onclick = () => O.toast("Closing is a demo here");
  };
  /* wheel for one value; drag, scroll, arrows */

  const hub = '<div class="hb0"><b></b><span></span></div>',
    hubOn = (el, m) =>
      m.on(() => {
        $(".hb0 b", el).textContent = clock(m.s);
        $(".hb0 span", el).textContent = `to ${clock(m.s + m.L)}, ${dur(m.L)}`;
      });
  X.set(
    {
      file: "editor",
      cols: 3,
      h: 520,
      lead: "Three different situations, so three different components. Making a task gets the whole screen. Opening one you already have is about its time, Done and Delete. A quick change happens around the task itself.",
    },
    [
      [
        "Words and a clock",
        "Write on the left, set the time on the big clock. Drag the arc to move it, its end to make it longer.",
        `${SB} .bd0{flex:1;display:grid;grid-template-columns:minmax(0,1fr) 430px;gap:40px;min-height:0;align-items:center} .dl0{position:relative;height:100%;max-height:430px;cursor:grab}`,
        big(
          `<div class="bd0"><div><input class="bt0" aria-label="Task name" placeholder="What needs doing?" value="Call Mom" /><textarea class="nt0" aria-label="Notes" placeholder="Notes, links, anything that helps"></textarea><div class="lb0">Length</div>${lens()}<div class="lb0">Area</div>${areas}</div><div class="dl0">${hub}</div></div>`,
        ),
        (el) => {
          const m = model(960, 30);
          goB(el, m);
          dial($(".dl0", el), m, { big: 1 });
          hubOn(el, m);
        },
        { wide: 1, h: 590 },
      ],
      [
        "Tape",
        "Pull time past a fixed line. Your energy and other tasks slide by as grain.",
        `${SC} .tp0{position:absolute;inset:0 0 50px;overflow:hidden;cursor:grab;touch-action:none;border-radius:12px;background:#0b0c0d99;box-shadow:inset 0 0 0 1px ${W}.08)} .tp0:active{cursor:grabbing} .tp0 b{position:absolute;left:50%;top:12px;translate:-50%;font-weight:250;font-size:38px;color:#fff;letter-spacing:-.04em;pointer-events:none;text-shadow:0 0 12px #0b0c0d,0 0 4px #0b0c0d} .ls0{position:absolute;left:0;right:0;bottom:0}`,
        card(`<div class="tp0" role="slider" tabindex="0" aria-label="Start time" aria-valuemin="0" aria-valuemax="1435"><b></b></div>${lens()}`),
        (el) => {
          const m = model(960, 30),
            d = $(".tp0", el),
            b = $("b", d);
          let p = m.s,
            dr = null;
          const PX = 2.1;
          goC(el, m);
          m.on(() => {
            b.textContent = clock(m.s);
            d.setAttribute("aria-valuenow", m.s);
            d.setAttribute("aria-valuetext", clock(m.s));
          });
          const cv = X.cv(d, (x, w, h, t, dt) => {
            p = to(p, m.s, 16, dt);
            const X1 = (q) => w * 0.36 + (q - p) * PX;
            for (let q = Math.floor((p - 90) / 5) * 5; q < p + 170; q += 5) {
              const f = q % 60 === 0,
                a = X1(q);
              x.fillStyle = `rgba(255,243,226,${f ? 0.9 : q % 15 ? 0.2 : 0.42})`;
              x.fillRect(a, h - (f ? 24 : q % 15 ? 9 : 15), 1, 24);
              if (f) {
                x.font = "400 13.5px Outfit";
                x.textAlign = "center";
                x.fillText(clock(q), a, h - 32);
              }
            }
            busy.forEach((k) => {
              x.fillStyle = "rgba(255,243,226,.09)";
              x.fillRect(X1(k.s), 64, (k.e - k.s) * PX, h - 118);
              x.fillStyle = "#c0bcb5";
              x.textAlign = "left";
              x.font = "400 14px Outfit";
              x.fillText(k.short, Math.max(X1(k.s) + 8, 8), 84);
            });
            x.strokeStyle = "#fff";
            x.lineWidth = 1.5;
            x.strokeRect(X1(p), 62, m.L * PX, h - 114);
          });
          Z.g(d, 1500, () => [0, 0, 0], {
            part: 0,
            k: 14,
            mod: (i, q, t, w, h) => {
              const M = p - 90 + R(i, 1) * 260,
                e = O.field.energy(1, M / 60);
              q.x = w * 0.36 + (M - p) * PX;
              q.y = h - 54 - e * (h - 128) * (i % 3 ? 1 : R(i, 2));
              q.b = i % 3 ? 0.7 : 0.22;
            },
          });
          d.prepend(cv.c);
          d.onpointerdown = (e) => {
            dr = { x: e.clientX, s: m.s };
            d.setPointerCapture(e.pointerId);
          };
          d.onpointermove = (e) => {
            if (dr) {
              const st = e.shiftKey ? 1 : 5;
              m.set(Math.round((dr.s - (e.clientX - dr.x) / PX) / st) * st);
            }
          };
          d.onpointerup = d.onpointercancel = () => (dr = null);
          d.onkeydown = (e) => {
            const s = step(e, m);
            if (s) m.set(m.s + s);
          };
          d.addEventListener(
            "wheel",
            (e) => {
              e.preventDefault();
              m.set(m.s + Math.sign(e.deltaY) * 5);
            },
            { passive: false },
          );
        },
      ],
      [
        "On the block",
        "A small bar docks under the task inside the planner. The task itself never moves away.",
        `.ob{position:absolute;left:24px;right:24px;top:50%;translate:0 -50%} .bl0{position:relative;height:104px;border-radius:7px;background:#2b2b2f;padding:15px 18px;box-shadow:0 12px 20px #0009,inset 0 0 0 1.5px ${W}.55);overflow:hidden} .bl0 b{position:relative;display:block;font-size:19px;font-weight:400;color:var(--hi)} .bl0 span{position:relative;color:var(--tx);font-size:15.5px} .br0{margin-top:10px;display:flex;gap:2px;padding:5px;border-radius:14px;background:linear-gradient(140deg,rgba(96,94,96,.5),rgba(26,26,29,.8));box-shadow:0 14px 26px #000a,inset 0 1px 0 ${W}.3)} .br0 button{flex:1;min-width:0;min-height:48px;border-radius:10px;display:grid;place-items:center;color:var(--hi);font-size:15px} .br0 button:hover{background:${W}.16)} .hd::before{border-radius:10px;z-index:-1} .hd{isolation:isolate;position:relative} .bh{position:absolute;left:24px;color:var(--mu);font-size:14.5px;top:26px;right:24px}`,
        `<div class="ob"><div class="bl0"><b>Call Mom</b><span role="status"></span></div><div class="br0" role="toolbar" aria-label="Quick changes"><button data-s="-5" aria-label="5 minutes earlier">${ic("up")}</button><button data-s="5" aria-label="5 minutes later">${ic("down")}</button><button data-n="-5" aria-label="5 minutes shorter">${ic("minus")}</button><button data-n="5" aria-label="5 minutes longer">${ic("plus")}</button><button class="kk" aria-label="Done">${ic("check")}</button><button class="kd" aria-label="Hold to delete">${ic("trash")}</button></div></div>`,
        (el) => {
          const m = model(),
            s = $(".bl0 span", el);
          let st = "";
          m.on(() => (s.textContent = st || `${clock(m.s)} to ${clock(m.s + m.L)}, ${dur(m.L)}`));
          const g = Z.g($(".bl0", el), 1700, () => [0, 0, 0], {
            mod: (i, q, t, w, h) => {
              const u = R(i, 1);
              q.x = u * w * clamp(m.L / 60, 0.1, 1);
              q.y = h - 3 - R(i, 2) ** 2.4 * h * 0.5;
              q.b = 0.3 + 0.6 * (1 - R(i, 2));
            },
          });
          const bk = (t) => {
            st = t;
            m.set();
            g.burst(180, 60, 480);
            setTimeout(() => {
              st = "";
              m.set();
            }, 1500);
          };
          $$("[data-s]", el).forEach((b) => (b.onclick = () => m.set(m.s + +b.dataset.s)));
          $$("[data-n]", el).forEach((b) => (b.onclick = () => m.set(null, m.L + +b.dataset.n)));
          $(".kk", el).onclick = () => bk("Finished");
          Z.hold($(".kd", el), () => bk("Deleted"), { word: null });
        },
        { h: 480 },
      ],
    ],
  );
})();
