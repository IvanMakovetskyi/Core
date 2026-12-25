/* Runs the approved components: cells, moving light, and small canvases that only work while visible. Demo data only. */
(function () {
  const { $, $$, clamp, jitter } = O,
    X = (window.X = {}),
    R = K.R,
    E = (t, c, p, h = "") => {
      const e = document.createElement(t);
      e.className = c;
      e.innerHTML = h;
      p && p.append(e);
      return e;
    };
  X.E = E;
  /* one loop for the whole page; every job sleeps while its cell is off screen */
  const jobs = new Map(),
    io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          const j = jobs.get(e.target);
          if (j) j.on = e.isIntersecting;
          if (O.reduced && e.isIntersecting) O.kick();
        }),
      { rootMargin: "60px" },
    );
  if (O.reduced)
    ["pointermove", "pointerdown", "pointerup", "click", "input", "keydown", "wheel", "resize"].forEach((n) =>
      addEventListener(
        n,
        () => {
          O.kick();
          setTimeout(O.kick, 60);
        },
        { passive: true },
      ),
    );
  X.run = (el, fn) => {
    jobs.set(el, {
      fn: jobs.has(el)
        ? ((a) => (t, d) => {
            a(t, d);
            fn(t, d);
          })(jobs.get(el).fn)
        : fn,
      on: O.reduced,
    });
    io.observe(el);
  };
  O.loop((t, dt) => jobs.forEach((j) => j.on && j.fn(t, dt)));
  X.cv = (el, draw) => {
    const c = E("canvas", "cvx");
    el.prepend(c);
    const S = O.fit(c),
      x = c.getContext("2d"),
      m = { x: -999, y: -999, in: false };
    el.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect();
      m.x = e.clientX - r.left;
      m.y = e.clientY - r.top;
      m.in = true;
    });
    el.addEventListener("pointerleave", () => {
      m.in = false;
      m.x = m.y = -999;
    });
    X.run(c, (t, dt) => {
      if (!S.w) return;
      x.setTransform(S.d, 0, 0, S.d, 0, 0);
      x.clearRect(0, 0, S.w, S.h);
      draw(x, S.w, S.h, t, dt, m);
    });
    return { c, S, m };
  };
  /* grains on plain canvas: gen(i, w, h) = [x, y, light, ember]. They travel, settle, and part around the pointer. */
  X.gr = (el, n, gen, { size = 1.25, k = 5, drift = 0.6 } = {}) => {
    const px = new Float32Array(n),
      py = new Float32Array(n),
      tx = new Float32Array(n),
      ty = new Float32Array(n),
      b = new Uint8Array(n),
      z = { gen };
    let ord = [],
      W = 0,
      H = 0,
      first = true;
    const aim = () => {
      if (!W) return;
      for (let i = 0; i < n; i++) {
        const g = z.gen(i, W, H);
        tx[i] = g[0];
        ty[i] = g[1];
        b[i] = clamp(Math.round((g[2] ?? 0.6) * 9), 0, 9) + (g[3] ? 10 : 0);
        if (first) {
          px[i] = g[0] + (R(i, 71) - 0.5) * W * 0.3;
          py[i] = H * 1.05 + R(i, 72) * 20;
          if (O.reduced) {
            px[i] = g[0];
            py[i] = g[1];
          }
        }
      }
      first = false;
      ord = [...Array(n).keys()].sort((p, q) => b[p] - b[q]);
    };
    z.show = (g) => {
      if (g) z.gen = g;
      aim();
      if (O.reduced) O.kick();
    };
    const q = X.cv(el, (x, w, h, t, dt, m) => {
      if (w !== W || h !== H) {
        W = w;
        H = h;
        aim();
      }
      let last = -1;
      for (const i of ord) {
        const f = O.reduced ? 1 : 1 - Math.exp(-dt * k * (0.55 + R(i, 73) * 0.9));
        let gx = tx[i] + Math.sin(t * 0.9 + i) * drift,
          gy = ty[i] + Math.cos(t * 0.8 + i * 1.7) * drift;
        const dx = gx - m.x,
          dy = gy - m.y,
          d = dx * dx + dy * dy;
        if (d < 900) {
          const s = ((1 - d / 900) * 15) / (Math.sqrt(d) + 1);
          gx += dx * s * 0.6;
          gy += dy * s * 0.6;
        }
        px[i] += (gx - px[i]) * f;
        py[i] += (gy - py[i]) * f;
        if (b[i] !== last) {
          last = b[i];
          x.fillStyle = last > 9 ? `rgba(255,122,60,${0.3 + (last - 10) * 0.078})` : `rgba(255,246,232,${0.05 + last * 0.105})`;
        }
        x.fillRect(px[i], py[i], size, size);
      }
    });
    z.c = q.c;
    z.m = q.m;
    font0.then(() => z.show());
    return z;
  };
  /* grain text is measured from the real font, so it is built again once Outfit has arrived */
  let ready = false;
  const font0 = document.fonts.load("400 20px Outfit").then(
    () => {
      ready = true;
    },
    () => {},
  );
  X.text = (str, font = 300, cap = 0.6) => {
    let pts = null,
      kw = 0,
      kr = false;
    return (i, w, h) => {
      if (!pts || kw !== w || kr !== ready) {
        kw = w;
        kr = ready;
        const c = document.createElement("canvas"),
          W = (c.width = Math.max(1, w | 0)),
          H = (c.height = Math.max(1, h | 0)),
          x = c.getContext("2d", { willReadFrequently: true });
        let s = H * cap;
        x.font = `${font} ${s}px Outfit`;
        const mw = x.measureText(str).width;
        if (mw > W * 0.88) s *= (W * 0.88) / mw;
        x.font = `${font} ${s}px Outfit`;
        x.textAlign = "center";
        x.textBaseline = "middle";
        x.fillText(str, W / 2, H / 2);
        const d = x.getImageData(0, 0, W, H).data;
        pts = [];
        for (let k = 0; k < W * H; k++) if (d[k * 4 + 3] > 120) pts.push(k);
      }
      if (!pts.length) return [w / 2, h / 2, 0];
      const k = pts[Math.floor(R(i, 5) * pts.length)];
      return [(k % (w | 0)) + R(i, 6), Math.floor(k / (w | 0)) + R(i, 7), 0.55 + 0.45 * R(i, 8)];
    };
  };

  /* grain diagrams shared by keys, widgets and the diagram sheet; r = {l, t, b, r} insets */
  const M = O.money,
    cum = M.daily.reduce((a, v) => (a.push((a.at(-1) || 0) + v), a), []);
  X.cum = cum;
  X.G = {
    pace: (i, w, h) => {
      const u = R(i, 1),
        y = (v) => h * 0.92 - (v / M.budget) * h * 0.86,
        x = (d) => w * 0.05 + (d / 31) * w * 0.9;
      if (i % 5 === 0) return [x(u * 31), y(u * M.budget) + (R(i, 2) - 0.5) * 2, 0.35];
      const f = u * 21.99,
        d = Math.floor(f),
        a = d ? cum[d - 1] : 0,
        v = a + (cum[d] - a) * Math.min(1, (f % 1) * 1.6);
      if (i % 5 < 3) return [x(f), y(v) + (R(i, 2) - 0.5) * 2.6, 1, f > 21 ? 1 : 0];
      const q = R(i, 2) ** 1.6;
      return [x(f), y(v) + (h * 0.93 - y(v)) * q, 0.38 * (1 - q)];
    },
    ridge: (i, w, h, f = O.field.focus) => {
      const d = i % 7,
        u = R(i, 1),
        v = f(d, 6 + u * 18),
        y0 = h * (0.42 + d * 0.085),
        sh = (6 - d) * w * 0.018,
        q = R(i, 2) < 0.62 ? 1 : R(i, 3);
      return [w * 0.05 + sh + u * w * 0.71, y0 - v * h * 0.36 * q + (R(i, 4) - 0.5) * 1.4, d === 3 ? 1 : 0.42 * (q < 1 ? q * 0.6 : 1)];
    },
    heat: (i, w, h, f = O.field.focus) => {
      let d = 0,
        c = 0;
      for (let k = 0; k < 7; k++) {
        d = Math.floor(R(i, k * 2 + 1) * 7);
        c = Math.floor(R(i, k * 2 + 2) * 18);
        if (R(i, 40 + k) < f(d, 6 + c) + 0.03) break;
      }
      const cw = (w * 0.9) / 18,
        ch = (h * 0.86) / 7;
      return [w * 0.05 + (c + 0.06 + R(i, 31) * 0.86) * cw, h * 0.07 + (d + 0.07 + R(i, 32) * 0.84) * ch, 0.3 + 0.7 * f(d, 6 + c)];
    },
    comets: (i, w, h) => {
      const g = i % 4,
        p = O.goals[g].p,
        u = R(i, 1) ** 0.6,
        y = h * (0.17 + g * 0.22),
        sp = (1 - u) * 0 + u * u * h * 0.055;
      if (i % 9 === 0) return [w * (0.05 + (p + R(i, 1) * (1 - p)) * 0.9), y, 0.16];
      return [w * (0.05 + u * p * 0.9), y + (R(i, 2) + R(i, 3) - 1) * sp, 0.25 + 0.75 * u ** 3];
    },
    towers: (i, w, h) => {
      const c = Math.floor(R(i, 1) * 30),
        hr = 6 + (c / 30) * 18,
        v = O.field.energy(1, hr),
        q = R(i, 2) ** 0.8,
        now = hr >= 14 && hr < 15.6;
      return [w * (0.05 + ((c + 0.15 + R(i, 3) * 0.6) / 30) * 0.9), h * 0.93 - q * v * h * 0.86, hr < 14 ? 0.3 : 0.5 + 0.5 * q, now ? 1 : 0];
    },
  };

  /* the light: raised parts cast shadows away from it */
  let lx = 500,
    ly = -60;
  const lamp = () => {
    for (const e of $$(".v .lit, .v .sunk")) {
      const b = e.getBoundingClientRect();
      if (b.bottom < -80 || b.top > innerHeight + 80) continue;
      const dx = b.left + b.width / 2 - lx,
        dy = b.top + b.height / 2 - ly,
        d = Math.hypot(dx, dy) || 1,
        h = +(e.dataset.h || 3),
        ux = dx / d,
        uy = dy / d,
        n = h * 5,
        s = e.style;
      if (e.classList.contains("sunk")) {
        s.setProperty("--in", `inset ${ux * 5}px ${uy * 5}px 12px #000c, inset ${-ux}px ${-uy}px 0 rgba(255,243,226,.09)`);
        continue;
      }
      s.setProperty("--px", lx - b.left + "px");
      s.setProperty("--py", ly - b.top + "px");
      s.setProperty("--h", h);
      s.setProperty("--sh", [0.35, 0.7, 1].map((k) => `${ux * n * k}px ${uy * n * k}px ${n * k * 1.5}px rgba(4,4,6,.4)`).join(","));
    }
  };
  let lq = 0;
  const ask = () => {
    if (!lq)
      lq = requestAnimationFrame(() => {
        lq = 0;
        lamp();
      });
  };
  addEventListener("pointermove", (e) => {
    lx = e.clientX;
    ly = e.clientY;
    ask();
  });
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  X.lamp = ask;

  /* choice helper: keeps aria-pressed, and moves <i> under the active button */
  X.sw = (el, on, start = 0) => {
    const bs = $$("[data-i]", el),
      i = $("i.th", el),
      z = { v: start };
    z.set = (v) => {
      z.v = (v + bs.length) % bs.length;
      bs.forEach((b, k) => b.setAttribute("aria-pressed", k === z.v));
      el.style.setProperty("--i", z.v);
      const a = bs[z.v];
      if (i && a.offsetWidth) {
        i.style.setProperty("--x", a.offsetLeft + "px");
        i.style.setProperty("--y", a.offsetTop + "px");
        i.style.width = a.offsetWidth + "px";
        i.style.setProperty("--w", a.offsetWidth + "px");
      }
      on && on(z.v, a);
    };
    bs.forEach((b, k) => b.addEventListener("click", () => z.set(k)));
    z.set(start);
    document.fonts.ready.then(() => z.set(z.v));
    return z;
  };
  /* One page holds every component. ?only=B23 or ?only=B23,T21 shows just those. */
  const IDS = {
      buttons: ["B23"],
      switches: ["S22"],
      keys: ["K21"],
      widgets: ["W21", "W22", "W25", "W26", "W27", "W28"],
      diagrams: ["D21", "D22", "D23", "D24", "D25", "D26", "D27", "D28", "D29", "D30", "D31", "D32", "D33", "D39", "D40", "D41"],
      ring: ["R22"],
      column: ["C23"],
      tasks: ["T21"],
      editor: ["E21", "E26", "E30"],
      capture: ["N25"],
      bar: ["H21"],
      notices: ["M21", "M24", "M26", "M28", "M30", "M31", "M32"],
      parts: [
        "G01",
        "G02",
        "G03",
        "G04",
        "G05",
        "G07",
        "G08",
        "G09",
        "G10",
        "G11",
        "G13",
        "G14",
        "G15",
        "G16",
        "G17",
        "G18",
        "G20",
        "G21",
        "G22",
        "G23",
        "G24",
      ],
    },
    NAME = {
      buttons: "Buttons",
      switches: "Switches",
      keys: "Stat keys",
      widgets: "Widgets",
      diagrams: "Grain diagrams",
      ring: "Day ring",
      column: "Day column",
      tasks: "Task rows",
      editor: "Task editor",
      capture: "Capture",
      bar: "Top bar",
      notices: "Notices",
      parts: "General parts",
    },
    only = (new URLSearchParams(location.search).get("only") || "").split(",").filter(Boolean);
  X.start = () => {
    if (!only.length)
      E(
        "nav",
        "top",
        document.body,
        Object.keys(IDS)
          .map((f) => `<a href="#${f}">${NAME[f]}</a>`)
          .join(""),
      );
  };
  X.set = ({ file, cols, h }, items) => {
    const ids = IDS[file],
      css = [];
    if (only.length && !ids.some((i) => only.includes(i))) return;
    const sec = E("section", "", document.body);
    sec.id = file;
    if (!only.length) E("h1", "", sec, NAME[file]);
    const g = E("div", "grid", sec),
      cells = [];
    g.style.setProperty("--cols", cols);
    items.forEach(([n, why, style, html, fn, o = {}], k) => {
      const id = ids[k];
      if (only.length && !only.includes(id)) return;
      const a = E(
        "article",
        o.wide ? "wide" : "",
        g,
        `<div class="v ${id}" style="--hh:${o.h || h}px"></div><div class="cap2"><h2><span>${id}</span>${n}</h2><p>${why}</p></div>`,
      );
      a.id = id;
      if (style) css.push(`.${id} { ${style} }`);
      a.v = $(".v", a);
      a.v.innerHTML = typeof html === "function" ? html(id) : html || "";
      cells.push([a, fn]);
    });
    E("style", "", document.head, css.join("\n"));
    cells.forEach(([a, fn]) => {
      try {
        fn && fn(a.v, a.id);
      } catch (e) {
        console.error(a.id + ": " + e.message);
      }
    });
    ask();
    setTimeout(ask, 400);
  };
  addEventListener("load", () => {
    if (location.hash) $(location.hash)?.scrollIntoView();
  });
})();
