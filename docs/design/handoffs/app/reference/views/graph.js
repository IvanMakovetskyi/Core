/* Knowledge graph: how notes hold together, and where they do not yet. */
(function () {
  const { ic, $, $$, clamp, mix, to } = O,
    { esc, c, g } = P,
    E = X.E,
    R = K.R,
    T = Z.TAU,
    N = D.notes,
    S = D.subjects,
    LK = [];
  N.forEach((n) =>
    n.links.forEach((k) => {
      if (!LK.some(([a, b]) => (a === n.id && b === k) || (a === k && b === n.id))) LK.push([n.id, k]);
    }),
  );
  const WHY = {
      "0-1": "Both say detail has a cost",
      "1-3": "The tide shows when the budget is full",
      "3-7": "Sleep decides where the peaks fall",
      "1-4": "They disagree about training",
      "2-6": "Many samples make a shape you can trust",
      "1-8": "A question from the agent also costs attention",
      "0-2": "Grain is how the data is drawn",
    },
    why = (a, b) => WHY[[Math.min(a, b), Math.max(a, b)].join("-")] || "One mentions the other",
    near = (k) => LK.filter((l) => l.includes(k)).map(([a, b]) => (a === k ? b : a)),
    SUG = [
      [12, 10, "Both are plans for this winter"],
      [13, 9, "Both are about quiet"],
      [11, 7, "The seminar used a sleep study"],
    ];
  /* one fixed layout, settled once with springs */
  const POS = N.map((n, i) => {
    const a = (n.subject / S.length) * T - 1.9;
    return [0.5 + Math.cos(a) * 0.27 + (R(i, 91) - 0.5) * 0.2, 0.5 + Math.sin(a) * 0.29 + (R(i, 92) - 0.5) * 0.2];
  });
  for (let k = 0; k < 320; k++) {
    for (let i = 0; i < N.length; i++)
      for (let j = i + 1; j < N.length; j++) {
        const dx = (POS[j][0] - POS[i][0]) * 1.6,
          dy = POS[j][1] - POS[i][1],
          d = Math.hypot(dx, dy) || 0.01,
          f = d < 0.27 ? (0.27 - d) * 0.09 : 0;
        POS[i][0] -= (dx / d) * f * 0.6;
        POS[i][1] -= (dy / d) * f;
        POS[j][0] += (dx / d) * f * 0.6;
        POS[j][1] += (dy / d) * f;
      }
    LK.forEach(([a, b]) => {
      const dx = POS[b][0] - POS[a][0],
        dy = POS[b][1] - POS[a][1];
      POS[a][0] += dx * 0.012;
      POS[a][1] += dy * 0.012;
      POS[b][0] -= dx * 0.012;
      POS[b][1] -= dy * 0.012;
    });
    POS.forEach((p) => {
      p[0] = clamp(mix(p[0], 0.5, 0.003), 0.07, 0.93);
      p[1] = clamp(mix(p[1], 0.5, 0.004), 0.1, 0.88);
    });
  }
  const rad = (n) => 12 + Math.sqrt(n.words) * 1.25;
  /* the living map. st: {x, y, z, on: Set|null, hot, extra:[[a,b]]} */
  const map = (el, st, n = 7600) => {
    const sum = N.reduce((a, k) => a + rad(k), 0),
      own = [...Array(n)].map((_, i) => {
        if (i % 3 === 0) return -1 - (Math.floor(R(i, 51) * (LK.length + SUG.length)) % (LK.length + SUG.length));
        let q = R(i, 52) * sum,
          j = 0;
        while (j < N.length - 1 && (q -= rad(N[j])) > 0) j++;
        return j;
      });
    const p = (k, w, h) => [w / 2 + (POS[k][0] - 0.5) * w * st.cz + st.cx, h / 2 + (POS[k][1] - 0.5) * h * st.cz + st.cy];
    st.cx ??= st.x;
    st.cy ??= st.y;
    st.cz ??= st.z;
    const G = Z.g(el, n, () => [0, 0, 0], {
      k: 8,
      part: 20,
      pre: (t, dt, w, h) => {
        st.cx = to(st.cx, st.x, 9, dt);
        st.cy = to(st.cy, st.y, 9, dt);
        st.cz = to(st.cz, st.z, 9, dt);
        st.lab && st.lab(p, w, h);
      },
      mod: (i, o, t, w, h) => {
        const k = own[i],
          a = R(i, 1),
          b = R(i, 2);
        if (k < 0) {
          const j = -k - 1,
            sg = j >= LK.length,
            l = sg ? SUG[j - LK.length] : LK[j],
            A = p(l[0], w, h),
            B = p(l[1], w, h),
            bend = (R(j, 5) - 0.5) * 0.24,
            m = Math.sin(a * Math.PI);
          o.x = mix(A[0], B[0], a) - (B[1] - A[1]) * bend * m;
          o.y = mix(A[1], B[1], a) + (B[0] - A[0]) * bend * m;
          const vis = !st.on || (st.on.has(l[0]) && st.on.has(l[1])),
            hot = st.hot != null && l.includes(st.hot);
          o.b = sg
            ? st.sug && (st.took || []).indexOf(j - LK.length) < 0
              ? Math.floor(a * 26) % 2
                ? 0.55
                : 0
              : (st.took || []).includes(j - LK.length)
                ? 0.55
                : 0
            : vis
              ? hot
                ? 0.95
                : st.hot != null
                  ? 0.13
                  : 0.32
              : 0.03;
          return;
        }
        const c0 = p(k, w, h),
          r = rad(N[k]) * (0.55 + st.cz * 0.5) * Math.sqrt(b) * (k === st.hot ? 1.25 : 1);
        o.x = c0[0] + Math.cos(a * T) * r;
        o.y = c0[1] + Math.sin(a * T) * r;
        const nb = st.hot == null || k === st.hot || near(st.hot).includes(k);
        o.b = (!st.on || st.on.has(k) ? 1 : 0.1) * (nb ? 1.05 - b * 0.55 : 0.28);
      },
    });
    G.p = p;
    return G;
  };
  const labels = (el, st, pick) => {
      const L = N.map((n) => {
        const b = E("button", "gl0", el, esc(n.title));
        b.dataset.note = n.id;
        b.onclick = (e) => {
          e.stopPropagation();
          pick(n.id);
        };
        b.onpointerenter = () => {
          if (st.lock == null) st.hot = n.id;
        };
        b.onpointerleave = () => {
          if (st.lock == null) st.hot = null;
        };
        b.onfocus = b.onpointerenter;
        b.onblur = b.onpointerleave;
        return b;
      });
      st.lab = (p, w, h) =>
        L.forEach((b, k) => {
          const q = p(k, w, h),
            r = rad(N[k]) * (0.55 + st.cz * 0.5);
          b.style.transform = `translate(${q[0]}px,${q[1] + r * 0.72}px) translate(-50%,0)`;
          const nb = st.hot == null || k === st.hot || near(st.hot).includes(k);
          b.style.opacity = st.on && !st.on.has(k) ? 0.12 : nb ? 1 : w < 700 ? 0 : 0.35;
        });
    },
    pan = (el, st, tap) => {
      let d = null;
      el.style.touchAction = "none";
      el.addEventListener("pointerdown", (e) => {
        if (e.target.closest("button,input")) return;
        d = [e.clientX - st.x, e.clientY - st.y, 0];
        el.setPointerCapture(e.pointerId);
      });
      el.addEventListener("pointermove", (e) => {
        if (!d) return;
        const x = e.clientX - d[0],
          y = e.clientY - d[1];
        if (Math.abs(x - st.x) + Math.abs(y - st.y) > 2) d[2] = 1;
        st.x = x;
        st.y = y;
        O.reduced && O.kick();
      });
      el.addEventListener("pointerup", () => {
        if (d && !d[2] && tap) tap();
        d = null;
      });
      el.addEventListener(
        "wheel",
        (e) => {
          e.preventDefault();
          const r = el.getBoundingClientRect(),
            k = clamp(st.z * Math.exp(-e.deltaY * 0.0014), 0.6, 3.2),
            f = k / st.z,
            mx = e.clientX - r.left - r.width / 2,
            my = e.clientY - r.top - r.height / 2;
          st.x = mx - (mx - st.x) * f;
          st.y = my - (my - st.y) * f;
          st.z = k;
        },
        { passive: false },
      );
    };
  const CSS = `.gl0{position:absolute;left:0;top:0;z-index:2;min-height:40px;padding:9px 10px;font-size:15.5px;color:var(--hi);white-space:nowrap;text-shadow:0 0 6px #17181a,0 0 3px #17181a,0 0 10px #17181a;transition:opacity .25s} .gl0:hover{color:#fff} .mp0{position:absolute;inset:0;cursor:grab;overflow:hidden} .mp0:active{cursor:grabbing} `;
  P.G = { map, labels, pan, near, why, rad, POS, CSS, SUG, LK };
  P.keep("graph", []);
})();
