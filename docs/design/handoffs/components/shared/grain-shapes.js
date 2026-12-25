/* Seven grain shapes that sets/diagrams.js reads. Loaded without being shown. */
(function () {
  const R = K.R,
    G = X.G,
    T = Math.PI * 2,
    { goals, areas, tasks, mix, clamp } = O,
    pol = (cx, cy, r, a) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r],
    gs = (i, k) => (R(i, k) + R(i, k + 1) + R(i, k + 2) - 1.5) / 1.5,
    pick = (i, k, ws) => {
      let v = R(i, k) * ws.reduce((a, b) => a + b, 0);
      for (let j = 0; j < ws.length; j++) if ((v -= ws[j]) <= 0) return j;
      return ws.length - 1;
    };
  const cats = [
      ["Groceries", 286],
      ["Eating out", 194],
      ["Transport", 142],
      ["Other", 120],
    ],
    cv = cats.map((c) => c[1]),
    sum = 742;

  const D = (n, why, gen, labels = [], cnt = 3600) => [
    n,
    why,
    "",
    `<div class="gz"></div>${labels.map(([x, y, t, hi]) => `<span class="tx ${hi ? "hi" : ""}" style="left:${x}%;top:${y}%">${t}</span>`).join("")}`,
    (el) => X.gr(O.$(".gz", el), cnt, gen),
  ];
  X.set(
    {
      file: "diagrams",
      cols: 3,
      h: 290,
      lead: "Twenty ways grains can carry your data. Move the pointer through them. Ember is always today or now.",
    },
    [
      D(
        "Day dial",
        "A full day around a circle. Length shows how busy each hour is.",
        (i, w, h) => {
          const m = Math.floor(R(i, 1) * 96) / 96,
            hr = m * 24,
            t = tasks.find((q) => hr * 60 >= q.s && hr * 60 < q.e),
            v = t ? 0.45 + t.urgency * 0.11 : 0.08,
            q = R(i, 2),
            r = h * (0.22 + v * 0.24 * q);
          return [...pol(w / 2, h / 2, r, m * T - T / 4 + (R(i, 3) - 0.5) * 0.04), t ? (t.done ? 0.35 : 1) : 0.3, t && t.id === "t5"];
        },
        [[48, 47, "14:20", 1]],
        4200,
      ),
      D(
        "Balance",
        "Six parts of life. Dents show what you neglected.",
        (i, w, h) => {
          const u = R(i, 1) * 6,
            k = Math.floor(u) % 6,
            f = u - Math.floor(u),
            a = (q) => (q / 6) * T - T / 4,
            rr = h * 0.38,
            ring = i % 4 === 0,
            r1 = ring ? rr : rr * areas[k].p,
            r2 = ring ? rr : rr * areas[(k + 1) % 6].p,
            p = pol(0, 0, r1, a(k)),
            q = pol(0, 0, r2, a(k + 1)),
            s = ring ? 1 : i % 4 === 1 ? Math.sqrt(R(i, 2)) : 1;
          return [w / 2 + mix(p[0], q[0], f) * s + gs(i, 3) * 1.5, h / 2 + mix(p[1], q[1], f) * s + gs(i, 6) * 1.5, ring ? 0.18 : s === 1 ? 1 : 0.3];
        },
        [
          [47, 3, "Craft"],
          [72, 25, "Mind"],
          [72, 68, "Body"],
          [46, 90, "Money"],
          [18, 68, "Home"],
          [16, 25, "People"],
        ],
        3800,
      ),
      D(
        "Streams",
        "Where the money went. Width is the amount.",
        (i, w, h) => {
          const c = pick(i, 1, cv),
            u = R(i, 2),
            e = u * u * (3 - 2 * u),
            b = cv.slice(0, c).reduce((a, q) => a + q, 0),
            q = R(i, 3),
            y0 = h * 0.28 + ((b + q * cv[c]) / sum) * h * 0.44,
            y1 = h * 0.06 + c * h * 0.07 + ((b + q * cv[c]) / sum) * h * 0.66;
          return [w * (0.05 + u * 0.66), mix(y0, y1, e), 0.25 + 0.6 * Math.abs(q - 0.5) * 2 * (1 - c * 0.15)];
        },
        cats.map(([n, v], i) => [73, [15, 42, 62, 79][i], `${n} €${v}`, !i]),
        5200,
      ),
      D(
        "Swarm",
        "Each cluster is a project. The larger, the more hours.",
        (i, w, h) => {
          const k = pick(i, 1, [9, 5, 3, 2]),
            c = [
              [0.32, 0.5, 0.2],
              [0.63, 0.36, 0.14],
              [0.72, 0.74, 0.1],
              [0.52, 0.84, 0.07],
            ][k],
            a = R(i, 2) * T,
            r = Math.abs(gs(i, 3)) * h * c[2] * 1.9;
          return [...pol(w * c[0], h * c[1], r, a), 1 - (r / (h * c[2] * 2)) * 0.8];
        },
        [
          [24, 91, "core 15h", 1],
          [57, 8, "Reading 8h"],
          [78, 82, "Home 5h"],
        ],
        3800,
      ),
      D(
        "Year",
        "One dot cloud per day. A year of habits in a glance.",
        (i, w, h) => {
          const c = Math.floor(R(i, 1) * 52),
            d = Math.floor(R(i, 2) * 7),
            day = c * 7 + d,
            now = day === 355,
            v = day > 355 ? 0.03 : 0.15 + 0.85 * O.jitter(day, 3) * (0.55 + 0.45 * Math.sin(c / 6)),
            s = Math.min((w * 0.9) / 52, (h * 0.7) / 7),
            q = v > R(i, 5);
          return [w * 0.05 + c * ((w * 0.9) / 52) + R(i, 3) * s * 0.74, h * 0.16 + d * h * 0.1 + R(i, 4) * s * 0.74, q ? v : 0.06, now];
        },
        [
          [5, 5, "January"],
          [81, 5, "December"],
        ],
        7000,
      ),
      D(
        "Spiral",
        "Days wind outward. The same hour always points the same way.",
        (i, w, h) => {
          const d = R(i, 1) ** 0.6 * 21,
            hr = (d % 1) * 24,
            v = O.field.focus(Math.floor(d) % 7, hr),
            on = R(i, 2) < v + 0.06;
          return [
            ...pol(w / 2, h / 2, h * (0.07 + (d / 21) * 0.38) + gs(i, 3) * (on ? 3 : 0.8), d * T - T / 4),
            on ? 0.35 + v * 0.65 : 0.16,
            d > 20.55 && d < 20.62,
          ];
        },
        [
          [48, 1, "00:00"],
          [84, 46, "06:00"],
          [10, 46, "18:00"],
        ],
        6200,
      ),
      D(
        "Strata",
        "Layers of time spent, week by week. Thickness is hours.",
        (i, w, h) => {
          const k = pick(i, 1, [5, 3, 2.4, 1.6]),
            u = R(i, 2),
            th = (j) => h * ([0.24, 0.15, 0.13, 0.09][j] * (1 + 0.45 * Math.sin(u * (5 + j * 2) + j * 2)));
          let y = h * 0.9;
          for (let j = 0; j < k; j++) y -= th(j) + 4;
          const q = R(i, 3);
          return [w * (0.04 + u * 0.72), y - q * th(k), q > 0.94 ? 1 : [0.75, 0.48, 0.3, 0.16][k] * (0.5 + q * 0.5)];
        },
        [
          [79, 70, "Craft", 1],
          [79, 50, "Mind"],
          [79, 34, "Body"],
          [79, 21, "Home"],
        ],
        6200,
      ),
    ],
  );
})();
