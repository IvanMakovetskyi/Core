(function () {
  const { $, clock, dur, eur, mix, clamp, areas, goals, money } = O,
    R = K.R,
    G = X.G,
    T = Math.PI * 2,
    old = Z.old,
    pk = (i, k, ws) => {
      let v = R(i, k) * ws.reduce((a, b) => a + b, 0);
      for (let j = 0; j < ws.length; j++) if ((v -= ws[j]) <= 0) return j;
      return ws.length - 1;
    },
    WD = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    hm = (h) => clock(Math.round((h * 60) / 5) * 5),
    J = O.jitter;
  /* glow: x = column under the pointer, y = row, p = area around it, a = same angle */
  const D = (n, why, gen, labels, read, { c = 3600, glow = "p", r = 26, rest = "" } = {}) => [
    n,
    why,
    "",
    `<div class="gz"></div><div class="rd" role="status">${rest}</div>${labels.map(([x, y, t, hi]) => `<span class="tx ${hi ? "hi" : ""}" style="left:${x}%;top:${y}%">${t}</span>`).join("")}`,
    (el) => {
      const z = $(".gz", el),
        rd = $(".rd", el),
        g = Z.g(z, c, gen, {
          part: 0,
          mod: (i, o, t, w, h) => {
            const m = g.m;
            if (!m.in) return;
            const d =
              glow === "x"
                ? Math.abs(o.x - m.x)
                : glow === "y"
                  ? Math.abs(o.y - m.y)
                  : glow === "a"
                    ? Math.abs(
                        Math.atan2(Math.sin(Math.atan2(o.y - h / 2, o.x - w / 2) - g.an), Math.cos(Math.atan2(o.y - h / 2, o.x - w / 2) - g.an)),
                      ) * 60
                    : Math.hypot(o.x - m.x, o.y - m.y);
            const f = Math.exp(-(d * d) / (r * r));
            o.b = o.b * (0.38 + 0.62 * f) + f * 0.5 * (o.b > 0.02);
            o.y -= f * 3;
          },
        });
      z.addEventListener("pointermove", (e) => {
        const b = z.getBoundingClientRect(),
          x = e.clientX - b.left,
          y = e.clientY - b.top;
        g.an = Math.atan2(y - b.height / 2, x - b.width / 2);
        rd.textContent = read(x / b.width, y / b.height, b.width, b.height) || rest;
        rd.classList.add("on");
      });
      z.addEventListener("pointerleave", () => {
        rd.textContent = rest;
        rd.classList.remove("on");
      });
    },
  ];
  const ux = (u) => clamp((u - 0.05) / 0.9, 0, 0.999),
    ang = (u, v, w, h) => (((Math.atan2((v - 0.5) * h, (u - 0.5) * w) / T + 0.25) % 1) + 1) % 1,
    near = (u, v, w, h, P) => {
      let b = 0,
        d = 1e9;
      P.forEach((p, i) => {
        const q = Math.hypot((p[0] - u) * w, (p[1] - v) * h);
        if (q < d) {
          d = q;
          b = i;
        }
      });
      return b;
    };
  const cats = [
    ["Groceries", 28600],
    ["Eating out", 19400],
    ["Transport", 14200],
    ["Other", 12000],
  ];
  const mon = (d) => 0.12 + 0.88 * J(d, 5);
  const box = [
    [0.05, 0.08, 0.43, 0.84, "core", 15],
    [0.5, 0.08, 0.27, 0.5, "Reading", 8],
    [0.79, 0.08, 0.16, 0.5, "Body", 5],
    [0.5, 0.61, 0.21, 0.31, "Home", 4],
    [0.73, 0.61, 0.22, 0.31, "People", 4],
  ];
  const tide = (u) => Math.sin(u * 7.2) * 0.2 + Math.sin(u * 15 + 1) * 0.1 - 0.05;

  X.set(
    {
      file: "diagrams",
      cols: 3,
      h: 300,
      lead: "Twenty-four pictures, one for each kind of question. All of them now answer: point anywhere and the grains there light up while the exact value appears. Ember still means only today or now.",
    },
    [
      D(
        "Pace",
        "Am I spending too fast?",
        G.pace,
        [
          [5, 91, "1 Dec"],
          [64, 91, "Today", 1],
          [84, 91, "31 Dec"],
        ],
        (u) => {
          const d = Math.floor(ux(u) * 31);
          return d < 22
            ? `${d + 1} December: ${eur(money.daily[d], 1)}, ${eur(X.cum[d])} so far`
            : `${d + 1} December: plan ${eur((money.budget * (d + 1)) / 31)}`;
        },
        { c: 3000, glow: "x", rest: "€81 under plan" },
      ),
      D(
        "Range",
        "When do I focus best?",
        G.ridge,
        [
          [88, 38, "Mon"],
          [83, 62, "Thu", 1],
          [78, 86, "Sun"],
        ],
        (u, v) => {
          const d = clamp(Math.round((v - 0.4) / 0.085), 0, 6),
            h = 6 + clamp((u - 0.05 - (6 - d) * 0.018) / 0.71, 0, 1) * 18;
          return `${WD[d]} ${hm(h)}: ${Math.round(O.field.focus(d, h) * 55)} min of focus`;
        },
        { c: 5200, glow: "x", rest: "Thursday 10:30" },
      ),
      D(
        "Heat",
        "Which hours do I use?",
        G.heat,
        [
          [5, 92, "06:00"],
          [46, 92, "14:00"],
          [84, 92, "23:00"],
        ],
        (u, v) => {
          const d = clamp(Math.floor(((v - 0.07) / 0.86) * 7), 0, 6),
            c = Math.floor(ux(u) * 18);
          return `${WD[d]} ${clock((6 + c) * 60)}: ${Math.round(O.field.focus(d, 6.5 + c) * 60)} min`;
        },
        { c: 4200, r: 20, rest: "Point at an hour" },
      ),
      D(
        "Comets",
        "How far are my goals?",
        G.comets,
        goals.map((g, i) => [5, 16 + i * 18.5, g.t]),
        (u, v) => {
          const g = goals[clamp(Math.round((v - 0.17) / 0.22), 0, 3)];
          return `${g.t}: ${Math.round(g.p * 100)}%, due ${g.due}`;
        },
        { c: 2800, glow: "y", r: 17 },
      ),
      D(
        "Towers",
        "When will I have energy?",
        G.towers,
        [
          [5, 92, "06:00"],
          [46, 92, "14:20", 1],
          [84, 92, "24:00"],
        ],
        (u) => {
          const h = 6 + ux(u) * 18;
          return `${hm(h)}: ${Math.round(O.field.energy(1, h) * 100)}% energy`;
        },
        { c: 4200, glow: "x", r: 15, rest: "Next peak 17:20" },
      ),
      D(
        "Day dial",
        "How full is my day?",
        old("Day dial"),
        [],
        (u, v, w, h) => {
          const m = ang(u, v, w, h) * 1440,
            t = O.tasks.find((k) => m >= k.s && m < k.e);
          return `${clock(m)}: ${t ? t.title : "free"}`;
        },
        { c: 4200, glow: "a", r: 7, rest: "14:20" },
      ),
      D(
        "Balance",
        "What am I neglecting?",
        old("Balance"),
        [
          [47, 4, "Craft"],
          [72, 25, "Mind"],
          [72, 68, "Body"],
          [46, 91, "Money"],
          [18, 68, "Home"],
          [16, 25, "People"],
        ],
        (u, v, w, h) => {
          const a = areas[Math.round(ang(u, v, w, h) * 6) % 6];
          return `${a.id}: ${dur(a.min)} of ${dur(a.goal)}`;
        },
        { c: 3800, glow: "a", r: 24 },
      ),
      D(
        "Streams",
        "Where does my money go?",
        old("Streams"),
        cats.map(([n], i) => [74, [15, 42, 62, 79][i], n]),
        (u, v) => {
          const q = [0.29, 0.53, 0.71].filter((y) => v > y).length;
          return `${cats[q][0]}: ${eur(cats[q][1])}, ${Math.round(cats[q][1] / 742)}%`;
        },
        { c: 5200, glow: "p", r: 44, rest: "€742 this month" },
      ),
      D(
        "Swarm",
        "What do I spend time on?",
        old("Swarm"),
        [],
        (u, v, w, h) =>
          ["core: 15 hours", "Reading: 8 hours", "Home: 5 hours", "Money: 2 hours"][
            near(u, v, w, h, [
              [0.32, 0.5],
              [0.63, 0.36],
              [0.72, 0.74],
              [0.52, 0.84],
            ])
          ],
        { c: 3800, r: 46, rest: "Four projects" },
      ),
      D(
        "Year",
        "Do I keep it up?",
        old("Year"),
        [
          [5, 88, "January"],
          [81, 88, "December"],
        ],
        (u, v) => {
          const c = Math.floor(ux(u) * 52),
            d = clamp(Math.floor((v - 0.16) / 0.1), 0, 6),
            day = c * 7 + d,
            t = new Date(Date.UTC(2026, 0, 1 + day));
          return day > 355
            ? "Not here yet"
            : `${t.getUTCDate()} ${t.toLocaleString("en", { month: "long", timeZone: "UTC" })}: ${Math.round((0.15 + 0.85 * J(day, 3) * (0.55 + 0.45 * Math.sin(c / 6))) * 6)} of 6 habits`;
        },
        { c: 7000, r: 16 },
      ),
      D(
        "Spiral",
        "Do my days have a rhythm?",
        old("Spiral"),
        [
          [84, 47, "06:00"],
          [8, 47, "18:00"],
        ],
        (u, v, w, h) => {
          const d = clamp((Math.hypot((u - 0.5) * w, (v - 0.5) * h) / h - 0.07) / 0.38, 0, 1);
          return `${Math.round((1 - d) * 21)} days ago, ${hm(ang(u, v, w, h) * 24)}`;
        },
        { c: 6200, glow: "a", r: 9 },
      ),
      D(
        "Strata",
        "How did my weeks change?",
        old("Strata"),
        [
          [79, 72, "Craft", 1],
          [79, 52, "Mind"],
          [79, 36, "Body"],
          [79, 23, "Home"],
        ],
        (u) => `Week ${Math.round(40 + clamp((u - 0.04) / 0.72, 0, 1) * 11)}: ${dur(1500 + 420 * Math.sin(u * 9))} in total`,
        { c: 6200, glow: "x", r: 16 },
      ),
      D(
        "Month",
        "What did each day look like?",
        (i, w, h) => {
          const d = i % 31,
            c = (d + 1) % 7,
            r = Math.floor((d + 1) / 7),
            v = d < 22 ? mon(d) : 0.05,
            cw = (w * 0.86) / 7,
            rh = (h * 0.8) / 5,
            q = R(i, 2);
          return [
            w * 0.07 + (c + 0.08 + R(i, 1) * 0.84) * cw,
            h * 0.1 + (r + 0.94 - q * v * 0.84) * rh,
            d < 22 ? (q > 0.93 ? 1 : 0.3 + 0.3 * q) : 0.14,
            d === 21,
          ];
        },
        [],
        (u, v) => {
          const d = Math.floor((v - 0.1) / 0.16) * 7 + Math.floor((u - 0.07) / 0.123) - 1;
          return d >= 0 && d < 31 ? `${d + 1} December: ${d < 22 ? Math.round(mon(d) * 9) + " tasks finished" : "still open"}` : "";
        },
        { c: 5600, r: 24, rest: "Tasks finished" },
      ),
      D(
        "Tide",
        "Am I in debt or ahead?",
        (i, w, h) => {
          const u = R(i, 1),
            y = tide(u);
          if (i % 9 === 0) return [w * (0.04 + u * 0.92), h * 0.5, 0.3];
          const q = R(i, 2);
          return [w * (0.04 + u * 0.92), h * (0.5 - y * 1.3 * (q > 0.75 ? 1 : q / 0.75)), q > 0.75 ? 0.95 : y > 0 ? 0.42 : 0.18, u > 0.985];
        },
        [
          [5, 8, "Ahead"],
          [5, 86, "Behind"],
        ],
        (u) => {
          const v = tide(clamp((u - 0.04) / 0.92, 0, 1));
          return `${Math.round((1 - clamp((u - 0.04) / 0.92, 0, 1)) * 30)} days ago: ${dur(Math.abs(v) * 500)} of sleep ${v > 0 ? "ahead" : "behind"}`;
        },
        { c: 5200, glow: "x", r: 20 },
      ),
      D(
        "Rooms",
        "How is my week divided?",
        (i, w, h) => {
          const b =
              box[
                pk(
                  i,
                  1,
                  box.map((q) => q[2] * q[3]),
                )
              ],
            e = i % 4 === 0,
            a = R(i, 2),
            q = R(i, 3),
            s = Math.floor(R(i, 4) * 4);
          let x = a,
            y = q;
          if (e)
            [x, y] = [
              [a, 0],
              [1, a],
              [a, 1],
              [0, a],
            ][s];
          return [w * (b[0] + x * b[2]), h * (b[1] + y * b[3]), e ? 0.85 : 0.1 + b[5] / 34];
        },
        box.map((b) => [b[0] * 96 + 4.4, 14.5 + b[1] * 84, b[4]]),
        (u, v) => {
          const b = box.find((q) => u >= q[0] && u <= q[0] + q[2] && v >= q[1] && v <= q[1] + q[3]);
          return b ? `${b[4]}: ${b[5]} hours, ${Math.round((b[5] / 36) * 100)}%` : "";
        },
        { c: 6200, r: 50, rest: "36 hours" },
      ),
      D(
        "Gauge",
        "One value against its limits",
        (i, w, h) => {
          const u = R(i, 1),
            a = Math.PI * (1 + u),
            r = h * 0.62,
            on = u < 0.64;
          if (i % 6 === 0) {
            const q = R(i, 2),
              b = Math.PI * 1.64;
            return [w / 2 + Math.cos(b) * r * (0.3 + q * 0.54), h * 0.84 + Math.sin(b) * r * (0.3 + q * 0.54), 0.95];
          }
          const q = R(i, 3),
            tk = Math.abs(((u * 20) % 1) - 0.5) > 0.42;
          return [
            w / 2 + Math.cos(a) * r * (0.9 + q * (tk ? 0.17 : 0.1)),
            h * 0.84 + Math.sin(a) * r * (0.9 + q * (tk ? 0.17 : 0.1)),
            on ? 0.85 : 0.16,
          ];
        },
        [
          [17, 88, "€0"],
          [74, 88, "€1,160"],
          [44, 72, "€742", 1],
        ],
        (u, v, w, h) => {
          const a = Math.atan2((v - 0.84) * h, (u - 0.5) * w);
          return a < 0 ? eur(money.budget * (1 + a / Math.PI)) + " of the plan" : "";
        },
        { c: 3400, r: 34 },
      ),
    ],
  );
})();
