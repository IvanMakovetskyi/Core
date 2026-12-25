(function () {
  const { clock, dur, clamp, to, mix, $ } = O,
    { TAU } = Z,
    R = K.R,
    NOW = O.now,
    w1 = (a) => `rgba(255,243,226,${a})`,
    EM = "#ff7a3c",
    A = (m) => (m / 1440) * TAU - TAU / 4;
  /* o: task "grain" | "line", hub "grain" | "type", inner "energy" | "", names */
  const ring = (el, o) => {
    const D = Z.day(),
      T = D.T,
      NH = o.hub === "grain" ? 1500 : 0,
      NT = o.task === "grain" ? 4200 : 0,
      NE = o.inner ? 2600 : 0,
      NN = o.names ? 2600 : 0,
      n = NH + NT + NE + NN,
      g = {};
    let hv = null,
      dr = null,
      ghost = null,
      key = "",
      kb = 0,
      txt = () => [0, 0, 0],
      txt2 = txt;
    el.style.touchAction = "none";
    Object.assign(el, { tabIndex: 0 });
    el.setAttribute("role", "application");
    el.setAttribute("aria-label", "Day ring. Up and down choose a task, left and right move it, plus and minus change its length.");
    el.style.outlineOffset = "-4px";
    const live = X.E("span", "sr", el);
    live.setAttribute("role", "status");
    const tag = X.E("span", "rt", el),
      W0 = [0, 0],
      sum = T.reduce((a, t) => a + t.e - t.s + 8, 0),
      own = [...Array(NT)].map((_, i) => {
        let v = R(i, 41) * sum,
          k = 0;
        while (k < T.length - 1 && (v -= T[k].e - T[k].s + 8) > 0) k++;
        return k;
      });
    const cur = () => (dr && dr.t) || hv || T.find((t) => t.now),
      P = (r, a) => [g.cx + Math.cos(a) * r, g.cy + Math.sin(a) * r];
    const lines = () => {
      const c = cur(),
        f = c.now && !dr && hv !== c;
      return [
        c.title.length > 22 ? c.short : c.title,
        f ? dur(c.e - NOW) : clock(c.s),
        f ? `left, until ${clock(c.e)}` : `to ${clock(c.e)}, ${dur(c.e - c.s)}`,
      ];
    };
    /* sections first, on their own canvas */
    const sec = X.cv(el, (x, w, h, t, dt, m) => {
      const S = Math.min(w, h) / 2 - (o.inner ? 46 : 16);
      Object.assign(g, { w, h, cx: w / 2, cy: h / 2, S, r1: S * 0.95, r0: S * (o.task === "grain" ? 0.74 : 0.86) });
      D.tick(dt);
      if (!dr && !kb) {
        const f = m.in ? hit(m.x, m.y) : null;
        hv = f && f.t;
        ghost = f && f.free ? f.m : null;
        el.style.cursor = f ? (f.edge ? "ew-resize" : f.t ? (f.t.done ? "default" : "grab") : "copy") : "";
      }
      const arc = (r, a, b, c, W, cap = "butt") => {
        x.beginPath();
        x.arc(g.cx, g.cy, r, A(a), A(b));
        x.strokeStyle = c;
        x.lineWidth = W;
        x.lineCap = cap;
        x.stroke();
      };
      if (o.back) o.back(x, g, arc);
      for (let i = 0; i < 96; i++) {
        const big = i % 12 === 0,
          a = A(i * 15),
          q0 = P(g.r1 + 6, a),
          q1 = P(g.r1 + (big ? 13 : 9), a);
        x.beginPath();
        x.moveTo(...q0);
        x.lineTo(...q1);
        x.strokeStyle = w1(big ? 0.8 : 0.24);
        x.lineWidth = 1;
        x.stroke();
      }
      for (const k of T) {
        const on = k === cur(),
          pl = on ? 1 : 0.42,
          [rp, ra, wp, wa] = o.task === "grain" ? [g.r1 - 1, g.r0 + 1, 2, 3] : [g.r1 - 5, g.r1 - 14, 4, 5];
        k.h = to(k.h || 0, on ? 1 : 0, 10, dt);
        arc(rp, k.a + 1.5, k.b - 1.5, w1(k.done ? 0.22 : pl), wp + k.h * 1.5);
        if (k.rs != null) arc(ra, k.rs, Math.max(k.rs + 2, k.re), k.now ? EM : "#ece6db", wa + (o.task === "grain" ? 0 : k.h * 2));
      }
      if (ghost != null) {
        const q = Z.at(T, ghost);
        if (!q) arc((g.r0 + g.r1) / 2, ghost, ghost + 30, w1(0.28), (g.r1 - g.r0) * 0.7);
      }
      const hand = A(NOW),
        a0 = P(g.r0 - 10, hand),
        a1 = P(g.r1 + 16, hand);
      x.beginPath();
      x.moveTo(...a0);
      x.lineTo(...a1);
      x.strokeStyle = "#fff";
      x.lineWidth = 2;
      x.stroke();
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.font = "400 13.5px Outfit";
      x.fillStyle = "#9a9790";
      if (!o.names) [0, 6, 12, 18].forEach((q) => x.fillText(clock(q * 60), ...P(o.inner ? g.r1 + 27 : g.r0 - 26, A(q * 60))));
      const L = lines();
      if (o.hub === "grain") {
        x.font = "400 15px Outfit";
        x.fillStyle = "#c0bcb5";
        x.fillText(L[0], g.cx, g.cy - S * 0.26);
        x.fillStyle = "#9a9790";
        x.fillText(L[2], g.cx, g.cy + S * 0.27);
        if (L[1] !== key) {
          key = L[1];
          txt = X.text(key, 400, 0.8);
          grain && grain.show();
        }
      } else if (!o.names) {
        x.font = "400 15px Outfit";
        x.fillStyle = "#c0bcb5";
        x.fillText(L[0], g.cx, g.cy - S * 0.2);
        x.fillStyle = "#9a9790";
        x.fillText(L[2], g.cx, g.cy + S * 0.22);
        x.font = `250 ${S * 0.26}px Outfit`;
        x.fillStyle = "#f3eee6";
        x.fillText(L[1], g.cx, g.cy + 2);
      } else {
        if (L.join() !== key) {
          key = L.join();
          const c = cur(),
            ws = c.title.split(" "),
            hf = Math.ceil(ws.length / 2);
          txt = X.text(ws.length > 2 ? ws.slice(0, hf).join(" ") : c.title, 500, 0.86);
          txt2 = X.text(ws.length > 2 ? ws.slice(hf).join(" ") : L[1], 500, 0.86);
          g.two = ws.length > 2;
          grain && grain.show();
        }
        x.font = "400 16px Outfit";
        x.fillStyle = "#c0bcb5";
        x.fillText(g.two && !/^left/.test(L[2]) ? `${clock(cur().s)} ${L[2]}` : L[2], g.cx, g.cy + S * 0.36);
      }
      if (dr) {
        const q = P(g.r1 + 2, A(dr.edge ? dr.t.b : dr.t.a));
        tag.textContent = `${clock(dr.edge ? dr.t.e : dr.t.s)}${dr.fine ? ", 1 min steps" : ""}`;
        tag.style.cssText = `left:${q[0]}px;top:${q[1]}px;opacity:1`;
      } else tag.style.opacity = 0;
    });
    const grain = n
      ? Z.g(
          el,
          n,
          (i, w, h) => {
            const S = Math.min(w, h) / 2 - 16;
            if (i < NH) {
              const b = [S * 0.96, S * 0.42],
                p = txt(i, b[0], b[1]);
              return [w / 2 - b[0] / 2 + p[0], h / 2 - b[1] / 2 + p[1], p[2]];
            }
            if (i >= NH + NT + NE) {
              const j = i - NH - NT - NE,
                up = j % 2,
                b = [S * 1.36, S * 0.28],
                p = (up ? txt : txt2)(j, b[0], b[1]);
              return [w / 2 - b[0] / 2 + p[0], h / 2 - S * 0.03 + (up ? -b[1] : 0) + p[1], p[2]];
            }
            return [w / 2, h / 2, 0.5];
          },
          {
            k: 9,
            drift: 0.35,
            part: 20,
            mod: (i, q) => {
              if (!g.S || i < NH) return;
              const j = i - NH;
              if (j < NT) {
                const t = T[own[j]],
                  u = R(i, 1),
                  v = R(i, 2),
                  m = t.a + 1.5 + u * (t.b - t.a - 3),
                  r = mix(g.r0 + 7, g.r1 - 6, t.h > 0.5 ? v : 0.06 + v * 0.88),
                  a = A(m);
                q.x = g.cx + Math.cos(a) * r;
                q.y = g.cy + Math.sin(a) * r;
                q.e = t.now && m < NOW ? 1 : 0;
                q.b = t.done ? 0.2 : t.now ? (q.e ? 1 : 0.35) : 0.36 + t.u * 0.07 + (t.h || 0) * 0.3;
                return;
              }
              if (j < NT + NE) {
                const u = R(i, 1),
                  m = u * 1440,
                  e = O.field.energy(1, m / 60),
                  a = A(m),
                  top = R(i, 2) < 0.4,
                  r =
                    o.inner === "in"
                      ? g.r0 - 40 - (1 - 0) * 0 - e * g.S * 0.3 * (top ? 1 : R(i, 3))
                      : g.r0 - 12 - e * g.S * 0.3 * (top ? 1 : R(i, 3));
                q.x = g.cx + Math.cos(a) * r;
                q.y = g.cy + Math.sin(a) * r;
                q.b = (top ? 0.75 : 0.25) * (m < NOW ? 0.5 : 1) * Math.min(1, e * 6);
                q.e = Math.abs(m - NOW) < 5;
              }
            },
          },
        )
      : null;
    el.prepend(sec.c);
    const hit = (x, y) => {
        const d = Math.hypot(x - g.cx, y - g.cy);
        if (d < g.r0 - 18 || d > g.r1 + 20) return null;
        const m = K.minuteAt(x, y, g.cx, g.cy),
          px = 1440 / (TAU * g.r1),
          t = T.find((k) => m >= k.s - 4 * px && m <= k.e + 6 * px);
        if (t) return { t, m, edge: !t.done && Math.abs(m - t.e) < 7 * px && t.e - t.s > 12 };
        return m > NOW + 10 && m < 1410 ? { free: 1, m: Math.round((m - 15) / 5) * 5 } : null;
      },
      at = (e) => {
        const r = el.getBoundingClientRect();
        return [e.clientX - r.left, e.clientY - r.top];
      };
    el.addEventListener("pointerdown", (e) => {
      kb = 0;
      const p = at(e),
        f = hit(...p);
      if (!f) return;
      if (f.free) {
        if (f.m > 1410) return;
        const t = D.add(f.m);
        hv = t;
        if (grain && NT) for (let j = 0; j < NT; j++) if (R(j, 55) < 0.05) own[j] = T.length - 1;
        grain && grain.burst(...p, 160, 60);
        return;
      }
      if (f.t.done || (f.t.now && !f.edge)) return;
      dr = { t: f.t, edge: f.edge, m: f.m, s: f.t.s, e: f.t.e, S: D.snap() };
      D.ok = null;
      el.setPointerCapture(e.pointerId);
      el.style.cursor = "grabbing";
    });
    el.addEventListener("pointermove", (e) => {
      if (!dr) return;
      const p = at(e);
      let d = K.minuteAt(p[0], p[1], g.cx, g.cy) - dr.m;
      if (d > 720) d -= 1440;
      if (d < -720) d += 1440;
      dr.fine = e.shiftKey || Math.hypot(p[0] - g.cx, p[1] - g.cy) < g.r0 - 50;
      dr.edge ? D.size(dr.t, dr.e + d, dr.S, dr.fine ? 1 : 5) : D.move(dr.t, dr.s + d, dr.S, dr.fine ? 1 : 5);
    });
    ["pointerup", "pointercancel"].forEach((k) =>
      el.addEventListener(k, () => {
        if (dr) live.textContent = lines().join(" ");
        dr = null;
      }),
    );
    el.addEventListener("keydown", (e) => {
      const op = T.filter((t) => !t.done).sort((a, b) => a.s - b.s),
        k = e.key;
      if (k === "ArrowUp" || k === "ArrowDown") {
        kb = 1;
        hv = op[(op.indexOf(hv) + (k === "ArrowDown" ? 1 : -1) + op.length) % op.length];
      } else if (hv && /ArrowLeft|ArrowRight|[+=-]/.test(k)) {
        const st = e.shiftKey ? 1 : 5,
          S = D.snap();
        D.ok = null;
        if (/Arrow/.test(k)) {
          if (!hv.now) D.move(hv, hv.s + (k === "ArrowRight" ? st : -st), S, st);
        } else D.size(hv, hv.e + (k === "-" ? -st : st), S, st);
      } else return;
      e.preventDefault();
      live.textContent = lines().join(" ");
      if (O.reduced) O.kick();
    });
    el.addEventListener("blur", () => {
      kb = 0;
    });
    el.addEventListener("pointermove", () => {
      kb = 0;
    });
  };
  const track = (x, g) => {
    x.beginPath();
    x.arc(g.cx, g.cy, g.r1 - 5, 0, TAU);
    x.strokeStyle = w1(0.07);
    x.lineWidth = 1;
    x.stroke();
    x.beginPath();
    x.arc(g.cx, g.cy, g.r1 - 14, 0, TAU);
    x.stroke();
  };
  const css =
      ".rt{position:absolute;z-index:3;translate:-50% -130%;background:#ece6db;color:#1b1a18;padding:4px 11px;border-radius:20px;font-size:14.5px;white-space:nowrap;pointer-events:none;opacity:0}",
    I = (n, w, o) => [n, w, css, "", (el) => ring(el, o)];
  X.set(
    {
      file: "ring",
      cols: 3,
      h: 440,
      lead: "The plan is now a hairline on the outside and what really happened a thin line inside. You wrote that text should be grain, and I was not sure whether you meant the words or the tasks, so the five cover both. Drag a task to move it, its end to change the length, or click free time to add one. Move toward the centre while dragging for one minute steps.",
    },
    [I("Grain words", "The time in the middle is grain. Tasks are only the two thin lines.", { task: "line", hub: "grain", back: track })],
  );
})();
