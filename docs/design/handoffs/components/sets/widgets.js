(function () {
  const { ic, $, $$, clock, dur, eur, clamp, mix } = O,
    { W, uf } = Z,
    R = K.R,
    G = X.G,
    T = Math.PI * 2,
    WD = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    five = (m) => clock(Math.round(m / 5) * 5);
  const S = `.wg{position:absolute;left:18px;right:18px;top:18px;height:calc(100% - 36px);border-radius:18px;padding:17px 20px;display:flex;flex-direction:column;isolation:isolate;transition:height .55s var(--e)} .wg::before{content:"";position:absolute;inset:0;z-index:-1;border-radius:18px;background:linear-gradient(140deg,rgba(96,94,96,.42),rgba(22,22,25,.68) 60%,rgba(52,46,42,.5));backdrop-filter:blur(20px) brightness(.72);box-shadow:0 20px 40px #000a,inset 0 1px 0 ${W}.28),inset 0 -20px 40px -28px ${W}.3);opacity:.42;transition:opacity .4s} .wg:is(:hover,:focus-within)::before,.one::before{opacity:1} .wh{display:flex;gap:14px;align-items:flex-start;min-height:74px} .wh>div:first-child{flex:1;min-width:0} .wh h3{margin-top:2px;min-height:52px;max-width:26ch} .wa{display:flex;gap:6px} .wa button,.wf>*{opacity:0;transform:translateY(5px);transition:.35s var(--e)} .wg:is(:hover,:focus-within) :is(.wa button,.wf>*){opacity:1;transform:none} .wg:is(:hover,:focus-within) .wf>*{transition-delay:calc(var(--i,0)*45ms)} @media(hover:none){.wa button,.wf>*{opacity:1;transform:none}} .wa button{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;background:${W}.09);color:var(--hi)} .wa button:hover{background:${W}.2)} .wc{position:relative;flex:1;min-height:0;cursor:ew-resize;touch-action:pan-y} .wl{position:absolute;top:0;bottom:0;width:1px;background:linear-gradient(#0000,${W}.75) 24%,${W}.75) 78%,#0000);opacity:0;pointer-events:none} .wl b{position:absolute;top:-6px;left:0;translate:-50% 0;font-weight:400;font-style:normal;font-size:14px;color:#1b1a18;background:#ece6db;padding:3px 10px;border-radius:20px;white-space:nowrap} .pin .wl b::after{content:" held"} .wf{display:flex;gap:8px;align-items:center;min-height:50px;padding-top:6px} .wv{display:none} .one{height:68px;flex-direction:row;align-items:center;padding:0 12px 0 20px;gap:18px} .one .wh{display:contents} .one .wh>div:first-child{flex:none;order:0;display:flex;align-items:baseline;gap:14px} .one h3,.one .wf,.one .wl{display:none} .one .wv{display:block;font-size:25px;font-weight:300;color:var(--hi)} .one .wc{flex:1;height:44px;order:1} .one .wa{order:2} .one .wa button{opacity:1;transform:none} .one .wa .hx{display:none} .chp{min-height:44px;padding:0 15px;border-radius:12px;font-size:15px;color:var(--tx);background:${W}.08);display:inline-flex;align-items:center;gap:8px;white-space:nowrap} .chp:hover,.chp[aria-pressed=true]{background:${W}.2);color:#fff} .chp.mn{background:#ece6db;color:#1b1a18} .chp.mn:hover{background:#fff} .wf small{font-size:14px;color:var(--mu)} `;
  const chip = (n, i, a = "") => `<button class="chp" ${a}>${i ? ic(i) : ""}${n}</button>`;
  /* say(u, v, z) returns [sentence, short label for the line]; the rest sentence comes back when you leave */
  const make = (name, why, o) => [
    name,
    why,
    S + (o.css || ""),
    `<section class="wg" aria-label="${name}"><div class="wh"><div><span class="s">${name}</span><h3 role="status">${o.rest}</h3><span class="wv">${o.val}</span></div><div class="wa">${o.act ? `<button class="hx" aria-label="${o.act[1]}">${ic(o.act[0])}</button>` : ""}<button class="fo" aria-label="Fold ${name} to one line" aria-expanded="true">${ic("shrink")}</button></div></div><div class="wc">${o.line === 0 ? "" : '<i class="wl"><b></b></i>'}</div><div class="wf">${o.foot || ""}</div></section>`,
    (el) => {
      el.classList.add("sky");
      const root = $(".wg", el),
        c = $(".wc", el),
        h3 = $("h3", el),
        l = $(".wl", el),
        lb = $(".wl b", el),
        z = { el, root, c, h3, rest: o.rest };
      $$(".wf>*", el).forEach((b, i) => b.style.setProperty("--i", i));
      z.say = (t) => {
        if (h3.textContent !== t) h3.textContent = t;
      };
      const s = (z.s = Z.scrub(c, {
        u: o.u ?? 0.7,
        v: o.v ?? 0.5,
        step: o.step || 0.0333,
        vstep: o.vstep || 0.2,
        label: `Read ${name.toLowerCase()}`,
        on: (u, v, q) => {
          const r = o.say(u, v, z);
          z.say(q.on ? r[0] : z.rest);
          lb && (lb.textContent = r[1]);
          return r[0];
        },
      }));
      z.g = Z.g(c, o.n || 3600, (i, w, h) => o.gen(i, w, h, z), {
        k: 7,
        part: 0,
        pre: (t, dt) => {
          s.tick(dt);
          if (l) {
            l.style.left = s.u * 100 + "%";
            l.style.opacity = s.a;
          }
          o.pre && o.pre(z, t, dt);
        },
        mod: o.mod
          ? (i, q, t, w, h) => o.mod(i, q, t, w, h, z)
          : (i, q, t, w) => {
              if (s.a < 0.01) return;
              const d = q.x - s.u * w,
                f = Math.exp((-d * d) / 420) * s.a;
              q.b = q.b * (1 - (d > 0 ? 0.6 : 0.12) * s.a * (1 - f)) + f * 0.4 * (q.b > 0.04);
              q.y -= f * 5;
            },
      });
      const fo = $(".fo", el);
      fo.onclick = () => {
        const on = root.classList.toggle("one");
        fo.setAttribute("aria-expanded", !on);
        fo.setAttribute("aria-label", `${on ? "Open" : "Fold"} ${name}`);
        fo.innerHTML = ic(on ? "expand" : "shrink");
      };
      o.init && o.init(z);
    },
  ];
  const day = (u) => clamp(Math.floor(((u - 0.05) / 0.9) * 31), 0, 30),
    M = O.money;
  const NT = [
      ["Ask the bank about the card limit", "4 days old"],
      ["Grain size should follow the light", "for core"],
      ["Gift for Mom: ceramic lamp", "has a date"],
      ["Podcast on sleep and training", "a link"],
      ["Ring needs a night mode", "for core"],
      ["Quote about attention, page 81", "a link"],
    ],
    np = [
      [0.17, 0.42],
      [0.36, 0.7],
      [0.5, 0.3],
      [0.66, 0.68],
      [0.81, 0.34],
      [0.92, 0.72],
    ];
  const HB = ["Gym", "Read", "Water", "Walk", "Write", "Sleep"],
    hd = (d, k) => O.jitter(d * 1.7, k + 3) > 0.34 - k * 0.02;
  const sl = [
      [23.2, 6.6],
      [23.6, 7.1],
      [22.9, 6.4],
      [24.3, 7.2],
      [25.1, 8.9],
      [24.8, 9.2],
      [23.1, 6.3],
    ],
    nh = (s) => (s[1] + 24 - s[0]) * 60,
    sd = ["Tue", "Wed", "Thu", "Fri", "Sat", "Sun", "Last night"],
    sn = (u) => clamp(Math.floor((u - 0.03) / 0.136), 0, 6);

  X.set(
    {
      file: "widgets",
      cols: 2,
      h: 420,
      lead: "Ten widgets, one for each purpose, so no two have the same picture or controls. They share a behaviour: almost bare at rest, smoke when you come near. Point at the picture to read it, click to hold that place, use arrow keys for exact steps. The top right button folds any of them to one line.",
    },
    [
      make("Money", "Read any day of the month. After today it shows what each day may cost.", {
        rest: "€418 left. €81 under plan.",
        val: "€418 left",
        act: ["plus", "Add expense"],
        u: 0.688,
        step: 0.029,
        gen: G.pace,
        say: (u) => {
          const d = day(u);
          return d < 22
            ? [`${eur(M.daily[d], 1)} that day, ${eur(X.cum[d])} so far.`, `${d + 1} Dec`]
            : [`${eur(M.perDay)} a day keeps you on plan.`, `${d + 1} Dec`];
        },
        foot: ["Everything", "Groceries €286", "Eating out €194"].map((n, i) => `<button class="chp" data-i="${i}">${n}</button>`).join(""),
        init: (z) =>
          X.sw($(".wf", z.el), (v) => {
            z.g &&
              z.g.show((i, w, h) => {
                const q = G.pace(i, w, h),
                  k = [1, 0.386, 0.262][v];
                return i % 5 ? [q[0], h * 0.92 - (h * 0.92 - q[1]) * k, q[2], q[3]] : q;
              });
          }),
      }),
      make("Week", "Move across for the hour and down for the day.", {
        rest: "Thursday at 10:30 is your best hour.",
        val: "Thu 10:30",
        u: 0.33,
        v: 0.67,
        vstep: 0.085,
        n: 5600,
        gen: (i, w, h) => G.ridge(i, w, h),
        act: ["calendar", "Open week"],
        say: (u, v) => {
          const d = clamp(Math.round((v - 0.36) / 0.085), 0, 6),
            h = 6 + clamp((u - 0.05 - (6 - d) * 0.018) / 0.71, 0, 1) * 18,
            f = O.field.focus(d, h);
          return [
            `${WD[d]} ${five(h * 60)}: ${f > 0.6 ? "protect this hour" : f > 0.3 ? "good for normal work" : "keep it easy"}.`,
            `${Math.round(f * 100)}%`,
          ];
        },
        mod: (i, q, t, w, h, z) => {
          const s = z.s,
            d = clamp(Math.round((s.tv - 0.36) / 0.085), 0, 6),
            me = i % 7 === d,
            f = Math.exp(-((q.x - s.u * w) ** 2) / 700) * s.a;
          q.b = mix(q.b, me ? 1 : q.b * 0.35, s.a);
          if (me) q.y -= f * 7;
        },
        foot: chip("Protect this hour", "focus") + `<small>Adds a two hour focus block</small>`,
        init: (z) => {
          const b = $(".chp", z.el);
          b.onclick = () => {
            const on = b.getAttribute("aria-pressed") !== "true";
            b.setAttribute("aria-pressed", on);
            $("small", z.el).textContent = on ? "Protected. Click again to undo." : "Adds a two hour focus block";
          };
        },
      }),
      make("Notes", "Each cloud is one note, bigger means older. Point to read, click a button to clear it away.", {
        rest: "Six notes to sort. Two are for core.",
        val: "6 to sort",
        line: 0,
        u: 0.17,
        v: 0.42,
        n: 3600,
        css: ".wc{cursor:pointer}",
        gen: (i, w, h, z) => {
          const k = i % 6,
            a = R(i, 1) * T,
            r = Math.sqrt(R(i, 2)) * Math.min(w * 0.075, h * 0.24) * [1, 0.7, 0.85, 0.5, 0.62, 0.45][k];
          if (z.off && z.off.has(k)) return [w * (0.02 + R(i, 1) * 0.96), h - 3 - R(i, 2) * 3, 0.3];
          return [w * np[k][0] + Math.cos(a) * r, h * np[k][1] + Math.sin(a) * r, 0.35 + 0.5 * R(i, 3)];
        },
        mod: (i, q, t, w, h, z) => {
          const k = i % 6;
          if (z.off.has(k)) return;
          if (k === z.k) {
            q.b = mix(q.b, 1, z.s.a);
            q.x += (q.x - w * np[k][0]) * 0.22 * z.s.a;
            q.y += (q.y - h * np[k][1]) * 0.22 * z.s.a;
          } else q.b *= 1 - 0.55 * z.s.a;
        },
        say: (u, v, z) => {
          let b = -1,
            d = 9;
          np.forEach((p, i) => {
            if (z.off && z.off.has(i)) return;
            const q = Math.hypot(p[0] - u, (p[1] - v) * 0.5);
            if (q < d) {
              d = q;
              b = i;
            }
          });
          z.k = b;
          return [b < 0 ? "All sorted." : `${NT[b][0]}, ${NT[b][1]}.`, ""];
        },
        foot: chip("Keep as note", "notes") + chip("Make it a task", "tasks") + chip("Let go", "trash"),
        init: (z) => {
          z.off = new Set();
          z.k = 0;
          $$(".chp", z.el).forEach(
            (b, i) =>
              (b.onclick = () => {
                if (z.k < 0) return;
                const k = z.k;
                z.g.burst(z.c.clientWidth * np[k][0], z.c.clientHeight * np[k][1], 300, 70);
                z.off.add(k);
                const n = 6 - z.off.size;
                z.rest = `${["Kept", "Now a task", "Gone"][i]}. ${n ? n + " left to sort." : "All sorted."}`;
                z.say(z.rest);
                $(".wv", z.el).textContent = `${n} to sort`;
                setTimeout(() => {
                  z.g.show();
                  const q = [...Array(6).keys()].find((j) => !z.off.has(j));
                  z.k = q ?? -1;
                }, 260);
              }),
          );
        },
      }),
      make("Focus timer", "Sand. Drag to set the length, then start. In this demo one second counts as a minute.", {
        rest: "25 minutes. Drag sideways to change.",
        val: "25:00",
        line: 0,
        u: 0.235,
        step: 0.0588,
        n: 3400,
        gen: () => [0, 0, 0.6],
        say: (u, v, z) => {
          if (!z.t0) z.L = 5 + Math.round(u * 17) * 5;
          return [z.t0 ? "Leave the glass alone." : `${z.L} minutes. Click to hold this length.`, ""];
        },
        pre: (z) => {
          z.L ||= 25;
          const e = z.t0 ? (performance.now() - z.t0) / 1000 : 0;
          z.f = z.t0 ? clamp(1 - e / z.L, 0, 1) : 1;
          if (z.t0) {
            const m = Math.max(0, Math.ceil(z.L - e));
            z.rest = m ? `${m} minutes left.` : "Done. Take a break.";
            z.say(z.rest);
            $(".wv", z.el).textContent = `${m}:00`;
            if (!m) z.stop();
          } else if (!z.fin) $(".wv", z.el).textContent = `${z.L}:00`;
        },
        mod: (i, q, t, w, h, z) => {
          const a = R(i, 1),
            b = R(i, 2),
            H = h * 0.46,
            HW = Math.min(w * 0.3, h * 0.62) * (0.35 + z.L / 120),
            cx = w / 2,
            my = h / 2,
            id = (i * 0.61803) % 1;
          if (i % 8 === 0) {
            const s = a < 0.5 ? -1 : 1,
              r = b * 2 - 1;
            q.x = cx + s * (Math.abs(r) * HW * 1.06 + 5);
            q.y = my + r * H;
            q.b = 0.3;
            return;
          }
          const f = z.f;
          if (id < f) {
            const r = Math.sqrt(b * f);
            q.x = cx + (a * 2 - 1) * r * HW;
            q.y = my - r * H;
            q.b = b > 0.94 ? 1 : 0.6;
          } else {
            const r = Math.sqrt(1 - b * (1 - f));
            q.x = cx + (a * 2 - 1) * r * HW;
            q.y = my + r * H;
            q.b = 0.42;
          }
          if (z.t0 && f > 0 && i % 60 === 1) {
            q.x = cx + (a - 0.5) * 2;
            q.y = my + ((t * 0.9 + b) % 1) * H;
            q.b = 1;
            q.e = 1;
          }
        },
        foot: `<button class="gb lp st0"><em></em><span>Start</span></button>` + chip("5 more", "plus", 'data-m="5"'),
        init: (z) => {
          z.L = 25;
          const b = $(".st0", z.el),
            s = $("span", b);
          Z.btn(b, "rise");
          b.setAttribute("aria-pressed", false);
          z.stop = () => {
            z.t0 = 0;
            z.fin = 1;
            b.setAttribute("aria-pressed", false);
            s.textContent = "Start";
          };
          b.onclick = () => {
            if (z.t0) {
              z.stop();
              z.rest = "Stopped. Drag to set a length.";
              z.say(z.rest);
              return;
            }
            z.fin = 0;
            z.t0 = performance.now();
            b.setAttribute("aria-pressed", true);
            s.textContent = "Stop";
          };
          $("[data-m]", z.el).onclick = () => {
            z.L += 5;
            z.rest = `${z.L} minutes.`;
            z.say(z.rest);
          };
        },
      }),
      make("Habits", "Twenty-one days. Tick today below and its grains fall into place.", {
        rest: "Four of six today. Read is on 9 days.",
        val: "4 of 6 today",
        u: 0.93,
        step: 0.0445,
        n: 5200,
        gen: (i, w, h, z) => {
          const k = i % 6,
            d = Math.floor(R(i, 1) * 21),
            on = d === 20 ? (z.on ? z.on[k] : k < 4) : hd(d, k),
            cw = (w * 0.93) / 21,
            ch = (h * 0.94) / 6;
          return [
            w * 0.035 + (d + 0.12 + R(i, 2) * 0.76) * cw,
            h * 0.03 + (k + (on ? 0.14 + R(i, 3) * 0.68 : 0.78 + R(i, 3) * 0.04)) * ch,
            on ? 0.45 + 0.4 * R(i, 4) : 0.2,
            d === 20 && on,
          ];
        },
        say: (u, v, z) => {
          const d = clamp(Math.floor((u - 0.035) / 0.0443), 0, 20),
            l = HB.filter((_, k) => (d === 20 ? z.on[k] : hd(d, k)));
          return [`${l.length} of 6: ${l.slice(0, 3).join(", ")}${l.length > 3 ? " and more" : ""}.`, d === 20 ? "Today" : `${d + 2} Dec`];
        },
        foot: HB.map((n, k) => chip(n, "", `data-k="${k}" aria-pressed="${k < 4}"`)).join(""),
        css: ".wf{gap:5px} .chp{padding:0 12px}",
        init: (z) => {
          z.on = HB.map((_, k) => k < 4);
          $$(".chp", z.el).forEach(
            (b, k) =>
              (b.onclick = () => {
                z.on[k] = !z.on[k];
                b.setAttribute("aria-pressed", z.on[k]);
                const n = z.on.filter(Boolean).length;
                z.rest = n === 6 ? "All six today." : `${n} of six today.`;
                $(".wv", z.el).textContent = `${n} of 6 today`;
                z.say(z.rest);
                z.g.show();
                z.g.burst(z.c.clientWidth * 0.945, (z.c.clientHeight * (k + 0.5)) / 6, 150, 40);
              }),
          );
        },
      }),
      make("Sleep", "Bars run from falling asleep to waking. The line is your 23:00 target.", {
        rest: "7h 10m last night, asleep at 23:05.",
        val: "7h 10m",
        u: 0.915,
        step: 0.136,
        n: 4600,
        gen: (i, w, h) => {
          const k = i % 7,
            s = sl[k],
            a = s[0] - 22,
            b = s[1] + 2,
            q = R(i, 2),
            e = q < 0.1 ? 0 : q > 0.9 ? 1 : (q - 0.1) / 0.8;
          if (i % 12 === 0) return [w * (0.03 + R(i, 1) * 0.94), h * (0.05 + (1 / 12) * 0.92), 0.26];
          return [
            w * (0.045 + k * 0.136 + R(i, 1) * 0.088),
            h * (0.05 + ((a + e * (b - a)) / 12) * 0.92),
            e === 0 || e === 1 ? 1 : 0.2 + 0.4 * Math.sin(e * Math.PI) * (k === 6 ? 1.4 : 1),
          ];
        },
        say: (u) => {
          const k = sn(u),
            s = sl[k];
          return [`${k === 6 ? "7h 10m" : dur(Math.round(nh(s) / 5) * 5)}, from ${five((s[0] % 24) * 60)} to ${five(s[1] * 60)}.`, sd[k]];
        },
        mod: (i, q, t, w, h, z) => {
          if (i % 12 && i % 7 !== sn(z.s.tu)) q.b *= 1 - 0.55 * z.s.a;
        },
        foot: chip("Wind down at 22:30", "moon") + "<small>Adds a reminder</small>",
        init: (z) => {
          const b = $(".chp", z.el);
          b.onclick = () => {
            const on = b.getAttribute("aria-pressed") !== "true";
            b.setAttribute("aria-pressed", on);
            $("small", z.el).textContent = on ? "Reminder set for tonight" : "Adds a reminder";
          };
        },
      }),
    ],
  );
})();
