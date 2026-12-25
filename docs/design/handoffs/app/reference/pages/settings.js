/* Settings, round two. One list for everything, and two finer ways to change it. Example only, keys and passwords never appear here. */
(function () {
  const { ic, $, $$, clamp, mix, to } = O,
    { esc, c, g } = P,
    R = K.R,
    T = Z.TAU,
    { L, SEC, CSS, row, wire, W } = P.S,
    pk = (id, m) => [() => Math.max(0, m.indexOf(L[id].v)), (n) => (L[id].v = m[n])];
  /* the words and the controls are the same settings */
  let small = 0,
    imp = 0,
    week = 0;
  P.S.map = [
    [() => (L[0].v > 0.5 ? 0 : L[0].v > 0.08 ? 1 : 2), (n) => (L[0].v = [0.7, 0.3, 0][n])],
    [
      () => (P.S.th === 2 ? 2 : L[1].v > 0.7 ? 1 : 0),
      (n) => {
        P.S.th = n === 2 ? 2 : 0;
        L[1].v = n === 1 ? 0.9 : 0.4;
      },
    ],
    pk(2, [0, 1, 2]),
    pk(3, [1, 2, 0]),
    pk(5, [0, 1]),
    pk(6, [0, 1]),
    pk(7, [1, 0, 2]),
    [
      () => (L[8].v ? (L[9].v ? 0 : 1) : L[9].v ? 2 : 3),
      (n) => {
        L[8].v = +(n < 2);
        L[9].v = +(n === 0 || n === 2);
      },
    ],
    null,
    [
      () => (L[10].v ? imp : 2),
      (n) => {
        imp = n === 1 ? 1 : 0;
        L[10].v = +(n < 2);
      },
    ],
    [
      () => (L[12].v ? small * 2 : 1),
      (n) => {
        small = +(n === 2);
        L[12].v = +(n !== 1);
      },
    ],
    pk(13, [1, 0]),
    [
      () => (L[15].v ? week : 2),
      (n) => {
        week = n === 1 ? 1 : 0;
        L[15].v = +(n < 2);
      },
    ],
    pk(18, [1, 0]),
  ];

  /* SE7: the setting, its sentence and what it does, in one place */
  const S7 = [
      ["Show ", 0, " grain on ", 1, ", with ", 2, " motion and ", 3, " text."],
      ["My week starts on ", 4, ". I write time as ", 5, ", and nobody plans over ", 6, "."],
      ["Tell me ", 7, ". Between ", 8, ", ", 9, "."],
      ["It may ", 10, ", and it ", 11, " what I tell it."],
      ["Copy everything ", 12, ". My notes ", 13, " with Obsidian."],
      null,
    ],
    HK = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
  const one = {
    css: `${CSS} .nv7{position:absolute;left:24px;top:4px;right:24px;display:flex;gap:4px} .nv7 .a-r{width:auto;min-height:52px;font-size:17.5px;padding:0 20px 0 14px} .ed7{position:absolute;left:24px;top:76px;bottom:20px;width:46%;padding:28px 24px 16px;display:flex;flex-direction:column} .ed7 .a-sc{flex:1} .ed7 .tx7{padding:14px;font-weight:250;font-size:33px;line-height:1.55;letter-spacing:-.022em;color:#aaa69d} .tx7 button{display:inline;font:inherit;letter-spacing:inherit;color:#fff;border-bottom:1.5px solid rgba(var(--warm),.32);line-height:1.15} .tx7 button:hover{border-color:#fff} .ed7 header{display:flex;align-items:center;padding:0 14px 12px} .pv7{position:absolute;left:calc(46% + 48px);right:24px;top:76px;bottom:20px;border-radius:18px;overflow:hidden;background:radial-gradient(120% 100% at 20% 0,var(--a),var(--b));box-shadow:0 30px 60px #000b,inset 0 1px 0 rgba(var(--warm),.18)} .pv7 .f7{position:absolute;inset:80px 40px 110px} .pv7 .cap7{position:absolute;left:30px;right:30px;bottom:26px;color:var(--tx);font-size:calc(17px*var(--ts,1))} .pv7 .cap7 b{display:block;font-weight:300;font-size:calc(25px*var(--ts,1));color:#fff;letter-spacing:-.02em} .pv7 .lb7 span{position:absolute;translate:-50% -50%;color:var(--hi);font-size:15px;white-space:nowrap} .pv7 .lb7{position:absolute;inset:80px 40px 110px;pointer-events:none}`,
    html: `<nav class="nv7" aria-label="Groups">${SEC.map(([n, i], k) => `<button class="a-r" data-i="${k}">${ic(i)}<span>${n}</span></button>`).join("")}</nav><section class="ed7 a-sl"><header><h1 class="a-h a-g"></h1><div class="sw7">${P.seg(["Controls", "Words"])}</div></header><div class="a-sc bd7"></div></section><section class="pv7" aria-label="Preview"><div class="f7"></div><div class="lb7"></div><p class="cap7" aria-live="polite"></p></section>`,
    run(b) {
      let s = 0,
        wd = 0,
        touch = null;
      const pv = $(".pv7", b),
        bd = $(".bd7", b),
        hours = [
          [9, 11],
          [10, 12],
          [16, 18],
        ],
        REM = [8, 11.5, 14.6, 16, 18.5, 23, 2.2],
        h12 = (h) => (L[6].v ? `${h % 12 || 12} ${h < 12 ? "am" : "pm"}` : `${h}:00`);
      const keyAt = () => {
        const l = L.filter((q) => q.sec === "Keys").map((q) => q.v.toLowerCase().split(" ").at(-1));
        return HK.flatMap((r, y) =>
          [...r].map((k, x) => ({
            k,
            x: (x + 0.5 + y * 0.35) / 10.4,
            y: (y + 0.7) / 3.4,
            on: l.includes(k),
            c: L.find((q) => q.sec === "Keys" && q.v.toLowerCase().split(" ").at(-1) === k),
          })),
        );
      };
      const show = () => {
        const k = 1.35 - L[1].v * 1.1,
          a = [
            [40, 41, 45],
            [24, 25, 30],
            [52, 47, 42],
          ][P.S.th || 0];
        pv.style.setProperty("--a", `rgb(${a.map((v) => v * k)})`);
        pv.style.setProperty("--b", `rgb(${a.map((v) => v * k * 0.45)})`);
        pv.style.setProperty("--ts", [0.9, 1, 1.18][L[3].v]);
        const bh = hours[L[7].v],
          cap = [
            ["Tuesday, 14:20", `${Math.round(L[0].v * 100)}% grain, ${["full", "calm", "no"][L[2].v]} motion`],
            [`${h12(bh[0])} to ${h12(bh[1])} stays free`, `The week begins on ${["Monday", "Sunday"][L[5].v]}`],
            [
              L[8].v || L[9].v ? `${REM.filter((h) => !L[10].v || (h > 7 && h < 22.5)).length} of 7 reach you` : "Nothing reaches you",
              L[10].v ? "Quiet from 22:30 to 07:00, they wait until morning" : "Day and night",
            ],
            [
              L[13].v ? "It builds on what you said" : "Every talk starts empty",
              L[12].v ? "It suggests, you decide. No model is connected yet." : "It only answers. No model is connected yet.",
            ],
            [
              L[15].v ? (week ? "One copy each week" : "Seven copies, one per night") : "No automatic copies",
              L[18].v ? "Notes go both ways with the vault" : "Notes stay inside core",
            ],
            [touch || "Four keys do most of the work", "Click a key on the left, then press the new one"],
          ][s];
        $(".cap7", b).innerHTML = `<b>${cap[0]}</b>${cap[1]}`;
        const WD = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
          wl = L[5].v ? ["Sun", ...WD.slice(0, 6)] : WD;
        $(".lb7", b).innerHTML = (
          s === 1
            ? [0, 6, 12, 18].map((h) => [h / 24 + 0.02, 0.66, h12(h)]).concat(wl.map((d, i) => [(i + 0.5) / 7, 0.98, d]))
            : s === 2
              ? [0, 6, 12, 18].map((h) => [h / 24 + 0.02, 0.94, h12(h)])
              : s === 3
                ? [
                    [0.16, 0.92, "You"],
                    [0.84, 0.92, "Agent"],
                  ]
                : s === 4
                  ? week || !L[15].v
                    ? [[0.93, 0.97, L[15].v ? "Sun" : ""]]
                    : wl.map((d, i) => [(i + 0.5) / 7, 0.97, d])
                  : s === 5
                    ? keyAt().map((k) => [k.x, k.y, k.k.toUpperCase()])
                    : []
        )
          .map(([x, y, t]) => `<span style="left:${x * 100}%;top:${y * 100}%">${t}</span>`)
          .join("");
        O.reduced && O.kick();
      };
      const body = () => {
        $(".ed7 h1", b).textContent = SEC[s][0];
        $(".sw7", b).style.visibility = S7[s] ? "" : "hidden";
        if (wd && S7[s]) {
          bd.innerHTML = `<p class="tx7">${S7[s].map((x) => (typeof x === "string" ? x : `<button data-w="${x}">${W[x][P.S.map[x] ? P.S.map[x][0]() : one.q || 0]}</button>`)).join("")}</p>`;
          $$("[data-w]", bd).forEach((e) => {
            const i = +e.dataset.w,
              m = P.S.map[i] || [() => one.q || 0, (n) => (one.q = n)];
            e.onclick = () =>
              P.menu(
                e,
                W[i].map((x, k) => [x, k === m[0]() ? "check" : ""]),
                (k) => {
                  const o = m[0]();
                  if (k === o) return;
                  m[1](k);
                  body();
                  show();
                  P.undo("Changed", () => {
                    m[1](o);
                    body();
                    show();
                  });
                },
              );
          });
        } else {
          bd.innerHTML = L.filter((q) => q.sec === SEC[s][0])
            .map(row)
            .join("");
          wire(bd, show);
        }
      };
      P.pick(
        $(".nv7", b),
        (i) => {
          s = i;
          touch = null;
          body();
          show();
        },
        0,
      );
      P.sw($(".sw7 .a-sw", b), (i) => {
        wd = i;
        body();
      });
      bd.addEventListener("pointerover", (e) => {
        const r = e.target.closest(".st0");
        if (s === 5 && r) {
          touch = `${L[+r.dataset.s].v}: ${L[+r.dataset.s].n.toLowerCase()}`;
          $(".cap7 b", b).textContent = touch;
        }
      });
      let ph = 0;
      Z.g($(".f7", b), 8600, () => [0, 0, 0], {
        k: 6,
        part: 24,
        pre: (t, dt) => (ph += dt * [1, 0.25, 0][L[2].v]),
        mod: (i, o, t, w, h) => {
          const a = R(i, 1),
            u = R(i, 2),
            v = R(i, 3);
          o.e = 0;
          if (a > 0.08 + L[0].v * 0.92 && s === 0) {
            o.x = w / 2 + (v - 0.5) * w;
            o.y = h / 2 + (u - 0.5) * h;
            o.b = 0;
            return;
          }
          if (s === 0) {
            const q = Math.min(w, h) * 0.42,
              an = v * T - T / 4 + Math.sin(ph * 0.4 + u * 6) * 0.014,
              dn = v < 0.6;
            const r = q + (u - 0.5) * (dn ? 50 : 18) + Math.sin(an * 5 + ph) * (L[2].v === 2 ? 0 : 5);
            o.x = w / 2 + Math.cos(an) * r;
            o.y = h / 2 + Math.sin(an) * r;
            o.b = dn ? 0.25 + u * 0.6 : 0.16;
            if (Math.abs(v - 0.6) < 0.007) {
              o.e = L[4].v ? 0 : 1;
              o.b = 1;
            }
          } else if (s === 1) {
            const bh = hours[L[7].v];
            if (i % 5 === 0) {
              const k = (i >> 3) % 7;
              o.x = ((k + 0.5) / 7) * w + (a - 0.5) * (w / 7) * 0.6;
              o.y = h * (0.92 - u * (0.05 + 0.13 * R(k + (L[5].v ? 6 : 7), 9)));
              o.b = 0.5;
            } else {
              const H = a * 24,
                on = H > bh[0] && H < bh[1];
              o.x = a * w;
              o.y = h * 0.6 - u * h * (on ? 0.52 : 0.05 + 0.06 * Math.sin(H * 0.9 + 1) ** 2);
              o.b = on ? 0.85 : 0.35;
            }
          } else if (s === 2) {
            if (i % 3) {
              const k = (i >> 2) % 7,
                H = REM[k],
                q = L[10].v && (H < 7 || H > 22.5),
                off = !(L[8].v || L[9].v),
                r = Math.sqrt(u) * (q || off ? 9 : 26 + 3 * Math.sin(ph * 1.6 + k)),
                an = v * T;
              o.x = (H / 24) * w + Math.cos(an) * r;
              o.y = h * (q || off ? 0.82 : 0.4 + 0.12 * Math.sin(k * 2.1)) + Math.sin(an) * r;
              o.b = q || off ? 0.22 : 0.9 - u * 0.4;
            } else {
              const H = a * 24,
                q = L[10].v && (H < 7 || H > 22.5);
              o.x = a * w;
              o.y = h * 0.86 + (u - 0.5) * (q ? 22 : 4);
              o.b = q ? 0.2 : 0.7;
            }
          } else if (s === 3) {
            const z = i % 4,
              an = v * T;
            if (z < 2) {
              const r = Math.sqrt(u) * Math.min(w, h) * 0.13;
              o.x = w * (z ? 0.84 : 0.16) + Math.cos(an + ph * 0.1) * r;
              o.y = h * 0.45 + Math.sin(an + ph * 0.1) * r;
              o.b = 0.8 - u * 0.3;
            } else if (z === 2) {
              const q = (a + ph * 0.03) % 1;
              o.x = w * (0.26 + 0.48 * q);
              o.y = h * 0.45 - Math.sin(q * Math.PI) * h * 0.16 + (u - 0.5) * 7;
              o.b = 0.8;
            } else {
              const lay = (i >> 2) % 5,
                on = L[13].v;
              o.x = w * (0.84 + (v - 0.5) * 0.24);
              o.y = h * (0.66 + lay * 0.04) + (u - 0.5) * 3;
              o.b = on ? 0.75 - lay * 0.12 : 0;
              if (!on) o.y -= 60 * u;
            }
          } else if (s === 4) {
            const n = L[15].v ? (week ? 1 : 7) : 0,
              k = week ? 6 : i % 7,
              lay = (i >> 3) % 8;
            o.x = ((k + 0.5) / 7) * w + (a - 0.5) * (w / 7) * 0.56;
            o.y = h * (0.88 - lay * 0.085) + (u - 0.5) * 3;
            o.b = n ? 0.28 + (k / 6) * 0.65 : 0.05;
          } else {
            const ks = keyAt(),
              q = ks[(i >> 1) % ks.length],
              ss = Math.min(w / 10.4, h / 3.4) * 0.78,
              e = i % 2,
              x = e ? (a - 0.5) * ss : (Math.round(a) - 0.5) * ss,
              y = e ? (Math.round(v) - 0.5) * ss : (v - 0.5) * ss;
            o.x = q.x * w + (q.on && u > 0.4 ? (a - 0.5) * ss : x);
            o.y = q.y * h + (q.on && u > 0.4 ? (v - 0.5) * ss : y);
            o.b = q.on ? (u > 0.4 ? 0.34 : 1) : 0.22;
          }
        },
      });
      show();
      P.S.on = show;
      return () => {
        body();
        show();
      };
    },
  };
  P.set("settings", [
    {
      name: "The answer beside it",
      why: "Every group has a preview that shows what the setting does, not only how it looks. Switch the same group between controls and a sentence.",
      tip: "Choose a group, change a value and watch the right side. Words turns the controls into a sentence.",
      run(pg, bar) {
        P.tabs(pg, bar, [{ ...one, n: "Settings" }]);
      },
    },
  ]);
})();
