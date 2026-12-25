/* Projects and goals: what is moving, what is due, and what it is all for. */
(function () {
  const { ic, $, $$, clamp, dur } = O,
    { esc, c, g } = P,
    J = D.projects,
    eur = (v) => "€" + Math.round(v / 100).toLocaleString("en-GB"),
    MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    date = (d) => {
      const t = new Date(Date.UTC(2026, 11, 22 + Math.round(d)));
      return t.getUTCDate() + " " + MON[t.getUTCMonth()];
    },
    tk = (n) => D.tasks.filter((t) => t.project === n),
    nt = { core: [0, 2, 5], Agent: [8, 9], Velvet: [], College: [6, 7, 11], IBPA: [] },
    open = (n) => tk(n).filter((t) => t.col !== "Done");
  P.J = { J, eur, date, tk, nt, open, MON };
  P.keep("projects", [
    {
      name: "The year ahead",
      why: "All projects and goals on one line of time. You see where they crowd, and move a milestone by hand.",
      mid: P.seg(["Three months", "Half a year", "Year"]),
      tip: "Drag a flag to another date. Focus one and use the arrow keys for single days.",
      css: `.tm2{position:absolute;left:210px;right:40px;top:8px;bottom:20px;border-left:1px solid rgba(var(--warm),.1)} .mt2{position:absolute;top:0;bottom:0;border-left:1px solid rgba(var(--warm),.06);padding:4px 10px;color:var(--mu);font-size:15px} .ln2{position:absolute;left:-186px;right:0} .ln2>b{position:absolute;left:0;top:50%;translate:0 -50%;font-weight:300;font-size:20px;color:var(--hi)} .ln2>b small{display:block;font-size:14.5px;color:var(--mu);font-weight:400} .bd2{position:absolute;left:186px;top:50%;height:44px;translate:0 -50%;border-radius:9px;background:#0005;box-shadow:inset 1px 2px 7px #0007} .bd2 i{position:absolute;inset:3px} .fg2{position:absolute;top:50%;z-index:3;min-height:44px;display:flex;align-items:center;translate:-9px -50%;cursor:ew-resize;touch-action:none;gap:7px;color:var(--hi);font-size:15px;white-space:nowrap} .fg2::before{content:"";width:16px;height:16px;border-radius:50%;background:#1d1e21;box-shadow:inset 0 0 0 2px var(--pp),0 0 0 4px #141517;flex:none;transition:.2s} .fg2:hover::before,.fg2.dg2::before{transform:scale(1.25)} .fg2.dn2::before{background:var(--pp)} .fg2 span{background:#1a1b1dcc;border-radius:6px;padding:3px 7px} .fg2.dg2{color:#fff;z-index:5} .nw2{position:absolute;top:0;bottom:0;width:2px;background:var(--now);z-index:1} .nw2::after{content:"Today";font-style:normal;position:absolute;left:8px;top:28px;color:var(--now);font-size:15px}`,
      html: () => `<div class="tm2"></div>`,
      run(pg, bar) {
        let z = 0;
        const el = $(".tm2", pg),
          SP = [100, 190, 366],
          G = D.goals.map((q, i) => ({ q, d: [40, 111, 69, 9][i] })),
          draw = () => {
            const span = SP[z],
              x = (d) => ((d + 24) / (span + 24)) * 100,
              st = Date.UTC(2026, 11, 22),
              M = [...Array(13)].map((_, i) => (Date.UTC(2027, i, 1) - st) / 864e5).filter((d) => d < span),
              rows = J.length + G.length,
              H = 92 / rows;
            el.innerHTML =
              M.map((d, i) => `<span class="mt2" style="left:${x(d)}%">${MON[i % 12]}</span>`).join("") +
              `<i class="nw2" style="left:${x(0)}%"></i>` +
              J.map((p, i) => {
                const end = Math.max(p.left, ...p.ms.map((m) => m[1] * 365));
                return `<div class="ln2" style="top:${8 + i * H}%;height:${H}%"><b>${p.name}<small>${p.left} days</small></b><div class="bd2" style="width:calc((100% - 186px)*${Math.min(1, x(end) / 100)})">${g("fill", p.p, { n: 1.3, b: 0.55 })}</div>${p.ms
                  .map((m, k) => {
                    const q = x(m[1] * 365);
                    return q < 100
                      ? `<button class="fg2 ${m[2] ? "dn2" : ""}" data-p="${i}" data-m="${k}" aria-label="${p.name}, ${m[0]}, ${date(m[1] * 365)}" style="left:calc(186px + (100% - 186px)*${q / 100})">${q < 93 && (z === 0 || k === p.ms.length - 1 || (p.ms[k + 1][1] - m[1]) * 365 > SP[z] / 11) ? `<span>${m[0]}</span>` : ""}</button>`
                      : "";
                  })
                  .join("")}</div>`;
              }).join("") +
              G.map(
                (q, i) =>
                  `<div class="ln2" style="top:${8 + (J.length + i) * H}%;height:${H}%"><b style="font-size:16.5px;max-width:170px;line-height:1.15">${esc(q.q.name)}</b><div class="bd2" style="height:18px;width:calc((100% - 186px)*${Math.min(1, x(q.d) / 100)})">${g("fill", q.q.p, { n: 0.9, b: 0.9 })}</div></div>`,
              ).join("");
            const mv = (p, k, d, say) => {
              J[p].ms[k][1] = clamp(d, -20, 360) / 365;
              draw();
            };
            $$(".fg2", el).forEach((b) => {
              const p = +b.dataset.p,
                k = +b.dataset.m;
              b.onpointerdown = (e) => {
                const o = J[p].ms[k][1],
                  W = el.clientWidth,
                  x0 = e.clientX;
                let moved = 0;
                b.classList.add("dg2");
                const m = (q) => {
                    moved = 1;
                    const d = clamp(Math.round(o * 365 + ((q.clientX - x0) / W) * (span + 24)), -20, 360);
                    J[p].ms[k][1] = d / 365;
                    b.style.left = `calc(186px + (100% - 186px)*${x(d) / 100})`;
                    b.innerHTML = `<span>${J[p].ms[k][0]}, ${date(d)}</span>`;
                  },
                  u = () => {
                    removeEventListener("pointermove", m);
                    removeEventListener("pointerup", u);
                    draw();
                    if (moved)
                      P.undo(`${J[p].ms[k][0]}: ${date(J[p].ms[k][1] * 365)}`, () => {
                        J[p].ms[k][1] = o;
                        draw();
                      });
                  };
                addEventListener("pointermove", m);
                addEventListener("pointerup", u);
              };
              b.onkeydown = (e) => {
                const v = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
                if (v) {
                  e.preventDefault();
                  mv(p, k, J[p].ms[k][1] * 365 + v * (e.shiftKey ? 7 : 1));
                  $(`[data-p="${p}"][data-m="${k}"]`, el)?.focus();
                  O.toast(`${J[p].ms[k][0]}, ${date(J[p].ms[k][1] * 365)}`);
                }
              };
            });
            O.reduced && O.kick();
          };
        P.live(pg, 3800, { top: 0 });
        draw();
        P.sw($(".mid .a-sw", bar), (v) => {
          z = v;
          draw();
        });
        return typeof draw === "function" ? draw : 0;
      },
    },
    {
      name: "Why am I doing this",
      why: "Goals from the year down to this week, tied by grain. Pick anything and its whole chain lights up.",
      mid: `<span class="a-m">Goals, from far to near</span>`,
      tip: "Click any step to see what it serves. Split it writes a smaller step beneath it.",
      css: `.w4{position:absolute;left:24px;right:24px;top:4px;bottom:112px;display:grid;grid-template-columns:repeat(4,1fr);gap:0 84px} .cl4{display:flex;flex-direction:column;gap:12px;min-height:0} .cl4>h2{color:var(--mu);font-weight:400;font-size:16px;padding:4px 4px 2px} .st4{flex:1;display:flex;flex-direction:column;justify-content:space-around;gap:10px} .g4b{position:relative;text-align:left;padding:15px 18px;border-radius:13px;background:linear-gradient(160deg,#2b2c30,#202124);box-shadow:0 10px 20px #0008,inset 0 1px 0 rgba(var(--warm),.15);transition:opacity .3s,transform .3s} .g4b b{display:block;font-weight:300;font-size:19px;color:#fff;line-height:1.2} .g4b small{color:var(--mu);font-size:14.5px;display:block;margin-top:5px} .g4b i{height:10px;margin-top:9px} .dm4 .g4b:not(.on4){opacity:.22} .g4b.sl4{box-shadow:0 14px 26px #000a,inset 0 0 0 1.5px var(--pp)} .ft4{position:absolute;left:24px;right:24px;bottom:20px;height:78px;padding:0 16px 0 28px;display:flex;align-items:center;gap:14px}`,
      html: () => `<div class="w4"></div><section class="ft4 a-sm"></section>`,
      run(pg) {
        const Q = [
            [
              ["Ship core v2", 0.62, "7 of 11 parts"],
              ["Run a half marathon", 0.41, "9 of 21 km"],
              ["Six months of savings", 0.74, "€8,880 of €12,000"],
              ["Read 24 books", 0.875, "21 of 24"],
            ],
            [
              ["Planner and diagrams", 0.8, "by 31 Jan", 0],
              ["Run 15 km", 0.6, "by 28 Feb", 1],
              ["Save €1,500", 0.55, "by 1 Mar", 2],
            ],
            [
              ["Calendar views", 0.5, "December", 0],
              ["Three runs a week", 0.66, "December", 1],
              ["Keep €500 back", 0.9, "December", 2],
              ["Two books", 0.5, "December", null, 3],
            ],
            [
              ["Calendar heat view", 0.4, "today, 1h 30m", 0],
              ["Long run", 0, "Saturday, 11 km", 1],
              ["Stay under €60 on food out", 0.9, "until Sunday", 2],
              ["Read The Order of Time", 0.5, "today, 45m", 3],
            ],
          ],
          N = [];
        Q.forEach((l, col) =>
          l.forEach(([n, p, m, up, skip], i) =>
            N.push({
              id: N.length,
              col,
              i,
              n,
              p,
              m,
              up: col === 0 ? null : up != null ? N.find((k) => k.col === col - 1 && k.i === up)?.id : N.find((k) => k.col === 0 && k.i === skip)?.id,
            }),
          ),
        );
        let s = 0;
        const ch = (id) => {
          const r = new Set([id]);
          let k = N[id];
          while (k.up != null) {
            r.add(k.up);
            k = N[k.up];
          }
          const dn = (i) =>
            N.filter((q) => q.up === i).forEach((q) => {
              r.add(q.id);
              dn(q.id);
            });
          dn(id);
          return r;
        };
        const draw = () => {
          const on = s == null ? new Set() : ch(s),
            w = $(".w4", pg);
          w.classList.toggle("dm4", s != null);
          w.innerHTML = ["This year", "This quarter", "This month", "This week"]
            .map(
              (h, c0) =>
                `<div class="cl4"><h2>${h}</h2><div class="st4">${N.filter((k) => k.col === c0)
                  .map(
                    (k) =>
                      `<button class="g4b ${on.has(k.id) ? "on4" : ""} ${k.id === s ? "sl4" : ""}" data-id="${k.id}"><b>${esc(k.n)}</b><small>${k.m}</small>${g("fill", k.p, { n: 0.8 })}</button>`,
                  )
                  .join("")}</div></div>`,
            )
            .join("");
          $$("[data-id]", w).forEach(
            (b) =>
              (b.onclick = () => {
                s = s === +b.dataset.id ? null : +b.dataset.id;
                draw();
                $(`[data-id="${b.dataset.id}"]`, w)?.focus({ preventScroll: true });
              }),
          );
          const k = s != null && N[s],
            top = k && [...on].map((i) => N[i]).find((q) => q.col === 0),
            f = $(".ft4", pg);
          f.innerHTML = k
            ? `<div class="a-g"><h1 class="a-t">${esc(k.n)}</h1><p class="a-m">${k.col ? `Serves ${esc(top.n)}. ` : ""}${Math.round(k.p * 100)}% done, ${k.m}.</p></div>${k.col < 3 ? c("Split it", "branch", "data-sp") : c("Start now", "focus", 'data-work="Timer started"', "pr")}${c("Update", "pen", "data-up")}`
            : `<h1 class="a-t a-g">Four goals this year, three on pace</h1><p class="a-m">Look back at them on 31 December</p>`;
          const sp = $("[data-sp]", f);
          if (sp)
            sp.onclick = () => {
              N.push({ id: N.length, col: k.col + 1, i: 9, n: "New smaller step", p: 0, m: "write it down", up: k.id });
              draw();
              P.undo("One smaller step added", () => {
                N.pop();
                draw();
              });
            };
          const up = $("[data-up]", f);
          if (up)
            up.onclick = (e) =>
              P.menu(
                up,
                [
                  ["A little further", "plus"],
                  ["Done", "check"],
                  ["Start again", "undo"],
                ],
                (i) => {
                  const o = k.p;
                  k.p = i === 0 ? Math.min(1, k.p + 0.1) : i === 1 ? 1 : 0;
                  draw();
                  P.undo(`${k.n}: ${Math.round(k.p * 100)}%`, () => {
                    k.p = o;
                    draw();
                  });
                },
              );
          O.reduced && O.kick();
        };
        draw();
        P.live(pg, 5200, {
          links: () => {
            const on = s == null ? null : ch(s),
              q = (i) => $(`[data-id="${i}"]`, pg);
            return N.filter((k) => k.up != null).map((k) => [q(k.up), q(k.id), 5, on ? (on.has(k.id) && on.has(k.up) ? 1 : 0.08) : 0.45]);
          },
        });
        return typeof draw === "function" ? draw : 0;
      },
    },
  ]);
})();
