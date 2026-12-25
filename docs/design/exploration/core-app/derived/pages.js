/* Made by build.cjs from the approved pages. Do not edit. */

/* ===== views/tasking ===== */
/* Tasking: what to do, in which order, and what stands in the way. */
(function () {
  const { ic, $, $$, clamp, dur } = O,
    { esc, c, g } = P,
    copy = () => D.tasks,
    open = (t) => t.col !== "Done" && t.col !== "Gone";
  const PJ = ["All", "core", "Agent", "College", "Velvet", "Home"];
  const inPj = (t, p) => p === "All" || t.project === p || (p === "Home" && /People|Reading|IBPA/.test(t.project));
  P.keep("tasking", [
    {
      name: "Board",
      why: "Five stages side by side. The dust under each name shows how much work stands there, not just how many cards.",
      mid: P.seg(PJ),
      tip: "Drag a card to another stage. Right-click it for more. Choose a project above.",
      css: `.w2{position:absolute;inset:6px 24px 24px;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px} .co2{display:flex;flex-direction:column;min-width:0;border-radius:14px;padding:4px} .co2>header{padding:10px 12px 0;color:var(--hi);font-size:19px;font-weight:300;display:flex;justify-content:space-between;align-items:baseline} .co2>header small{color:var(--mu);font-size:14.5px} .co2>i{height:26px;margin:0 6px 10px} .cs2{flex:1;display:grid;align-content:start;gap:9px;padding:2px 4px 20px} .k2{position:relative;padding:15px 16px 13px;border-radius:12px;background:linear-gradient(160deg,#2b2c30,#212225);box-shadow:0 10px 18px #0007,inset 0 1px 0 rgba(var(--warm),.15);color:var(--hi);font-size:16.5px;line-height:1.3;transition:transform .2s,box-shadow .2s} .k2:hover{transform:translateY(-2px)} .k2 p{display:flex;justify-content:space-between;margin-top:9px;font-size:14px;color:var(--mu)} .k2>i{height:7px;margin-top:9px} .k2.wt{opacity:.75} .ad2{min-height:46px;border-radius:12px;color:var(--mu);display:flex;align-items:center;justify-content:center;gap:9px} .ad2:hover{color:#fff;background:rgba(var(--warm),.06)}`,
      html: () =>
        `<div class="w2">${D.cols.map((n) => `<section class="co2" data-drop="${n}"><header>${n}<small></small></header>${g("dust", 0.5, { n: 2 })}<div class="cs2 a-sc"></div></section>`).join("")}</div>`,
      run(pg, bar) {
        const T = copy();
        let pj = "All";
        const w = $(".w2", pg),
          draw = () =>
            $$(".co2", w).forEach((z) => {
              const l = T.filter((t) => t.col === z.dataset.drop && inPj(t, pj)),
                m = l.reduce((a, t) => a + t.len, 0),
                i = $(":scope>i", z);
              $("header small", z).textContent = l.length ? dur(m) : "";
              i.dataset.v = clamp(m / 330, 0.04, 1);
              i.dataset.n = 0.3 + m / 70;
              $(".cs2", z).innerHTML =
                l
                  .map(
                    (t) =>
                      `<div class="k2 a-dr ${t.col === "Waiting" ? "wt" : ""}" tabindex="0" data-id="${t.id}">${esc(t.title)}${t.sub[1] ? g("fill", t.sub[0] / t.sub[1], { n: 0.7, b: 0.8 }) : ""}<p><span>${t.project}</span><span>${t.col === "Waiting" && t.deps.length ? "waits" : t.col === "Done" ? "took " + dur(t.took || t.len) : dur(t.len)}</span></p></div>`,
                  )
                  .join("") + `<button class="ad2">${ic("plus")}Add</button>`;
              $(".ad2", z).onclick = (e) => P.addTask(e.currentTarget, { col: z.dataset.drop, project: pj === "All" ? "core" : pj }, draw);
            });
        const go = (t, n) => {
            const o = t.col;
            if (o === n) return;
            t.col = n;
            draw();
            $(`[data-id="${t.id}"]`, w)?.focus({ preventScroll: true });
            P.undo(`${t.title}: ${n}`, () => {
              t.col = o;
              draw();
            });
          },
          menu = (el, at) => {
            const t = T[+el.dataset.id];
            P.menu(
              at || el,
              D.cols.filter((n) => n !== t.col).map((n) => [`Move to ${n}`, n === "Done" ? "check" : "arrow"]),
              (i, n) => go(t, n.slice(8)),
            );
          };
        P.live(pg, 3400);
        P.drag(w, ".k2", { drop: (el, z) => go(T[+el.dataset.id], z.dataset.drop), click: (el) => P.task(T[+el.dataset.id], draw) });
        w.oncontextmenu = (e) => {
          const k = e.target.closest(".k2");
          if (k) {
            e.preventDefault();
            menu(k, { x: e.clientX, y: e.clientY });
          }
        };
        P.sw($(".mid .a-sw", bar), (i) => {
          pj = PJ[i];
          draw();
        });
        return typeof draw === "function" ? draw : 0;
      },
    },
    {
      name: "Two questions",
      why: "How important, how urgent. A free plane instead of four boxes, so order inside a corner also means something.",
      mid: P.seg(PJ),
      tip: "Drag a task to say how it feels now. The best next one is named at the top right.",
      css: `.pl3{position:absolute;left:64px;right:392px;top:10px;bottom:56px} .ax3{position:absolute;color:var(--mu);font-size:15px} .q3{position:absolute;color:rgba(var(--warm),.42);font-weight:250;font-size:30px;letter-spacing:-.03em;pointer-events:none} .d3{position:absolute;translate:-50% -50%;width:max-content;max-width:190px;min-height:44px;padding:8px 14px;border-radius:12px;font-size:15.5px;line-height:1.25;color:var(--hi);background:#1a1b1dd9;box-shadow:0 8px 14px #0007,inset 0 1px 0 rgba(var(--warm),.18);z-index:3;display:flex;align-items:center} .d3:hover,.d3:focus{background:#33343a;z-index:6} .d3.on{background:var(--pp);color:#1b1a18} .d3>i{position:absolute;left:50%;top:50%;translate:-50% -50%;z-index:-1} .sd3{position:absolute;right:24px;top:10px;bottom:24px;width:336px;padding:26px 26px 20px;display:flex;flex-direction:column;gap:14px} .hz3,.vz3{position:absolute} .hz3{left:0;right:0;top:50%;height:4px} .vz3{top:0;bottom:0;left:50%;width:4px} @media(max-width:1240px){.pl3{right:338px} .ax3[style*="right"]{right:338px!important} .sd3{width:290px;padding:20px 18px 16px} .q3{font-size:24px} .d3{display:block;max-width:136px;padding:12px;font-size:14px;line-height:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis} .d3>i{display:none} .d3:is(:hover,:focus){max-width:none}}`,
      html: () =>
        `<div class="pl3" data-drop="1">${["Do now", "Plan it", "Hand over", "Let go"].map((n, i) => `<span class="q3" style="${i % 2 ? "left:10px" : "right:10px;text-align:right"};${i < 2 ? "top:2px" : "bottom:4px"}">${n}</span>`).join("")}${g("line", 1, { cls: "hz3", b: 0.4, n: 1.4 })}<i class="vz3" style="background:linear-gradient(#0000,rgba(var(--warm),.2) 20% 80%,#0000);width:1px"></i><div class="pts"></div></div><span class="ax3" style="left:64px;bottom:22px">Can wait</span><span class="ax3" style="right:392px;bottom:22px">Urgent</span><span class="ax3" style="left:24px;top:50%;writing-mode:vertical-rl;rotate:180deg;translate:0 -50%">Important</span><aside class="sd3 a-sl"></aside>`,
      run(pg, bar) {
        const T = copy();
        let pj = "All",
          s = 0;
        const pl = $(".pl3", pg),
          pts = $(".pts", pg),
          sc = (t) => t.imp * 1.15 + t.urg - (t.deps.some((k) => open(T[k])) ? 1 : 0),
          draw = () => {
            const l = T.filter((t) => open(t) && inPj(t, pj));
            pts.innerHTML = l
              .map(
                (t) =>
                  `<div class="d3 a-dr ${t.id === s ? "on" : ""}" tabindex="0" data-id="${t.id}" style="left:${8 + t.urg * 84}%;top:${94 - t.imp * 88}%">${g("blob", 1, { n: 0.4 + t.len / 60, b: 0.5, st: `width:${110 + t.len}px;height:${110 + t.len}px` })}${esc(t.title)}</div>`,
              )
              .join("");
            P.apart($$(".d3", pts));
            const r = [...l].sort((a, b) => sc(b) - sc(a)),
              t = T[s];
            $(".sd3", pg).innerHTML =
              `<p class="a-m">Best next</p><h2 class="a-t">${r[0] ? esc(r[0].title) : "Nothing open"}</h2><div class="a-g a-sc">${r
                .slice(1, 7)
                .map(
                  (q) =>
                    `<button class="a-r" data-s="${q.id}" aria-pressed="${q.id === s}"><span>${esc(q.title)}</span><small>${dur(q.len)}</small></button>`,
                )
                .join(
                  "",
                )}</div>${t ? `<p class="a-m">${esc(t.title)} is ${t.imp > 0.5 ? "important" : "not so important"} and ${t.urg > 0.5 ? "urgent" : "can wait"}.</p>` : ""}<div class="a-f">${c("Start it", "focus", "data-st", "pr")}${c("Put on a day", "calendar", "data-dy")}</div>`;
            $$("[data-s]", pg).forEach(
              (b) =>
                (b.onclick = () => {
                  s = +b.dataset.s;
                  draw();
                }),
            );
            $("[data-st]", pg).onclick = () => P.focus(r[0] || t);
            $(".sd3 .a-t", pg).onclick = () => r[0] && P.task(r[0], draw);
            $("[data-dy]", pg).onclick = (e) =>
              P.menu(
                e.currentTarget,
                D.days.slice(1).map((d, i) => [i ? d : "Today"]),
                (i, n) => {
                  const o = t.day;
                  t.day = i + 1;
                  draw();
                  P.undo(`${t.title}: ${n}`, () => {
                    t.day = o;
                    draw();
                  });
                },
              );
          };
        P.live(pg, 6400, { top: 0, part: 34 });
        P.drag(pl, ".d3", {
          free: 1,
          click: (el) => {
            s = +el.dataset.id;
            draw();
          },
          drop: (el, z, e, dx, dy) => {
            if (!e || !z) return;
            const t = T[+el.dataset.id],
              r = pl.getBoundingClientRect(),
              o = [t.urg, t.imp],
              b = el.getBoundingClientRect();
            t.urg = clamp((e.clientX - dx + b.width / 2 - r.left) / r.width / 0.84 - 0.095, 0, 1);
            t.imp = clamp((0.94 - (e.clientY - dy + b.height / 2 - r.top) / r.height) / 0.88, 0, 1);
            s = t.id;
            draw();
            P.undo(`${t.title} moved`, () => {
              [t.urg, t.imp] = o;
              draw();
            });
          },
        });
        pl.addEventListener(
          "keydown",
          (e) => {
            const el = e.target.closest(".d3"),
              d = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, 0.05], ArrowDown: [0, -0.05] }[e.key];
            if (!el || !d) return;
            e.preventDefault();
            e.stopPropagation();
            const t = T[+el.dataset.id];
            t.urg = clamp(t.urg + d[0], 0, 1);
            t.imp = clamp(t.imp + d[1], 0, 1);
            draw();
            $(`[data-id="${t.id}"]`, pl).focus();
          },
          true,
        );
        P.sw($(".mid .a-sw", bar), (i) => {
          pj = PJ[i];
          draw();
        });
        return typeof draw === "function" ? draw : 0;
      },
    },
    {
      name: "Fill the week",
      why: "Seven days as vessels. Grain rises as you drop work in, so a full day looks full before it hurts.",
      mid: `<span class="a-m wk4"></span>`,
      tip: "Drag from the shelf into a day, or between days. The line in each day is six hours.",
      css: `.w4{position:absolute;left:24px;right:24px;top:6px;bottom:218px;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:10px} .dd4{overflow:hidden;display:flex;flex-direction:column;padding:14px 10px 10px;min-width:0} .dd4>header{display:flex;justify-content:space-between;align-items:baseline;padding:0 6px 10px;font-size:18px;color:var(--hi)} .dd4>header small{color:var(--mu);font-size:14.5px} .dd4.td>header{color:var(--now)} .dd4.fu>header small{color:#e79a83} .dd4>i{position:absolute;left:0;right:0;bottom:0;top:52px} .cp4{position:absolute!important;left:10px;right:10px;border-top:1px dashed rgba(var(--warm),.34);z-index:0} .cs4{position:relative;flex:1;display:flex;flex-direction:column;justify-content:flex-end;gap:5px;z-index:2} .k4{border-radius:9px;background:#2b2c30ed;box-shadow:0 5px 10px #0007,inset 0 1px 0 rgba(var(--warm),.16);padding:8px 11px;color:var(--hi);font-size:15px;line-height:1.22;overflow:hidden;min-height:42px;display:flex;flex-direction:column;justify-content:center;flex-shrink:0} .k4 small{font-size:13.5px;color:var(--mu)} .sh4{position:absolute;left:24px;right:24px;bottom:22px;height:180px;padding:18px 20px} .sh4>header{display:flex;align-items:center;gap:10px;margin-bottom:12px} .sh4 .cs4{flex-direction:row;justify-content:flex-start;flex-wrap:wrap;gap:8px} .sh4 .k4{max-width:260px}`,
      html: () =>
        `<div class="w4">${D.days.map((d, i) => `<section class="dd4 a-sk ${i === 1 ? "td" : ""}" data-drop="${i}"><header>${i === 1 ? "Today" : d}<small></small></header>${g("vess", 0.05, { n: 1, b: 0.45, s: i })}<span class="cp4"></span><div class="cs4 a-sc"></div></section>`).join("")}</div><section class="sh4 a-sl" data-drop="x"><header><span class="a-t">No day yet</span><span class="a-g"></span>${c("Spread them out", "auto", "data-au")}</header><div class="cs4"></div></section>`,
      run(pg, bar) {
        const T = copy(),
          ev = [90, 0, 150, 120, 180, 60, 0],
          w = $(".w4", pg),
          sum = (d) => ev[d] + T.filter((t) => t.day === d && open(t)).reduce((a, t) => a + t.len, 0),
          card = (t, h) =>
            `<div class="k4 a-dr" tabindex="0" data-id="${t.id}" style="${h ? `min-height:${Math.max(42, t.len * 0.5)}px` : ""}">${esc(t.title)}<small>${dur(t.len)}</small></div>`;
        const draw = () => {
          $$(".dd4", w).forEach((z, d) => {
            const m = sum(d),
              f = $(":scope>i", z);
            f.dataset.v = clamp(m / 480, 0.02, 1);
            f.dataset.n = 0.2 + m / 110;
            $("header small", z).textContent = m ? dur(m) : "free";
            z.classList.toggle("fu", m > 360);
            $(".cp4", z).style.bottom = `calc((100% - 52px) * .75)`;
            $(".cs4", z).innerHTML = T.filter((t) => t.day === d && open(t))
              .map((t) => card(t, 1))
              .join("");
          });
          const r = T.filter((t) => t.day == null && open(t));
          $(".sh4 .cs4", pg).innerHTML = r.map((t) => card(t)).join("") || `<p class="a-m">Everything has a day.</p>`;
          const tot = D.days.reduce((a, _, d) => a + sum(d), 0),
            full = D.days.filter((_, d) => sum(d) > 360);
          $(".wk4", bar || document).textContent =
            `${dur(tot)} planned this week${full.length ? `. ${full.join(" and ")} ${full.length > 1 ? "are" : "is"} too full` : ""}`;
        };
        const go = (t, d) => {
          const o = t.day;
          if (o === d) return;
          t.day = d;
          draw();
          $(`[data-id="${t.id}"]`, pg)?.focus({ preventScroll: true });
          P.undo(`${t.title}: ${d == null ? "no day" : D.days[d]}`, () => {
            t.day = o;
            draw();
          });
        };
        draw();
        P.live(pg, 6800, { part: 30 });
        P.drag(pg, ".k4", {
          drop: (el, z) => go(T[+el.dataset.id], z.dataset.drop === "x" ? null : +z.dataset.drop),
          click: (el) => P.task(T[+el.dataset.id], draw),
        });
        $("[data-au]", pg).onclick = () => {
          const o = T.map((t) => t.day),
            r = T.filter((t) => t.day == null && open(t)).sort((a, b) => b.imp - a.imp);
          r.forEach((t) => {
            const d = [1, 2, 3, 4, 5, 6].filter((k) => t.deps.every((q) => !open(T[q]) || (T[q].day ?? 9) <= k)).sort((a, b) => sum(a) - sum(b))[0];
            if (d != null && sum(d) + t.len <= 360) t.day = d;
          });
          draw();
          P.undo("Spread over the emptiest days", () => {
            T.forEach((t, i) => (t.day = o[i]));
            draw();
          });
        };
        return typeof draw === "function" ? draw : 0;
      },
    },
  ]);
})();

;
/* ===== pages/tasking ===== */
/* Tasking, round two. Overview first, then priorities, week and board. Everything is one list, so a change in one view is there in the next. */
(function () {
  const { ic, $, $$, clamp, dur } = O,
    { esc, c, g } = P,
    E = X.E,
    T = D.tasks,
    open = (t) => t.col !== "Done" && t.col !== "Gone",
    day = (t) => (t.day == null ? "No day yet" : t.day === 1 ? "Today" : D.days[t.day]),
    EV = [90, 0, 150, 120, 180, 60, 0],
    sum = (d) => EV[d] + T.filter((t) => t.day === d && open(t)).reduce((a, t) => a + t.len, 0),
    sc = (t) => t.imp * 1.15 + t.urg - (t.deps.some((k) => open(T[k])) ? 1 : 0),
    PARTS = {
      0: ["Pick the hours to show", "Draw one day", "Draw the week", "Reading on hover", "Try it with real data"],
      3: ["List every action", "Decide what needs a yes", "Write the one line reasons", "Test with three cases"],
      6: ["Question", "Data", "Method", "Results", "Discussion", "References"],
    };
  T.forEach((t) => {
    t.parts = (PARTS[t.id] || [...Array(t.sub[1])].map((_, i) => `Part ${i + 1}`)).map((n, i) => ({ n, on: i < t.sub[0] }));
    t.rep = t.id === 12 ? "Every Tuesday" : "Once";
  });
  const syn = (t) => (t.sub = [t.parts.filter((p) => p.on).length, t.parts.length]);
  /* one task, the same sheet everywhere */
  P.task = (t, redraw = () => {}) => {
    const set = (o, say) => {
      const old = Object.fromEntries(Object.keys(o).map((k) => [k, t[k]]));
      Object.assign(t, o);
      redraw();
      dr();
      say &&
        P.undo(`${t.title}: ${say}`, () => {
          Object.assign(t, old);
          redraw();
        });
    };
    let B;
    const dr = () => {
      if (!B || !B.isConnected) return;
      const wait = t.deps.filter((k) => open(T[k]));
      B.innerHTML = `<p class="a-m">${t.project}</p><textarea class="a-t" rows="2" aria-label="Title" style="font-size:27px;line-height:1.2;margin-top:-8px;padding-right:30px">${esc(t.title)}</textarea><div class="a-f">${open(t) ? P.b("Focus", "focus", "data-fo", "pp") + c("Done", "check", "data-dn") : c("Open it again", "undo", "data-re")}${c("", "more", 'data-mo aria-label="More"')}</div><div class="lns">${P.line("When", day(t), "day", "calendar")}${P.line("Stage", t.col, "col", "cols")}${P.line("Project", t.project, "pj", "folder")}${P.line("Repeats", t.rep, "rep", "repeat")}</div><h3>Length, <span class="lz">${dur(t.len)}</span>${t.took ? `, ${dur(t.took)} so far` : ""}</h3><div class="ls"></div>${wait.length ? `<h3>Waits for</h3>${wait.map((k) => `<button class="a-r" data-w="${k}">${ic("lock")}<span>${esc(T[k].title)}</span></button>`).join("")}` : ""}<h3>${t.parts.length ? `Parts, ${t.sub[0]} of ${t.sub[1]}` : "Parts"}</h3><div>${t.parts.map((p, i) => `<button class="a-r" data-p="${i}" role="checkbox" aria-checked="${p.on}" style="min-height:46px">${ic(p.on ? "check" : "circle")}<span ${p.on ? 'style="opacity:.5"' : ""}>${esc(p.n)}</span></button>`).join("")}<input class="a-w np" placeholder="Add a part" aria-label="Add a part" style="margin-top:6px;min-height:46px" /></div>${t.parts.length ? "" : c("Split it for me", "ai", "data-ai")}`;
      Z.wire(B);
      P.sli($(".ls", B), {
        v: clamp((t.len - 5) / 235, 0, 1),
        label: "Length",
        say: (v) => dur(5 + Math.round((v * 235) / 5) * 5),
        on: (v) => {
          const n = 5 + Math.round((v * 235) / 5) * 5;
          if (n !== t.len) {
            t.len = n;
            $(".lz", B).textContent = dur(n);
            redraw();
          }
        },
      });
      P.lines(B, {
        day: [
          [...D.days.map((d, i) => (i === 1 ? "Today" : d)), "No day yet"],
          (i) => set({ day: i > 6 ? null : i }, i > 6 ? "no day yet" : D.days[i]),
        ],
        col: [D.cols, (_, x) => set({ col: x }, x)],
        pj: [["core", "Agent", "College", "Velvet", "IBPA", "Home"], (_, x) => set({ project: x }, x)],
        rep: [["Once", "Every day", "Every Tuesday", "Every month"], (_, x) => set({ rep: x }, x)],
      });
      const ti = $("textarea", B);
      ti.onchange = () => {
        t.title = ti.value.trim() || t.title;
        redraw();
      };
      $$("[data-p]", B).forEach(
        (b) =>
          (b.onclick = () => {
            t.parts[+b.dataset.p].on ^= 1;
            syn(t);
            redraw();
            dr();
            $(`[data-p="${b.dataset.p}"]`, B)?.focus({ preventScroll: true });
          }),
      );
      $$("[data-w]", B).forEach((b) => (b.onclick = () => P.task(T[+b.dataset.w], redraw)));
      const np = $(".np", B);
      np.onkeydown = (e) => {
        if (e.key === "Enter" && np.value.trim()) {
          t.parts.push({ n: np.value.trim(), on: 0 });
          syn(t);
          redraw();
          dr();
          $(".np", B).focus();
        }
      };
      const on = (k, f) => {
        const b = $(`[data-${k}]`, B);
        if (b) b.onclick = f;
      };
      on("fo", () => {
        P.unsheet();
        P.focus(t);
      });
      on("dn", () => {
        P.unsheet();
        P.finish(t, redraw);
      });
      on("re", () => set({ col: "Planned" }, "open again"));
      on("ai", () => {
        t.parts = ["Look at what is there", "Make the first version", "Check it once"].map((n) => ({ n, on: 0 }));
        syn(t);
        redraw();
        dr();
        P.undo("Split in three (written example)", () => {
          t.parts = [];
          syn(t);
          redraw();
        });
      });
      on("mo", (e) =>
        P.menu(
          e.currentTarget,
          [
            ["Make a copy", "copy"],
            ["Turn into a note", "notes"],
            ["Delete", "trash"],
          ],
          (i, x) => {
            if (i === 2) {
              P.unsheet();
              const o = t.col;
              t.col = "Gone";
              redraw();
              P.undo(`${t.title} deleted`, () => {
                t.col = o;
                redraw();
              });
            } else O.toast(`${x}: demo only`);
          },
        ),
      );
    };
    P.sheet("", {
      on: (b) => {
        B = b;
        dr();
      },
    });
  };
  P.finish = (t, redraw) => {
    const o = t.col;
    t.col = "Done";
    t.took ||= t.len;
    redraw();
    P.undo(`Finished: ${t.title}`, () => {
      t.col = o;
      redraw();
    });
  };
  /* the running timer sits in the bar and stays while you change views */
  P.focus = (t) => {
    $(".foc")?.remove();
    if (!t) return;
    const b = E(
      "div",
      "foc",
      $(".app"),
      `<i class="fg"></i><span>${esc(t.title)}</span><b>0:00</b>${c("", "pause", 'data-pz aria-label="Pause"')}${c("", "x", 'data-st aria-label="Stop"')}`,
    );
    b.style.cssText =
      "position:absolute;z-index:30;left:50%;translate:-50%;bottom:20px;height:62px;min-width:420px;display:flex;align-items:center;gap:14px;padding:0 9px 0 24px;border-radius:15px;background:#1b1c1ff5;box-shadow:0 20px 40px #000c,inset 0 1px 0 rgba(var(--warm),.2);overflow:hidden;animation:a-in .5s cubic-bezier(.2,1,.3,1)";
    $("span", b).style.cssText = "flex:1;color:#fff";
    $("b", b).style.cssText = "font-weight:300;font-size:25px;color:#fff;font-variant-numeric:tabular-nums";
    let s = 0,
      on = 1;
    const tick = setInterval(() => {
      if (!b.isConnected) return clearInterval(tick);
      if (on) s++;
      $("b", b).textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    }, 1000);
    Z.g(b, 900, () => [0, 0, 0], {
      k: 8,
      part: 0,
      mod: (i, o, q, w, h) => {
        const a = K.R(i, 1),
          u = 0.06 + ((s / 60) % 1) * 0.94;
        o.x = a * w * u;
        o.y = h - 2 - K.R(i, 2) ** 3 * 13;
        o.b = 0.9;
        o.e = on;
      },
    });
    $("[data-pz]", b).onclick = (e) => {
      on = on ? 0 : 1;
      e.currentTarget.innerHTML = ic(on ? "pause" : "play");
    };
    $("[data-st]", b).onclick = () => {
      b.remove();
      t.took += Math.ceil(s / 60);
      P.undo(`${t.title}: ${Math.ceil(s / 60)}m added`, null);
    };
  };
  P.addTask = (at, o, redraw) => {
    const i = E("input", "a-w", null);
    i.placeholder = "What needs doing?";
    i.setAttribute("aria-label", "New task");
    at.replaceWith(i);
    i.focus();
    let k = 0;
    const end = (ok) => {
      if (k++) return;
      const v = i.value.trim();
      if (ok && v) {
        const m = v.match(/\b(\d+)\s?(m|h)\b/),
          t = {
            id: T.length,
            title: v
              .replace(m ? m[0] : "", "")
              .replace(/ for\s*$/, "")
              .trim(),
            project: "core",
            col: "Planned",
            day: null,
            len: m ? +m[1] * (m[2] === "h" ? 60 : 1) : 30,
            imp: 0.5,
            urg: 0.5,
            deps: [],
            sub: [0, 0],
            took: 0,
            parts: [],
            rep: "Once",
            ...o,
          };
        T.push(t);
        redraw(t);
        P.undo(`${t.title}, ${dur(t.len)}`, () => {
          t.col = "Gone";
          redraw();
        });
      } else redraw();
    };
    i.onkeydown = (e) => {
      if (e.key === "Enter") end(1);
      if (e.key === "Escape") {
        e.stopPropagation();
        end(0);
      }
    };
    i.onblur = () => end(1);
  };

  const overview = {
    n: "Overview",
    css: `.o{position:absolute;inset:0 24px 22px;display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);grid-template-rows:1fr 1fr 118px;gap:12px} .td{grid-row:1/4;padding:26px 18px 16px;display:flex;flex-direction:column} .td h1{padding:0 14px} .td>p{padding:4px 14px 14px} .tr{position:relative;display:grid;grid-template-columns:26px minmax(0,1fr) 120px 64px;gap:14px;align-items:center;min-height:62px;width:100%;padding:0 14px;border-radius:11px;text-align:left;color:var(--hi);font-size:18px;overflow:hidden;touch-action:none;transition:background .2s} .tr:hover{background:rgba(var(--warm),.06)} .tr svg{color:var(--mu)} .tr small{color:var(--mu);font-size:14.5px;display:block;margin-top:1px} .tr em{font-style:normal;color:var(--mu);text-align:right;font-size:15.5px} .tr i[data-g]{height:12px} .td .a-w{margin-top:10px} .tr.fi{opacity:.45} .bx{position:relative;text-align:left;padding:20px 22px;overflow:hidden;transition:background .25s} .bx>header{display:flex;justify-content:space-between;align-items:center;font-size:18px;font-weight:300;color:#fff;position:relative;z-index:2} .bx>header button{color:var(--mu);width:44px;height:44px;margin:-10px -10px -10px 0;border-radius:10px;display:grid;place-items:center} .bx>header button:hover{color:#fff;background:rgba(var(--warm),.1)} .wk{position:absolute;inset:58px 18px 14px;display:grid;grid-template-columns:repeat(7,1fr);gap:7px} .wk button{position:relative;border-radius:9px;background:#101113;box-shadow:inset 1px 2px 7px #000a;overflow:hidden;color:var(--mu);font-size:14.5px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:9px 0;transition:background .2s} .wk button:hover{background:#1b1c1f;color:#fff} .wk .nw{color:var(--now)} .wk i{position:absolute;inset:34px 0 0} .wk b{font-weight:400;color:#fff;z-index:2;text-shadow:0 0 5px #101113,0 0 5px #101113} .pl{position:absolute;inset:56px 22px 20px} .pl button{position:absolute;width:44px;height:44px;translate:-50% -50%;border-radius:50%;z-index:3} .pl button::before{content:"";position:absolute;left:50%;top:50%;width:10px;height:10px;margin:-5px;border-radius:50%;background:#d8d3c9;transition:.25s} .pl button:hover::before{scale:1.6;background:#fff} .pl button span{position:absolute;left:32px;top:50%;translate:0 -50%;white-space:nowrap;color:#fff;font-size:15px;background:#232427;border-radius:7px;padding:5px 9px;opacity:0;pointer-events:none;transition:.15s;z-index:4} .pl button.l span{left:auto;right:32px} .pl button:is(:hover,:focus-visible) span,.pl button.tp span{opacity:1} .pl .cr{position:absolute;background:rgba(var(--warm),.13)} .stg{display:grid;grid-template-columns:repeat(5,1fr);gap:0;padding:0;overflow:hidden} .stg button{position:relative;text-align:left;padding:16px 20px;color:var(--mu);font-size:15.5px;border-right:1px solid rgba(var(--warm),.07);transition:background .2s} .stg button:hover{background:rgba(var(--warm),.05);color:#fff} .stg b{display:block;font-weight:200;font-size:34px;color:#fff;line-height:1.15} .stg i{position:absolute;left:14px;right:14px;bottom:6px;height:14px}`,
    html: `<div class="o"><section class="td a-sl"><h1 class="a-h"></h1><p></p><div class="a-g a-sc tl"></div><input class="a-w" placeholder="Add to today: call the bank 10m" aria-label="Add a task for today" /></section><section class="bx a-sl"><header>This week<button data-go="Week" aria-label="Open the week">${ic("arrow")}</button></header><div class="wk"></div></section><section class="bx a-sl"><header>What matters most<button data-go="Priorities" aria-label="Open priorities">${ic("arrow")}</button></header><div class="pl"></div></section><section class="stg a-sl"></section></div>`,
    run(b, _, api) {
      const draw = () => {
        const l = T.filter((t) => t.day === 1 && t.col !== "Gone").sort((a, q) => (open(q) ? 1 : 0) - (open(a) ? 1 : 0) || sc(q) - sc(a)),
          left = l.filter(open),
          best = [...T].filter((t) => open(t) && t.col !== "Gone").sort((a, q) => sc(q) - sc(a));
        $(".td h1", b).textContent = left.length ? `${left.length} left today` : "Today is done";
        $(".td>p", b).textContent = left.length
          ? `${dur(left.reduce((a, t) => a + t.len, 0))} of work, and 3h 35m free until the evening. Hold a row to finish it.`
          : "Take something from the week, or stop here.";
        P.flip($(".tl", b), ".tr", () => {
          $(".tl", b).innerHTML = l
            .map(
              (t) =>
                `<div role="button" tabindex="0" class="tr ${open(t) ? "" : "fi"}" data-id="${t.id}" aria-label="${esc(t.title)}, ${dur(t.len)}">${ic(open(t) ? "circle" : "check")}<span>${esc(t.title)}<small>${t.project}${t.sub[1] ? `, ${t.sub[0]} of ${t.sub[1]} parts` : ""}</small></span>${g("fill", open(t) ? clamp(t.took / t.len, 0.02, 1) : 1, { n: 0.4 + t.len / 90, b: 0.85, st: `width:${clamp(t.len * 1.2, 24, 120)}px` })}<em>${dur(t.len)}</em></div>`,
            )
            .join("");
        });
        $$(".tr", b).forEach((e) => {
          const t = T[+e.dataset.id];
          if (open(t)) P.holdrow(e, () => P.finish(t, draw));
          e.onclick = () => {
            if (e.held) return;
            P.task(t, draw);
          };
          e.onkeydown = (k) => {
            if (k.key === "Enter") P.task(t, draw);
            if (k.key === " ") {
              k.preventDefault();
              open(t) && P.finish(t, draw);
            }
          };
        });
        $(".wk", b).innerHTML = D.days
          .map(
            (d, i) =>
              `<button data-d="${i}" class="${i === 1 ? "nw" : ""}" aria-label="${d}, ${dur(sum(i))}">${d}${g("vess", clamp(sum(i) / 480, 0.02, 1), { n: 0.4 + sum(i) / 110, b: sum(i) > 360 ? 0.95 : 0.5, s: i })}<b>${sum(i) ? dur(sum(i)).replace(/ .*/, "") : "free"}</b></button>`,
          )
          .join("");
        $$("[data-d]", b).forEach((n) => (n.onclick = () => api.go("Week")));
        $(".pl", b).innerHTML =
          `<i class="cr" style="left:0;right:0;top:50%;height:1px"></i><i class="cr" style="top:0;bottom:0;left:50%;width:1px"></i>` +
          best
            .slice(0, 9)
            .map(
              (t, i) =>
                `<button data-t="${t.id}" class="${t.urg > 0.55 ? "l" : ""} ${i ? "" : "tp"}" style="left:${6 + t.urg * 88}%;top:${94 - t.imp * 88}%" aria-label="${esc(t.title)}">${g("blob", 1, { n: 0.3 + t.len / 90, b: 0.55, st: "position:absolute;inset:-14px" })}<span>${esc(t.title)}</span></button>`,
            )
            .join("");
        $$("[data-t]", b).forEach((n) => (n.onclick = () => P.task(T[+n.dataset.t], draw)));
        $(".stg", b).innerHTML = D.cols
          .map((k) => {
            const q = T.filter((t) => t.col === k);
            return `<button data-go="Board"><b>${q.length}</b>${k}${g("dust", clamp(q.length / 6, 0.1, 1), { n: 0.3 + q.length / 5, b: 0.6 })}</button>`;
          })
          .join("");
        $$("[data-go]", b).forEach((n) => (n.onclick = () => api.go(n.dataset.go)));
        O.reduced && O.kick();
      };
      const i = $(".td .a-w", b);
      i.onkeydown = (e) => {
        if (e.key !== "Enter" || !i.value.trim()) return;
        const f = E("i", "", null),
          v = i.value,
          h = E("div", "", $(".td", b));
        h.append(f);
        P.addTask(f, { day: 1 }, draw);
        const n = $("input", h);
        n.value = v;
        n.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
        h.remove();
        i.value = "";
      };
      P.live(b, 6200, { part: 22 });
      draw();
      return draw;
    },
  };

  /* one set of cards that walks between arrangements */

  P.set("tasking", [
    {
      name: "Overview and three rooms",
      why: "A new overview shows today, the week, what matters and every stage at once. Each part opens its own full view: priorities, week or board.",
      tip: "Hold a row to finish it, click it for details. The arrows and the numbers 1 to 4 open the views.",
      run(pg, bar) {
        P.tabs(pg, bar, [
          overview,
          { n: "Priorities", v: "Two questions" },
          { n: "Week", v: "Fill the week", with: { mid: "", left: `<span class="a-m wk4"></span>` } },
          { n: "Board", v: "Board" },
        ]);
      },
    },
  ]);
})();

;
/* ===== views/quicknote ===== */
/* Quicknote: everything caught anywhere lands here and leaves as something useful. */
(function () {
  const { ic, $, $$, clamp } = O,
    { esc, c, g } = P;

  /* the two other tabs are the same simple list in every version */

  P.keep("quicknote", []);
})();

;
/* ===== pages/quicknote ===== */
/* Quicknote, round two. Four trays stay, and one button turns the page into a place to write. */
(function () {
  const { ic, $, $$, clamp } = O,
    { esc, c, g } = P,
    K = Object.keys(D.kinds),
    kn = (k) => D.kinds[k][0],
    ki = (k) => D.kinds[k][1];
  const S = D.caps.map((q) => ({ ...q, at: "" }));
  S[1].at = "expense";
  let id = 100;
  const OLD = [
      ["Lunch", "expense", "€18.90, Eating out", "Mon"],
      ["Ring needs a night mode", "note", "Fleeting, Design", "Mon"],
      ["Book the IBPA room", "task", "Wednesday, 15m", "Sun"],
      ["Podcast on city noise", "note", "Fleeting, Life", "Sat"],
      ["Phone bill", "reminder", "Every month, 27th", "Fri"],
    ].map(([text, at, become, when]) => ({ id: id++, text, at, guess: at, become, when, src: "Web", icon: "file", old: 1 })),
    ARC = [
      ["Old project ideas", "14 Dec"],
      ["Screenshot of a lamp", "9 Dec"],
      ["Train times to the coast", "2 Dec"],
    ].map(([text, when]) => ({ id: id++, text, when, at: "gone", guess: "note", become: "Fleeting note", src: "Telegram", icon: "archive" }));
  const all = (D.box = [...S, ...OLD, ...ARC]);
  const box = () => all.filter((q) => q.at === ""),
    inn = (k) => all.filter((q) => q.at === k),
    a = (k) => (k === "expense" ? "an " : "a ") + kn(k).toLowerCase();
  /* plain words become a type and its details. The person can overrule all of it */
  const read = (t) => {
    const l = t.toLowerCase(),
      m = t.match(/€?\s?(\d+(?:[.,]\d{1,2}))\b|€\s?(\d+)/),
      day = l.match(/\b(today|tonight|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/),
      at = l.match(/\bat (\d{1,2})(?::(\d{2}))?\b/),
      ln = l.match(/\b(\d+)\s?(m|min|h|hours?)\b/),
      rep = l.match(/\bevery (day|week|month|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/),
      url = /https?:|www\.|\.org|\.com/.test(l);
    const k = !t.trim()
      ? null
      : m && !at
        ? "expense"
        : /remind|don.t forget/.test(l) || rep
          ? "reminder"
          : url || t.length > 90 || /^(idea|note|maybe|i think)/.test(l)
            ? "note"
            : day || at || ln || /^(call|buy|send|book|write|finish|ask|fix|pay|clean|read|plan|draw)\b/.test(l)
              ? "task"
              : "note";
    const cap = (s) => s[0].toUpperCase() + s.slice(1),
      when = rep ? "Every " + cap(rep[1]) : day ? cap(day[1] === "tonight" ? "today" : day[1]) : "Today",
      time = at ? `${at[1].padStart(2, "0")}:${at[2] || "00"}` : null;
    const [eu, ce = ""] = m ? (m[1] || m[2]).replace(",", ".").split(".") : [0];
    const cents = m ? +eu * 100 + +ce.padEnd(2, "0") : 0;
    return {
      k,
      when,
      time,
      len: ln ? ln[1] + (ln[2][0] === "h" ? "h" : "m") : "20m",
      cents,
      cat: /lunch|dinner|coffee|ramen|pizza/.test(l)
        ? "Eating out"
        : /train|taxi|bus|fuel/.test(l)
          ? "Transport"
          : /rent|power|phone/.test(l)
            ? "Home"
            : "Groceries",
      bits: [m && !at && m[0].trim(), day && day[0], at && at[0], ln && ln[0], rep && rep[0]].filter(Boolean),
    };
  };
  const eur = (v) => "€" + (v / 100).toFixed(2),
    FL = {
      task: (r) => [
        ["When", `${r.when}${r.time ? " " + r.time : ""}`, ["Today", "Tomorrow", "Thursday", "Friday", "No day yet"]],
        ["Length", r.len, ["10m", "20m", "45m", "1h", "2h"]],
        ["Project", "None", ["core", "Agent", "Velvet", "College", "IBPA", "None"]],
      ],
      note: (r) => [
        ["Kind", "Fleeting", ["Fleeting", "Literature", "Permanent"]],
        ["Subject", "Design", D.subjects],
        ["Folder", "Inbox", ["Inbox", "Design", "Mind and focus", "College"]],
      ],
      reminder: (r) => [
        ["When", `${r.when.replace("Every ", "Next ")} ${r.time || "10:00"}`, ["In 1 hour", "Today 19:00", "Tomorrow 09:00", "Sunday 10:00"]],
        ["Again", r.when.startsWith("Every") ? r.when : "Once", ["Once", "Every day", "Every week", "Every month"]],
        ["How loud", "Browser", ["Silent", "Browser", "Telegram too", "Until answered"]],
      ],
      expense: (r) => [
        ["Amount", r.cents ? eur(r.cents) : "Write it", ["€5.00", "€10.00", "€20.00", "€50.00"]],
        ["Category", r.cat, D.cats.map((k) => k[0])],
        ["From", "Card", ["Card", "Cash", "Bank"]],
      ],
    };
  const become = (k, F) => (k === "expense" ? `${F[0][1]}, ${F[1][1]}` : k === "note" ? `${F[0][1]}, ${F[1][1]}` : `${F[0][1]}, ${F[1][1]}`);
  const move = (q, to, draw, say) => {
    const o = q.at;
    if (o === to) return;
    const was = q.become;
    /* another tray means other details: read them again from the words */
    if (to in FL && to !== (o || q.guess)) q.become = become(to, FL[to](read(q.text)));
    q.at = to;
    draw(q);
    P.undo(say || (to === "" ? "Back to sort" : to === "gone" ? "Archived" : `${kn(to)}: ${q.become}`), () => {
      q.at = o;
      q.become = was;
      draw(q);
    });
  };
  const CARD = `.c3{border-radius:11px;padding:13px 14px;background:#2c2d31;box-shadow:0 8px 14px #0006,inset 0 1px 0 rgba(var(--warm),.14);font-size:16px;color:var(--hi);line-height:1.3;position:relative;z-index:1;transition:background .2s,translate .2s} .c3:hover{background:#36373c;translate:0 -1px} .c3 small{display:block;margin-top:5px;color:var(--mu);font-size:14px} .as3{display:grid;grid-template-rows:0fr;transition:grid-template-rows .34s cubic-bezier(.4,0,.1,1) .09s} .as3>div{overflow:hidden;display:flex;gap:6px;min-height:0} .c3:hover .as3,.c3:focus-within .as3,.c3:focus .as3{grid-template-rows:1fr} .as3 button{margin-top:9px} `;
  const acts = (q) =>
      `<div class="as3"><div>${c(kn(q.guess), ki(q.guess), `data-yes="${q.id}"`, "pr")}${c("", "pen", `data-open="${q.id}" aria-label="Open"`)}${c("", "archive", `data-arc="${q.id}" aria-label="Archive"`)}</div></div>`,
    find = (e, k) => {
      const b = e.target.closest(`[data-${k}]`);
      return b && [b, all.find((q) => q.id === +b.dataset[k])];
    };
  /* sorted and archive share one searchable list */
  const list = (sorted) => ({
    css: `.ls{position:absolute;left:50%;translate:-50%;width:min(980px,90vw);top:0;bottom:22px;display:flex;flex-direction:column;gap:12px} .ls .a-r{min-height:62px} .ls .a-r .a-c{opacity:0;transition:.2s} .ls .a-r:is(:hover,:focus-within) .a-c{opacity:1} .gp{display:flex;align-items:center;gap:14px;padding:18px 14px 6px;color:var(--mu)} .gp i{height:10px;flex:1}`,
    html: `<div class="ls"><input class="a-w" placeholder="${sorted ? "Search what you sorted" : "Search the archive"}" aria-label="Search" /><div class="a-g a-sc"></div></div>`,
    run(b) {
      const i = $("input", b),
        z = $(".a-sc", b);
      const draw = () => {
        const t = i.value.toLowerCase(),
          hit = (l) => l.filter((q) => (q.text + q.become).toLowerCase().includes(t)),
          row = (q) =>
            `<div class="a-r" data-id="${q.id}">${ic(sorted ? ki(q.at) : "archive")}<span>${esc(q.text)}</span><small>${esc(sorted ? q.become : q.when)}</small>${c("Back to sort", "undo", `data-b="${q.id}"`)}</div>`;
        z.innerHTML = sorted
          ? K.map((k) => [k, hit(inn(k))])
              .filter((x) => x[1].length)
              .map(([k, l]) => `<div class="gp">${kn(k)}s, ${l.length}${g("fill", l.length / 6, { n: 0.8 })}</div>${l.map(row).join("")}`)
              .join("")
          : hit(inn("gone")).map(row).join("");
        if (!z.innerHTML) z.innerHTML = `<p class="a-t" style="padding:40px 14px">${t ? "Nothing with those words" : "Empty"}</p>`;
      };
      i.oninput = draw;
      z.onclick = (e) => {
        const x = find(e, "b");
        x && move(x[1], "", () => P.flip(z, ".a-r", draw));
      };
      P.live(z, 1000);
      draw();
      return draw;
    },
  });

  P.set("quicknote", [
    {
      name: "Trays that step aside",
      why: "Four trays for sorting. Press Quick add and they slide to the edge, become the types to choose from, and the middle turns into a writing desk.",
      tip: "Press Quick add or the letter A. Write, then click another tray to change the type. Enter saves and keeps the desk open. Escape brings the trays back.",
      run(pg, bar) {
        P.tabs(pg, bar, [
          {
            n: "To sort",
            css: `${CARD} .w{position:absolute;inset:2px 24px 22px;display:flex;gap:12px} .w>section{min-width:0;transition:flex-grow .6s cubic-bezier(.2,1,.3,1),opacity .3s;flex:1 1 0;position:relative;overflow:hidden;border-radius:14px} .un{flex-grow:1.55!important;display:flex;flex-direction:column;padding:16px 10px 10px} .hd{display:flex;align-items:center;gap:10px;padding:0 6px 12px;font-size:18px;color:var(--hi);white-space:nowrap} .hd b{margin-left:auto;font-weight:300;font-size:25px} .cs{position:relative;flex:1;display:grid;gap:9px;align-content:start;z-index:1;padding:2px} .ty{padding:16px 10px;display:flex;flex-direction:column} .ty .fl{position:absolute;inset:auto 0 0;height:52%} .ty .c3{background:#1d1e21e8} .ty .c3.od{background:#17181a;box-shadow:inset 0 0 0 1px rgba(var(--warm),.07);color:var(--mu)} .ty .c3.od:hover{color:#fff} .ty.ov{box-shadow:inset 3px 5px 14px #000b,inset -1px -1px 0 rgba(var(--warm),.08)!important} .ty.ov .hd{color:#fff} .ft{display:flex;gap:7px;padding-top:12px;z-index:2} .ft .gb{flex:1}
          .dk{flex-grow:.0001!important;opacity:0;pointer-events:none} .in{position:absolute;inset:0;min-width:560px;padding:34px 40px 26px;display:flex;flex-direction:column;gap:16px} .in textarea{flex:1;font-weight:250;font-size:38px;line-height:1.25;letter-spacing:-.025em;color:#fff} .bt{display:flex;flex-wrap:wrap;gap:7px;min-height:32px;color:var(--mu);align-items:center} .bt em{font-style:normal;padding:5px 11px;border-radius:8px;background:rgba(var(--warm),.1);color:#fff;animation:a-in .4s} .fs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px} .fs button{text-align:left;padding:13px 16px;border-radius:12px;background:#131416;box-shadow:inset 2px 3px 9px #0009;transition:.2s} .fs button:hover{background:#1e1f22} .fs small{display:block;color:var(--mu);font-size:14px} .fs b{font-weight:300;font-size:21px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}
          .w.wr .dk{flex-grow:5!important;opacity:1;pointer-events:auto} .w.wr .un{flex-grow:.0001!important;opacity:0;pointer-events:none;padding-inline:0;margin-right:-12px} .w.wr .ty{cursor:pointer;flex-grow:.72} .w.wr .cs{display:none} .w.wr .ty .hd{flex-direction:column;align-items:flex-start;gap:12px} .w.wr .hd b{margin:0;font-size:38px;font-weight:200} .w.wr .ty.on{background:linear-gradient(165deg,#37383d,#232427);box-shadow:0 16px 28px #0008,inset 0 1px 0 rgba(var(--warm),.14)} .w.wr .ty.on .hd{color:#fff} @media(max-width:1240px){.un{flex-grow:1.75!important} .ft .gb,.ft .a-c{padding-inline:11px;font-size:15px;gap:7px} .ft .a-c svg{display:none}}`,
            html: `<div class="w"><section class="un" data-drop=""><header class="hd">To sort<b></b></header><div class="cs a-sc"></div><div class="ft">${P.b("Quick add", "plus", "data-add", "pp")}${c("Sort all as suggested", "auto", "data-all")}</div></section><section class="dk a-sl"><form class="in"><textarea aria-label="Write anything" placeholder="Write anything"></textarea><div class="bt"></div><div class="fs"></div><div class="a-f">${c("", "link", 'type="button" data-at="Link" aria-label="Add a link"')}${c("", "image", 'type="button" data-at="Picture" aria-label="Add a picture"')}${c("", "clip", 'type="button" data-at="File" aria-label="Add a file"')}${c("", "mic", 'type="button" data-at="Voice note" aria-label="Record a voice note"')}<span class="a-g"></span>${c("Close", "x", 'type="button" data-close')}${P.b("Save", "check", 'type="submit"', "pp")}</div></form></section>${K.map((k) => `<section class="ty a-sk" data-drop="${k}">${g("vess", 0.1, { cls: "fl", b: 0.45, n: 1.4 })}<header class="hd">${ic(ki(k))}${kn(k)}s<b></b></header><div class="cs a-sc"></div></section>`).join("")}</div>`,
            run(b) {
              const w = $(".w", b),
                ta = $("textarea", b);
              let on = 0,
                F = null,
                kind = null,
                own = 0,
                ed = null,
                extra = [];
              const tr = (k) => $(`.ty[data-drop="${k}"]`, w);
              const draw = (hit) => {
                P.flip(w, ".c3", () => {
                  $(".un .cs", b).innerHTML =
                    box()
                      .map(
                        (q) => `<div class="c3 a-dr" tabindex="0" data-id="${q.id}">${esc(q.text)}<small>${q.src}, ${q.when}</small>${acts(q)}</div>`,
                      )
                      .join("") || `<div style="padding:26px 6px"><p class="a-t">All sorted</p><p>New things from Telegram land here.</p></div>`;
                  P.num($(".un .hd b", b), box().length);
                  K.forEach((k) => {
                    const l = inn(k).filter((q) => !q.old),
                      z = tr(k);
                    $(".cs", z).innerHTML = [...l]
                      .reverse()
                      .concat(inn(k).filter((q) => q.old))
                      .map(
                        (q) =>
                          `<div class="c3 a-dr ${q.old ? "od" : ""}" tabindex="0" data-id="${q.id}">${esc(q.text)}<small>${esc(q.become)}</small></div>`,
                      )
                      .join("");
                    P.num($(".hd b", z), l.length);
                    $(".fl", z).dataset.v = clamp(0.1 + l.length * 0.17, 0, 0.95);
                  });
                });
                $("[data-all]", b).disabled = !box().length;
              };
              const see = () => {
                const r = read(ta.value);
                if (!own) kind = r.k || kind || "task";
                const old = F;
                F = FL[kind](r);
                if (old && old.kind === kind) old.forEach((f, i) => f.own && (F[i] = f));
                F.kind = kind;
                K.forEach((k) => tr(k).classList.toggle("on", on && k === kind));
                $(".bt", b).innerHTML =
                  [...r.bits, ...extra].map((x) => `<em>${esc(x)}</em>`).join("") ||
                  `<span>${ta.value ? `Looks like ${a(kind)}. Click a tray if it is something else.` : "Try: paid 23.40 for lunch, or call the dentist tomorrow at 11"}</span>`;
                $(".fs", b).innerHTML = F.map(
                  (f, i) => `<button type="button" data-i="${i}"><small>${f[0]}</small><b>${esc(f[1])}</b></button>`,
                ).join("");
                $$(".fs button", b).forEach(
                  (n) =>
                    (n.onclick = () =>
                      P.menu(
                        n,
                        F[+n.dataset.i][2].map((x) => [x]),
                        (_, x) => {
                          F[+n.dataset.i][1] = x;
                          F[+n.dataset.i].own = 1;
                          $("b", n).textContent = x;
                          ta.focus();
                        },
                      )),
                );
                O.reduced && O.kick();
              };
              const open = (q) => {
                  on = 1;
                  ed = q || null;
                  ta.value = q ? q.text : "";
                  own = q ? 1 : 0;
                  kind = q ? q.at || q.guess : "task";
                  F = null;
                  extra = [];
                  w.classList.add("wr");
                  see();
                  setTimeout(() => ta.focus({ preventScroll: true }), 80);
                },
                shut = () => {
                  on = 0;
                  w.classList.remove("wr");
                  K.forEach((k) => tr(k).classList.remove("on"));
                  draw();
                  $("[data-add]", b).focus({ preventScroll: true });
                };
              const save = () => {
                const t = ta.value.trim() || extra[0];
                if (!t) return ta.focus();
                const q = ed || { id: id++, src: "Here", when: "now", icon: "file" },
                  o = { ...q },
                  was = ed;
                Object.assign(q, { text: t, at: kind, guess: kind, become: become(kind, F), old: 0 });
                if (!was) all.push(q);
                ta.value = "";
                own = 0;
                ed = null;
                extra = [];
                const k = kind;
                P.fly(ta, tr(k), () => {
                  draw(q);
                  see();
                });
                see();
                P.undo(`${kn(k)}: ${q.become}`, () => {
                  was ? Object.assign(q, o) : all.splice(all.indexOf(q), 1);
                  draw();
                });
                ta.focus();
              };
              ta.oninput = see;
              ta.onkeydown = (e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  save();
                }
                if (e.key === "Escape") {
                  e.stopPropagation();
                  shut();
                }
              };
              $("form", b).onsubmit = (e) => {
                e.preventDefault();
                save();
              };
              $$("[data-at]", b).forEach(
                (n) =>
                  (n.onclick = () => {
                    extra.push(n.dataset.at + " added (example)");
                    see();
                    ta.focus();
                  }),
              );
              $("[data-close]", b).onclick = shut;
              $("[data-add]", b).onclick = () => open();
              $("[data-all]", b).onclick = () => {
                const l = box();
                l.forEach((q, i) => {
                  const el = $(`.un [data-id="${q.id}"]`, b);
                  if (i < 3 && el) P.fly(el, tr(q.guess));
                  q.at = q.guess;
                });
                draw();
                P.undo(`${l.length} sorted as suggested`, () => {
                  l.forEach((q) => (q.at = ""));
                  draw();
                });
              };
              w.addEventListener("click", (e) => {
                let x;
                if (on) {
                  const z = e.target.closest(".ty");
                  if (z) {
                    kind = z.dataset.drop;
                    own = 1;
                    see();
                    ta.focus();
                  }
                  return;
                }
                if ((x = find(e, "yes"))) {
                  P.fly(x[0].closest(".c3"), tr(x[1].guess));
                  move(x[1], x[1].guess, draw);
                } else if ((x = find(e, "open"))) open(x[1]);
                else if ((x = find(e, "arc"))) move(x[1], "gone", draw);
              });
              P.drag(w, ".c3", {
                drop: (el, z) =>
                  !on &&
                  move(
                    all.find((q) => q.id === +el.dataset.id),
                    z.dataset.drop,
                    draw,
                  ),
                click: (el) => open(all.find((q) => q.id === +el.dataset.id)),
              });
              addEventListener("keydown", (e) => {
                if (e.key.toLowerCase() === "a" && !on && b.offsetParent && !/INPUT|TEXTAREA/.test(e.target.tagName) && !e.ctrlKey) {
                  e.preventDefault();
                  open();
                }
                if (e.key === "Escape" && on) shut();
              });
              P.live(b, 5200, { part: 30 });
              draw();
              return draw;
            },
          },
          { n: "Sorted", ...list(1) },
          { n: "Archive", ...list(0) },
        ]);
      },
    },
  ]);
})();

;
/* ===== views/rings ===== */
/* Rings: reminders, when they speak, and how hard they insist. */
(function () {
  const { ic, $, $$, clamp, dur, clock, mix, now } = O,
    { esc, c, g } = P,
    STEP = ["Silent, only a light", "Browser", "Browser, then Telegram", "Until you answer"];
  const at = (r) => {
      const m = now + r.in,
        d = Math.floor(m / 1440);
      return `${d === 0 ? "Today" : d === 1 ? "Tomorrow" : d < 7 ? D.days[(1 + d) % 7] : new Date(Date.UTC(2026, 11, 22 + d)).toLocaleString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" })} ${clock(m % 1440)}`;
    },
    inn = (r) => (r.in < 60 ? `${r.in}m` : r.in < 1440 ? dur(r.in) : `${Math.round(r.in / 1440)} ${Math.round(r.in / 1440) === 1 ? "day" : "days"}`);
  const snooze = (r, draw, el) =>
    P.menu(el, [["10 minutes"], ["1 hour"], ["This evening, 19:00"], ["Tomorrow, 09:00"]], (i, n) => {
      const o = r.in;
      r.in += [10, 60, Math.max(20, 280 - r.in), 1440][i];
      draw();
      P.undo(
        `${r.title}: later by ${n.toLowerCase()}`.replace("later by this", "moved to this").replace("later by tomorrow", "moved to tomorrow"),
        () => {
          r.in = o;
          draw();
        },
      );
    });
  P.R = { at, inn, snooze, STEP };
  P.keep("rings", []);
})();

;
/* ===== pages/rings ===== */
/* Rings, round two. Today is a ring of the next 24 hours, Repeating is everything that comes back. */
(function () {
  const { ic, $, $$, clamp, clock, mix, now, to } = O,
    { esc, c, g } = P,
    { at, inn, snooze, STEP } = P.R,
    E = X.E,
    R = K.R,
    TAU = Z.TAU,
    L = D.rings,
    REP = ["Once", "Every day", "Every week", "Every month", "Every year"],
    LOUD = [
      ["Silent", "A light on the ring"],
      ["Browser", "A soft sound here"],
      ["Telegram too", "After five minutes"],
      ["Until answered", "Again every ten minutes"],
    ];
  const DW = ["M", "T", "W", "T", "F", "S", "S"];
  let quiet = [1350, 420];
  L.forEach((r) => {
    r.days = r.rep === "Every day" ? [1, 1, 1, 1, 1, 1, 1] : /Sunday|week/.test(r.rep) ? [0, 0, 0, 0, 0, 0, 1] : null;
    r.kept = [0, 0, 11, 0, 5, 3, 0, 4, 2][r.id] || 0;
    r.of2 = [0, 0, 14, 0, 6, 4, 0, 5, 2][r.id] || 0;
  });
  const add = (t, m, rep = "Once") => {
      const r = {
        id: L.length,
        title: t,
        in: m,
        rep,
        of: "",
        step: 1,
        keep: 0,
        kept: 0,
        of2: 0,
        days: rep === "Every day" ? Array(7).fill(1) : null,
      };
      L.push(r);
      return r;
    },
    parse = (t) => {
      const a = t.match(/\bat (\d{1,2})(?::(\d{2}))?/i),
        i = t.match(/\bin (\d+)\s?(m|h|d)/i),
        rep = /every day/i.test(t)
          ? "Every day"
          : /every (week|sunday|monday)/i.test(t)
            ? "Every week"
            : /every month/i.test(t)
              ? "Every month"
              : "Once",
        tm = /tomorrow/i.test(t);
      let m = i ? +i[1] * { m: 1, h: 60, d: 1440 }[i[2].toLowerCase()] : a ? (+a[1] * 60 + +(a[2] || 0) - now + 1440) % 1440 || 1440 : 60;
      if (tm && a && +a[1] * 60 > now) m += 1440;
      return {
        t: t
          .replace(/\b(remind me to|remind me)\b/i, "")
          .replace(/\bat \d{1,2}(:\d{2})?|\bin \d+\s?(m|h|d)\w*|\btomorrow\b|\btoday\b|every (day|week|month|sunday|monday)/gi, "")
          .replace(/\s+/g, " ")
          .trim(),
        m,
        rep,
      };
    };
  /* one reminder in the side sheet: when, how often, how loud, and how it went before */
  P.ring = (r, redraw) => {
    let B;
    const set = (o, w) => {
        const old = Object.fromEntries(Object.keys(o).map((k) => [k, r[k]]));
        Object.assign(r, o);
        redraw();
        dr();
        w &&
          P.undo(`${r.title}: ${w}`, () => {
            Object.assign(r, old);
            redraw();
          });
      },
      dr = () => {
        if (!B?.isConnected) return;
        B.innerHTML = `<p class="a-m">${r.of ? `Belongs to ${r.of}` : "On its own"}</p><input class="a-t" value="${esc(r.title)}" aria-label="Title" style="font-size:27px;width:calc(100% - 40px)" /><p style="margin-top:-6px">${at(r)}, in ${inn(r)}</p><div class="a-f">${P.b("Done", "check", "data-ok", "pp")}${c("Snooze", "clock", "data-sn")}${c("", "trash", 'data-dl aria-label="Delete"')}</div><h3>How often</h3><div class="a-f w">${REP.map((n) => c(n, "", `data-r="${n}" aria-pressed="${r.rep === n || (n === "Every week" && /Sunday/.test(r.rep))}"`)).join("")}</div>${r.days ? `<div class="a-f" style="gap:5px">${DW.map((d, i) => `<button class="a-c" data-d="${i}" aria-pressed="${!!r.days[i]}" aria-label="${D.days[i]}" style="flex:1;padding:0;justify-content:center">${d}</button>`).join("")}</div>` : ""}<h3>How loud</h3><div style="position:relative;height:74px">${g("wave", 0.12 + r.step * 0.29, { n: 3, b: 0.95, st: "position:absolute;inset:0" })}</div><div>${LOUD.map(([n, s], i) => `<button class="a-r" data-l="${i}" aria-pressed="${r.step === i}" style="min-height:50px"><span>${n}</span><small>${s}</small></button>`).join("")}</div>${r.of2 ? `<h3>Answered ${r.kept} of the last ${r.of2}</h3>${g("bars", 1, { p: [...Array(r.of2)].map((_, i) => (i % Math.ceil(r.of2 / Math.max(1, r.of2 - r.kept)) === 2 ? 0.12 : 0.6 + O.jitter(i, r.id) * 0.4)).join(), n: 2, st: "height:46px" })}` : ""}`;
        Z.wire(B);
        const on = (k, f) => $$(`[data-${k}]`, B).forEach((b) => (b.onclick = () => f(b)));
        $("input", B).onchange = (e) => {
          r.title = e.target.value.trim() || r.title;
          redraw();
        };
        on("ok", () => {
          P.unsheet();
          done(r, redraw);
        });
        on("sn", (b) =>
          snooze(
            r,
            () => {
              redraw();
              dr();
            },
            b,
          ),
        );
        on("dl", () => {
          P.unsheet();
          const o = r.in;
          r.in = -1;
          r.off = 1;
          redraw();
          P.undo(`${r.title} deleted`, () => {
            r.in = o;
            r.off = 0;
            redraw();
          });
        });
        on("r", (b) =>
          set(
            { rep: b.dataset.r, days: b.dataset.r === "Every day" ? Array(7).fill(1) : b.dataset.r === "Every week" ? [0, 0, 0, 0, 0, 0, 1] : null },
            b.dataset.r.toLowerCase(),
          ),
        );
        on("d", (b) => {
          r.days[+b.dataset.d] ^= 1;
          if (!r.days.some(Boolean)) r.days[+b.dataset.d] = 1;
          redraw();
          dr();
        });
        on("l", (b) => {
          r.step = +b.dataset.l;
          redraw();
          dr();
          $(`[data-l="${r.step}"]`, B).focus();
        });
      };
    P.sheet("", {
      on: (b) => {
        B = b;
        dr();
      },
    });
  };
  const PER = (r) => (r.list && /(\d+) minutes/.test(r.list.rep) ? +r.list.rep.match(/(\d+) minutes/)[1] : /day$/.test(r.rep) && !/Sunday/.test(r.rep) ? 1440 : /month/.test(r.rep) ? 43200 : /year/.test(r.rep) ? 525600 : 10080),
    done = (r, redraw) => {
      const o = r.in;
      r.in = r.rep === "Once" ? -1 : r.in + PER(r);
      if (r.of2) {
        r.kept++;
        r.of2++;
      }
      redraw();
      P.undo(r.rep === "Once" ? `Done: ${r.title}` : `Done. Next one ${at(r)}`, () => {
        r.in = o;
        redraw();
      });
    };
  /* writing a new one is a sentence with its time read out of it */
  const compose = (redraw) => {
    let B;
    P.sheet(
      `<h1 class="a-t">New reminder</h1><textarea class="a-w" rows="3" placeholder="Remind me to stretch at 16:30 every day" aria-label="Reminder" style="font-size:23px;font-weight:300;padding:16px 18px;line-height:1.35"></textarea><div class="pv" style="min-height:120px"></div><span class="a-g"></span>${P.b("Set it", "check", "data-ok", "pp")}`,
      {
        on: (b) => {
          B = b;
          const t = $("textarea", b),
            see = () => {
              const q = parse(t.value);
              $(".pv", b).innerHTML = t.value.trim()
                ? `<div class="lns">${P.line("What", esc(q.t || "Something"), "a", "bell")}${P.line("When", at({ in: q.m }), "b", "clock")}${P.line("Again", q.rep, "c", "repeat")}</div>`
                : `<p class="a-m">Write it as you would say it. The time and the rhythm are read from the words.</p>`;
            },
            ok = () => {
              const q = parse(t.value);
              if (!q.t) return t.focus();
              const r = add(q.t, q.m, q.rep);
              P.unsheet();
              redraw(r);
              P.undo(`${r.title}: ${at(r)}`, () => {
                r.in = -1;
                r.off = 1;
                redraw();
              });
            };
          t.oninput = see;
          see();
          t.onkeydown = (e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              ok();
            }
          };
          $("[data-ok]", b).onclick = ok;
          setTimeout(() => t.focus(), 60);
        },
      },
    );
  };
  const wrap = (v, left) => ({
    ...P.V[v],
    mid: "",
    left: `<p class="hd6">${left}</p>`,
    right: P.b("New reminder", "plus", "data-new", "pp"),
    run(b, s, api) {
      const d0 = P.V[v].run(b, s, api),
        d = (r) => {
          d0();
          const n = L.filter((q) => !q.off && q.in > 0 && q.in < 580).length;
          $(".hd6", s).textContent =
            v === "Distance"
              ? `${L.filter((q) => q.rep !== "Once" && !q.off).length} things come back. Near ones are large.`
              : `${n} more before midnight`;
        };
      $("[data-new]", s).onclick = () => compose(d);
      d();
      return d;
    },
  });
  const rep = { ...wrap("Distance"), n: "Repeating" };

  P.set("rings", [
    {
      name: "The ring unrolls",
      why: "Both tabs are one field of grain. Today is a ring you can click to place something, Repeating unrolls it into a lane for each habit with its marks for the next weeks.",
      tip: "Point at the ring and click an empty place to set a reminder there. In Repeating, open a lane to change its days, time and loudness in place.",
      run(pg, bar) {
        E(
          "style",
          "",
          document.head,
          `.f7{position:absolute;inset:0;touch-action:none} .hub7{position:absolute;left:50%;top:50%;translate:-50% -50%;text-align:center;display:grid;gap:8px;justify-items:center;width:340px;transition:opacity .3s,scale .5s cubic-bezier(.2,1,.3,1)} .hub7 b{font-weight:200;font-size:78px;letter-spacing:-.05em;line-height:1;color:#fff} .hub7 h1{font-weight:300;font-size:25px;color:var(--hi);line-height:1.2} .hub7 input{width:100%;text-align:center;font-size:26px;font-weight:300;color:#fff;border-bottom:1.5px solid rgba(var(--warm),.4);padding:8px} .pt7{position:absolute;width:48px;height:48px;translate:-50% -50%;border-radius:50%;cursor:grab;touch-action:none;transition:opacity .3s} .pt7::before{content:"";position:absolute;inset:17px;border-radius:50%;background:#fff;box-shadow:0 0 0 7px rgba(var(--warm),.13);transition:.25s} .pt7:is(:hover,.on)::before{box-shadow:0 0 0 13px rgba(var(--warm),.22)} .pt7 span{position:absolute;top:50%;translate:0 -50%;white-space:nowrap;text-align:left;font-size:17px;color:var(--hi)} .pt7 span small{display:block;color:var(--mu);font-size:14.5px} .pt7.r span{left:50px} .pt7.l span{right:50px;text-align:right} .gh7{position:absolute;translate:-50% -50%;pointer-events:none;color:#fff;background:#2a2b2e;border-radius:9px;padding:8px 13px;opacity:0;transition:opacity .15s;white-space:nowrap;box-shadow:0 8px 16px #0009} .ln7{position:absolute;inset:64px 24px 20px;overflow:auto;transition:opacity .35s} .la7{display:grid;grid-template-columns:270px minmax(0,1fr) 150px;align-items:center;border-top:1px solid rgba(var(--warm),.07)} .la7>button:first-child{text-align:left;min-height:74px;padding:0 12px;border-radius:11px;color:#fff;font-size:18.5px;font-weight:300} .la7>button:first-child:hover{background:rgba(var(--warm),.05)} .la7 small{display:block;color:var(--mu);font-size:15px;font-weight:400;margin-top:2px} .la7 .tr{position:relative;height:74px} .la7 .kp{text-align:right;color:var(--mu);font-size:15px;padding-right:10px} .ed7{grid-column:1/4;display:grid;grid-template-rows:0fr;transition:grid-template-rows .45s cubic-bezier(.2,1,.3,1)} .ed7>div{overflow:hidden;min-height:0} .la7.op .ed7{grid-template-rows:1fr} .in7{display:flex;gap:8px 26px;flex-wrap:wrap;padding:6px 12px 20px;align-items:center} .in7 .a-f{gap:5px} .hs7{position:absolute;left:294px;right:174px;top:12px;height:44px;color:var(--mu);font-size:15px} .hs7 span{position:absolute;top:14px;translate:-50% 0;white-space:nowrap} .tp7{position:absolute;left:24px;right:24px;top:4px;display:flex;justify-content:space-between;align-items:center;z-index:5} .rg7 .ln7,.rg7 .hs7{opacity:0;pointer-events:none;visibility:hidden} .rp7 :is(.hub7,.pt7,.gh7){opacity:0;pointer-events:none;visibility:hidden} .rp7 .hub7{scale:.8} .rp7 .sm7{visibility:hidden}`,
        );
        const w = E(
          "div",
          "rg7",
          pg,
          `<div class="f7"><div class="gh7"></div></div><div class="hub7"></div><div class="hs7"></div><div class="ln7 a-sc"></div><div class="tp7"><p class="a-m sm7"></p>${P.b("New reminder", "plus", "data-new", "pp")}</div>`,
        );
        w.style.cssText = "position:absolute;inset:0";
        const f = $(".f7", w);
        let v = 0,
          m = 0,
          s = 0,
          mk = null,
          op = null,
          hv = null;
        const DAYS = 28,
          G = () => ({ x: f.clientWidth / 2, y: f.clientHeight / 2 + 4, r: Math.min(f.clientWidth * 0.62, f.clientHeight - 60) * 0.44 }),
          an = (t) => ((t % 1440) / 1440) * TAU - TAU / 4,
          td = () => L.filter((r) => !r.off && r.in > 0 && r.in < 1440).sort((a, b) => a.in - b.in),
          rp = () => L.filter((r) => !r.off && r.rep !== "Once"),
          inQ = (t) => t % 1440 >= quiet[0] || t % 1440 < quiet[1],
          occ = (r) => {
            const out = [],
              p = PER(r);
            for (let d = 0; d < DAYS; d++) {
              const wd = (1 + d) % 7;
              if (r.days ? r.days[wd] : (d * 1440 - (r.in + now - ((r.in + now) % 1440))) % p === 0 && d * 1440 >= r.in - 1440) out.push(d);
            }
            return out;
          };
        let OC = [],
          ROW = [];
        Z.g(f, 9000, () => [0, 0, 0], {
          k: 5,
          part: 26,
          pre: (t, dt) => {
            m = to(m, v, 6, dt);
            if (((f.fr = (f.fr || 0) + 1), f.fr % 5 === 0 || O.reduced)) {
              const z = f.getBoundingClientRect();
              ROW = $$(".la7", w).map((e) => {
                const q = $(".tr", e).getBoundingClientRect();
                return [q.left - z.left, q.top - z.top + q.height / 2, q.width, +e.dataset.id];
              });
            }
          },
          mod: (i, o, t, W, H) => {
            const a = R(i, 1),
              b = R(i, 2),
              q = G(),
              M = a * 1440,
              sel = L[s];
            let x,
              y,
              l,
              em = 0;
            if (i % 6 === 0 && sel && sel.in > 0 && sel.in < 1440) {
              const p = (t * (0.12 + sel.step * 0.08) + b) % 1,
                A = an(now + sel.in);
              x = q.x + Math.cos(A) * q.r + Math.cos(a * TAU) * p * (34 + sel.step * 22);
              y = q.y + Math.sin(A) * q.r + Math.sin(a * TAU) * p * (34 + sel.step * 22);
              l = 0.85 * (1 - p);
            } else {
              const nq = inQ(M),
                un = sel && (M - now + 1440) % 1440 < sel.in;
              const rr = q.r * (1 - b * (nq ? 0.15 : 0.05));
              x = q.x + Math.cos(an(M)) * rr;
              y = q.y + Math.sin(an(M)) * rr;
              l = nq ? 0.22 : un ? 0.8 : 0.36;
              if (Math.abs(M - now) < 5) {
                em = 1;
                l = 1;
              }
            }
            if (m > 0.004) {
              let X2 = a * W,
                Y2 = H / 2,
                L2 = 0;
              const n = ROW.length;
              if (n) {
                const k = (i >> 2) % n,
                  [rx, ry, rw, id] = ROW[k],
                  oc = OC[id] || [];
                if (i % 7 === 0 || !oc.length) {
                  X2 = rx + a * rw;
                  Y2 = ry + 15;
                  L2 = 0.2;
                } else {
                  const d = oc[Math.floor(R(i, 5) * oc.length)],
                    r = 13 * Math.sqrt(b);
                  X2 = rx + ((d + 0.5) / DAYS) * rw + Math.cos(R(i, 6) * TAU) * r;
                  Y2 = ry + Math.sin(R(i, 6) * TAU) * r * 0.9;
                  L2 = (id === op ? 1 : 0.75) - b * 0.35;
                  if (d === 0) {
                    em = m > 0.5;
                  } else if (m > 0.5) em = 0;
                }
                if (Y2 < 64) L2 = 0;
              }
              const u = clamp(m * 1.5 - R(i, 7) * 0.5, 0, 1),
                e = u * u * (3 - 2 * u);
              x = mix(x, X2, e);
              y = mix(y, Y2, e);
              l = mix(l, L2, e);
            }
            o.x = x;
            o.y = y;
            o.b = l;
            o.e = em;
          },
        });
        const hub = () => {
          const r = L[s],
            h = $(".hub7", w);
          if (mk != null) {
            h.innerHTML = `<span class="a-m">${at({ in: mk })}</span><input placeholder="Remind me to" aria-label="Remind me to" /><div class="a-f">${c("Set it", "check", "data-y", "pr")}${c("", "x", 'data-n aria-label="Cancel"')}</div>`;
            const i = $("input", h),
              ok = () => {
                if (!i.value.trim()) return i.focus();
                const q = add(i.value.trim(), mk);
                mk = null;
                s = q.id;
                draw();
                P.undo(`${q.title}: ${at(q)}`, () => {
                  q.off = 1;
                  q.in = -1;
                  draw();
                });
              };
            $("[data-y]", h).onclick = ok;
            $("[data-n]", h).onclick = () => {
              mk = null;
              hub();
            };
            i.onkeydown = (e) => {
              if (e.key === "Enter") ok();
              if (e.key === "Escape") {
                e.stopPropagation();
                mk = null;
                hub();
              }
            };
            return i.focus({ preventScroll: true });
          }
          if (!r || r.in < 0 || r.in > 1440) {
            h.innerHTML = `<h1>Nothing more today</h1><p>Click the ring to place something.</p>`;
            return;
          }
          h.innerHTML = `<h1>${esc(r.title)}</h1><b>${inn(r)}</b><span class="a-m">${at(r)}. ${LOUD[r.step][0]}</span><div class="a-f">${c("Done", "check", "data-ok", "pr")}${c("Snooze", "clock", "data-sn")}${c("", "pen", 'data-op aria-label="Open"')}</div>`;
          $("[data-ok]", h).onclick = () => done(r, draw);
          $("[data-sn]", h).onclick = (e) => snooze(r, draw, e.currentTarget);
          $("[data-op]", h).onclick = () => P.ring(r, draw);
        };
        const pts = () => {
            const q = G();
            $$(".pt7", f).forEach((n) => n.remove());
            let ly = { l: [], r: [] };
            td().forEach((r) => {
              const A = an(now + r.in),
                x = q.x + Math.cos(A) * q.r,
                y = q.y + Math.sin(A) * q.r,
                sd = Math.cos(A) >= 0 ? "r" : "l",
                b = E("button", `pt7 ${sd} ${r.id === s ? "on" : ""}`, f, `<span>${esc(r.title)}<small>${clock((now + r.in) % 1440)}</small></span>`);
              b.dataset.id = r.id;
              b.setAttribute("aria-label", `${r.title}, ${at(r)}`);
              b.style.left = x + "px";
              b.style.top = y + "px";
              const n = ly[sd].filter((z) => Math.abs(z - y) < 46).length;
              if (n) $("span", b).style.marginTop = -46 * n + "px";
              ly[sd].push(y - 46 * n);
            });
          },
          lanes = () => {
            L.forEach((r) => (OC[r.id] = r.rep === "Once" ? [] : occ(r)));
            $(".hs7", w).innerHTML = [0, 7, 14, 21]
              .map((d) => `<span style="left:${((d + 0.5) / DAYS) * 100}%;${d ? "" : "color:var(--now)"}">${d ? P.date(d) : "Today"}</span>`)
              .join("");
            const sc = $(".ln7", w).scrollTop;
            $(".ln7", w).innerHTML = rp()
              .map(
                (r) =>
                  `<section class="la7 ${op === r.id ? "op" : ""}" data-id="${r.id}"><button aria-expanded="${op === r.id}">${esc(r.title)}<small>${
                    r.days && r.rep !== "Every day"
                      ? r.days
                          .map((x, i) => x && D.days[i])
                          .filter(Boolean)
                          .join(", ")
                      : r.rep
                  }, ${clock((now + r.in) % 1440)}</small></button><div class="tr"></div><span class="kp">${r.of2 ? `${r.kept} of ${r.of2} kept` : "new"}</span><div class="ed7"><div><div class="in7">${r.days ? `<div class="a-f">${DW.map((d, i) => `<button class="a-c" data-d="${i}" aria-label="${D.days[i]}" aria-pressed="${!!r.days[i]}" style="width:44px;padding:0;justify-content:center">${d}</button>`).join("")}</div>` : ""}<div class="a-f">${c("", "minus", 'data-t="-15" aria-label="15 minutes earlier"')}<b class="a-l" style="font-weight:400;min-width:58px;text-align:center">${clock((now + r.in) % 1440)}</b>${c("", "plus", 'data-t="15" aria-label="15 minutes later"')}</div><div class="a-f">${LOUD.map((x, i) => c(x[0], "", `data-l="${i}" aria-pressed="${r.step === i}"`)).join("")}</div><div class="a-f">${c("Done", "check", "data-ok")}${c("", "trash", 'data-dl aria-label="Delete"')}</div></div></div></div></section>`,
              )
              .join("");
            $(".ln7", w).scrollTop = sc;
            $$(".la7", w).forEach((e) => {
              const r = L[+e.dataset.id];
              e.firstElementChild.onclick = () => {
                op = op === r.id ? null : r.id;
                $$(".la7", w).forEach((z) => {
                  z.classList.toggle("op", +z.dataset.id === op);
                  z.firstElementChild.setAttribute("aria-expanded", +z.dataset.id === op);
                });
              };
              const on = (k, fn) =>
                $$(`[data-${k}]`, e).forEach(
                  (b) =>
                    (b.onclick = () => {
                      fn(b);
                      O.reduced && O.kick();
                    }),
                );
              on("d", (b) => {
                r.days[+b.dataset.d] ^= 1;
                if (r.days.every(Boolean)) r.rep = "Every day";
                else if (r.rep === "Every day") r.rep = "Every week";
                if (!r.days.some(Boolean)) r.days[+b.dataset.d] = 1;
                lanes();
                $(`.la7[data-id="${r.id}"] [data-d="${b.dataset.d}"]`, w).focus();
              });
              on("t", (b) => {
                r.in = Math.max(5, r.in + +b.dataset.t);
                lanes();
              });
              on("l", (b) => {
                r.step = +b.dataset.l;
                lanes();
              });
              on("ok", () => done(r, draw));
              on("dl", () => {
                r.off = 1;
                draw();
                P.undo(`${r.title} deleted`, () => {
                  r.off = 0;
                  draw();
                });
              });
            });
          };
        const draw = (n) => {
          const l = td();
          if (n) {
            s = n.id;
            if (n.rep !== "Once" && v) op = n.id;
          }
          if (!l.includes(L[s])) s = l[0] ? l[0].id : -1;
          hub();
          pts();
          lanes();
          $(".sm7", w).textContent = v ? "The next four weeks. Open a lane to change it." : "The next 24 hours. The dim part is quiet time.";
          O.reduced && O.kick();
        };
        const mm = (e) => {
            const z = f.getBoundingClientRect(),
              q = G(),
              dx = e.clientX - z.left - q.x,
              dy = e.clientY - z.top - q.y;
            return [((((Math.atan2(dy, dx) + TAU / 4) / TAU + 1) % 1) * 1440 - now + 1440) % 1440 || 1, Math.hypot(dx, dy) / q.r];
          },
          gh = $(".gh7", f);
        f.onpointermove = (e) => {
          if (v) return;
          const [t, r] = mm(e),
            on = r > 0.8 && r < 1.16 && !e.target.closest(".pt7");
          gh.style.opacity = on ? 1 : 0;
          f.style.cursor = on ? "copy" : "";
          if (on) {
            const q = G(),
              k = Math.round(t / 5) * 5,
              A = an(now + k);
            gh.style.left = q.x + Math.cos(A) * q.r * 0.82 + "px";
            gh.style.top = q.y + Math.sin(A) * q.r * 0.82 + "px";
            gh.textContent = clock((now + k) % 1440);
            hv = k;
          } else hv = null;
        };
        f.onpointerleave = () => (gh.style.opacity = 0);
        f.addEventListener("pointerdown", (e) => {
          const b = e.target.closest(".pt7");
          if (v || e.button) return;
          if (!b) {
            if (hv != null) {
              e.preventDefault();
              mk = hv;
              hub();
            }
            return;
          }
          s = +b.dataset.id;
          mk = null;
          const r = L[s],
            o = r.in;
          let mv = 0;
          const M = (q) => {
              if (!mv && Math.hypot(q.clientX - e.clientX, q.clientY - e.clientY) < 5) return;
              mv = 1;
              r.in = Math.max(5, Math.round(mm(q)[0] / 5) * 5);
              hub();
              pts();
            },
            u = () => {
              removeEventListener("pointermove", M);
              removeEventListener("pointerup", u);
              draw();
              if (mv && r.in !== o)
                P.undo(`${r.title}: ${at(r)}`, () => {
                  r.in = o;
                  draw();
                });
            };
          addEventListener("pointermove", M);
          addEventListener("pointerup", u);
        });
        f.addEventListener("keydown", (e) => {
          const b = e.target.closest(".pt7");
          if (!b) return;
          s = +b.dataset.id;
          const d = { ArrowRight: 5, ArrowLeft: -5 }[e.key];
          if (d) {
            e.preventDefault();
            L[s].in = clamp(L[s].in + d, 5, 1435);
            draw();
            $(`.pt7[data-id="${s}"]`, f).focus();
          }
          if (e.key === "Enter") {
            draw();
          }
        });
        $("[data-new]", w).onclick = () => compose(draw);
        $(".mid", bar).innerHTML = P.seg(["Today", "Repeating"]);
        const q0 = +RQ().get("tab") === 2 ? 1 : 0;
        P.sw(
          $(".mid .a-sw", bar),
          (i) => {
            v = i;
            w.className = i ? "rp7" : "rg7";
            pg.dataset.tab = i;
            P.unsheet && P.unsheet();
            draw();
          },
          q0,
        );
        v = q0;
        w.className = v ? "rp7" : "rg7";
        draw();
        new ResizeObserver(draw).observe(f);
        addEventListener("keydown", (e) => {
          if (/^[12]$/.test(e.key) && !/INPUT|TEXTAREA/.test(e.target.tagName)) $$(".mid .a-sw button", bar)[+e.key - 1].click();
        });
      },
    },
  ]);
})();

;
/* ===== views/calendar ===== */
/* Calendar: the shape of days, and where new things fit. Events marked as calendar are examples, nothing is connected. */
(function () {
  const { ic, $, $$, clamp, dur, clock, now } = O,
    { esc, c, g } = P,
    E = X.E,
    SH = D.week.map((l, d) => l.map((e) => ({ ...e, d, id: d + "-" + e.id }))).flat(),
    copy = () => SH,
    load = (L, d) => L.filter((e) => e.d === d && e.k !== "deadline").reduce((a, e) => a + e.e - e.s, 0),
    hit = (L, e) => L.find((o) => o !== e && o.d === e.d && o.k !== "deadline" && e.k !== "deadline" && o.s < e.e && o.e > e.s),
    NM = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const nav = `<div class="a-f">${c("", "left", 'aria-label="Week before" data-wk="-1"')}<span class="a-l wkn">21 to 27 December</span>${c("", "right", 'aria-label="Next week" data-wk="1"')}</div>`,
    wk = (bar) => $$("[data-wk]", bar).forEach((b) => (b.onclick = () => O.toast("This reference holds one week")));
  const EV = `.e0{position:absolute;left:4px;right:4px;border-radius:9px;padding:6px 11px;overflow:hidden;color:var(--hi);font-size:15px;line-height:1.2;background:linear-gradient(160deg,#36373c,#27282c);box-shadow:0 6px 12px #0008,inset 0 1px 0 rgba(var(--warm),.2);cursor:grab;touch-action:none;text-align:left;display:block;z-index:2;transition:background .2s} .e0:hover{background:#3d3e44} .e0 small{display:block;color:#aaa69e;font-size:13.5px;margin-top:2px;white-space:nowrap} .e0.event{background:#151618;box-shadow:inset 0 0 0 1px rgba(var(--warm),.3)} .e0.block{background:#17181a80;box-shadow:inset 0 0 0 1px rgba(var(--warm),.16)} .e0.deadline{border-radius:0;background:none;box-shadow:none;border-top:2px solid var(--pp);padding:4px 6px} .e0.nw{box-shadow:0 6px 12px #0008,inset 3px 0 0 var(--now)} .e0.cf{box-shadow:inset 0 0 0 1.5px #c9674b} .e0.gh{z-index:9} .e0.xs{padding-top:0;padding-bottom:0;white-space:nowrap;font-size:14px;display:flex;align-items:center;gap:8px} .e0.xs small{margin:0} .rs0{position:absolute;left:0;right:0;bottom:0;height:9px;cursor:ns-resize} .nl0{position:absolute;left:0;right:0;height:1.5px;background:var(--now);z-index:1;pointer-events:none} .hr1{position:absolute;color:var(--mu);font-size:14px;translate:0 -50%} `;
  /* one time grid for a set of day columns. Drag moves between days, the lower edge changes the length, empty time adds */
  const grid = (root, L, { from = 420, to = 1380, cols, on, narrow }) => {
    const y = (m, h) => ((m - from) / (to - from)) * h;
    const draw = () =>
      cols().forEach((z) => {
        const d = +z.dataset.day,
          h = z.clientHeight,
          thin = narrow && narrow(d);
        $$(".e0,.nl0", z).forEach((n) => n.remove());
        L.filter((e) => e.d === d).forEach((e) => {
          const H = Math.max(e.k === "deadline" ? 28 : 21, y(e.e, h) - y(e.s, h) - 3),
            b = E(
              "div",
              `e0 ${e.k} ${H < 50 ? "xs" : ""} ${hit(L, e) ? "cf" : ""} ${d === 1 && e.s <= now && e.e > now ? "nw" : ""}`,
              z,
              thin
                ? ""
                : `${esc(e.t)}${H < 21 ? "" : `<small>${e.k === "deadline" ? clock(e.s) : H < 50 ? clock(e.s) : clock(e.s) + " to " + clock(e.e)}</small>`}<i class="rs0"></i>`,
            );
          b.style.top = y(e.s, h) + "px";
          b.style.height = H + "px";
          b.dataset.id = e.id;
          if (!thin) {
            b.tabIndex = 0;
            b.setAttribute("role", "button");
            b.setAttribute("aria-label", `${e.t}, ${NM[d]} ${clock(e.s)} to ${clock(e.e)}. Arrows move it, shift and up or down change its length.`);
          }
        });
        if (d === 1 && now >= from) {
          const n = E("i", "nl0", z);
          n.style.top = y(now, h) + "px";
        }
      });
    const done = () => {
      draw();
      on && on();
    };
    root.addEventListener("pointerdown", (ev) => {
      const z = ev.target.closest("[data-day]"),
        b = ev.target.closest(".e0");
      if (!z || ev.button || (narrow && narrow(+z.dataset.day))) return;
      const h = z.clientHeight,
        m = (p) => from + ((p.clientY - z.getBoundingClientRect().top) / h) * (to - from),
        m0 = m(ev);
      let e = b && L.find((q) => q.id === b.dataset.id),
        fresh = 0,
        size = ev.target.classList.contains("rs0");
      const o = e && { ...e };
      let mv = 0;
      if (e && e.k === "event") return on && on(e);
      const move = (p) => {
          if (!mv && Math.abs(p.clientY - ev.clientY) + Math.abs(p.clientX - ev.clientX) < 5) return;
          if (!mv && !e) {
            e = { id: "n" + Math.random(), t: "New block", k: "task", d: +z.dataset.day, s: Math.floor(m0 / 15) * 15, e: 0 };
            fresh = 1;
            size = 1;
            L.push(e);
          }
          mv = 1;
          const st = p.shiftKey ? 1 : 15,
            q = m(p);
          if (size) e.e = clamp(Math.round(q / st) * st, e.s + 15, to);
          else {
            const l = o.e - o.s;
            e.s = clamp(Math.round((o.s + q - m0) / st) * st, from, to - l);
            e.e = e.s + l;
            const t = document
              .elementsFromPoint(p.clientX, p.clientY)
              .map((n) => n.closest("[data-day]"))
              .find(Boolean);
            if (t && !(narrow && narrow(+t.dataset.day) && 0)) e.d = +t.dataset.day;
          }
          done();
        },
        up = () => {
          removeEventListener("pointermove", move);
          removeEventListener("pointerup", up);
          removeEventListener("pointercancel", up);
          if (!mv) return on && on(e || null);
          done();
          const x = hit(L, e);
          P.undo(`${e.t}: ${NM[e.d]}, ${clock(e.s)} to ${clock(e.e)}${x ? `. Overlaps ${x.t}` : ""}`, () => {
            fresh ? L.splice(L.indexOf(e), 1) : Object.assign(e, o);
            done();
          });
        };
      addEventListener("pointermove", move);
      addEventListener("pointerup", up);
      addEventListener("pointercancel", up);
    });
    root.addEventListener("keydown", (ev) => {
      const b = ev.target.closest(".e0"),
        e = b && L.find((q) => q.id === b.dataset.id),
        k = ev.key;
      if (!e) return;
      if (k === "Enter") return on && on(e);
      if (!/^Arrow/.test(k) || e.k === "event") return;
      ev.preventDefault();
      const v = /Up|Left/.test(k) ? -1 : 1;
      if (/Left|Right/.test(k)) e.d = clamp(e.d + v, 0, 6);
      else if (ev.shiftKey) e.e = clamp(e.e + v * 15, e.s + 15, to);
      else {
        e.s += v * 15;
        e.e += v * 15;
      }
      done();
      $(`.e0[data-id="${e.id}"]`, root)?.focus();
    });
    new ResizeObserver(draw).observe(root);
    draw();
    return { draw, y };
  };
  const free = (L, d, min, a = 480, b = 1320) => {
    let t = d === 1 ? Math.max(a, now) : a;
    const out = [];
    L.filter((e) => e.d === d && e.k !== "deadline")
      .sort((p, q) => p.s - q.s)
      .forEach((e) => {
        if (e.s - t >= min) out.push([t, Math.min(e.s, b)]);
        t = Math.max(t, e.e);
      });
    if (b - t >= min) out.push([t, b]);
    return out;
  };
  D.blocks = SH;
  P.cal = { SH, EV, grid, free, hit, load, NM };
  P.keep("calendar", [
    {
      name: "One day wide",
      why: "The day you are in takes most of the space and the others fold to thin strips. Press a strip and the week slides.",
      mid: nav,
      tip: "Press a thin day to open it. Drag a block onto a thin day to move it there. Left and right arrows change the day.",
      css: `${EV} .w2{position:absolute;inset:6px 24px 22px;display:flex;gap:9px} .dy2{position:relative;flex:1;min-width:0;border-radius:14px;overflow:hidden;transition:flex .6s var(--e);background:#141517;box-shadow:inset 2px 4px 12px #0009} .dy2.op{flex:7.5;background:linear-gradient(160deg,#242528,#1a1b1e);box-shadow:0 16px 30px #0008,inset 0 1px 0 rgba(var(--warm),.12)} .hb2{position:absolute;inset:0;width:100%;z-index:6;padding:16px 4px;text-align:center;color:var(--mu);font-size:16px;display:flex;flex-direction:column;align-items:center} .hb2 b{font-weight:300;font-size:26px;color:var(--hi)} .td .hb2,.td .hb2 b{color:var(--now)} .dy2:not(.op):hover{background:#1f2023} .op .hb2{display:none} .dy2 [data-day]{position:absolute;left:4px;right:4px;top:92px;bottom:12px} .op [data-day]{left:86px;right:300px;top:20px;bottom:20px} .dy2:not(.op) .e0{left:8px;right:8px;pointer-events:none;border-radius:4px;box-shadow:none;background:#45464b} .dy2:not(.op) .e0.event{background:none;box-shadow:inset 0 0 0 1px rgba(var(--warm),.32)} .dy2:not(.op) .e0.deadline{background:none;border-radius:0} .sd2{position:absolute;right:22px;top:22px;bottom:22px;width:252px;display:none;flex-direction:column;gap:12px;animation:a-in .6s .15s both var(--e)} .op .sd2{display:flex} .hrs2{display:none} .op .hrs2{display:block;position:absolute;left:22px;top:20px;bottom:20px;width:50px} .op .e0{font-size:17px} .op .e0:not(.xs){padding:9px 14px} .di2{height:150px}`,
      html: () =>
        `<div class="w2">${D.days.map((d, i) => `<section class="dy2 ${i === 1 ? "td" : ""}" data-n="${i}"><button class="hb2" aria-label="Open ${NM[i]}">${d}<b>${21 + i}</b></button><div class="hrs2">${[8, 10, 12, 14, 16, 18, 20, 22].map((h) => `<span class="hr1" style="top:${((h * 60 - 420) / 960) * 100}%">${clock(h * 60)}</span>`).join("")}</div><div data-day="${i}"></div><aside class="sd2"></aside></section>`).join("")}</div>`,
      run(pg, bar, api) {
        wk(bar);
        const L = copy();
        let o = 1;
        const w = $(".w2", pg),
          side = () => {
            const l = L.filter((e) => e.d === o),
              m = load(L, o),
              f = free(L, o, 30),
              sd = $(".op .sd2", w);
            sd.innerHTML = `<h1 class="a-h" style="font-size:34px">${o === 1 ? "Today" : NM[o]}</h1><p>${dur(m)} planned, ${f.length ? `free from ${clock(Math.ceil(f[0][0] / 5) * 5)}` : "no room left"}.</p>${g("path", 1, { n: 5, b: 0.6, cls: "di2", p: [...Array(25)].map((_, i) => O.field.energy(o, 7 + i * 0.67).toFixed(2)).join() })}<p class="a-m">Usual energy, 07:00 to 23:00 (example)</p><span class="a-g"></span>`;
          };
        const op = (d) => {
          const o9 = o;
          o = clamp(d, 0, 6);
          $$(".dy2", w).forEach((n, i) => n.classList.toggle("op", i === o));
          T.draw();
          side();
          o !== o9 && setTimeout(T.draw, 620);
          P.find && P.find(pg, o, null, op);
        };
        $$(".dy2", w)[1].classList.add("op");
        const T = grid(w, L, {
          cols: () => $$("[data-day]", w),
          narrow: (d) => d !== o,
          on: (e) => {
            side();
            hook();
            e &&
              e.t &&
              P.event(e, () => {
                T.draw();
                side();
                hook();
              });
          },
        });
        const hook = () =>
          P.find &&
          P.find(
            pg,
            o,
            () => {
              T.draw();
              side();
              hook();
            },
            op,
          );
        op(1);
        $$(".hb2", w).forEach((b, i) => (b.onclick = () => op(i)));
        addEventListener("keydown", (e) => {
          if (/INPUT|TEXTAREA/.test(e.target.tagName) || e.target.closest(".e0")) return;
          if (e.key === "ArrowRight") op(o + 1);
          if (e.key === "ArrowLeft") op(o - 1);
        });
        P.live(pg, 2600);
        return (a) => {
          op(a ?? o);
          hook();
        };
      },
    },
    {
      name: "Month and day",
      why: "The month as sand. Heavy days hold more grain, and the chosen one is written out beside it.",
      mid: `<div class="a-f">${c("", "left", 'aria-label="Month before" data-m="-1"')}<span class="a-l mn3" style="min-width:150px;text-align:center"></span>${c("", "right", 'aria-label="Next month" data-m="1"')}</div>`,
      tip: "Click a day. Drag an entry from the right onto another day.",
      css: `.mo3{position:absolute;left:24px;right:420px;top:4px;bottom:22px;display:grid;grid-template-rows:auto 1fr} .wd3{display:grid;grid-template-columns:repeat(7,1fr);color:var(--mu);font-size:15px;padding:4px 12px 10px} .gd3{display:grid;grid-template-columns:repeat(7,1fr);grid-auto-rows:1fr;gap:7px} .x3{position:relative;border-radius:11px;background:#1d1e21;text-align:left;padding:10px 13px;color:var(--hi);font-size:20px;font-weight:300;overflow:hidden;display:flex;flex-direction:column;align-items:flex-start;transition:background .2s,box-shadow .2s} .x3:hover{background:#28292d} .x3.o{color:#6f6d68;background:none} .x3.td{color:var(--now)} .x3[aria-pressed=true]{box-shadow:inset 0 0 0 1.5px var(--pp)} .x3 i{position:absolute;left:0;right:0;bottom:0;top:36%} .x3 small{margin-top:auto;font-size:14px;font-weight:400;color:var(--hi);z-index:2;position:relative;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-shadow:0 0 5px #101113,0 0 3px #101113,0 0 8px #101113} .sd3{position:absolute;right:24px;top:6px;bottom:22px;width:372px;padding:28px 18px 18px;display:flex;flex-direction:column;gap:14px} .sd3>:is(h1,p){padding:0 12px} .sd3 .a-r{min-height:62px} .sd3 .a-r small{min-width:46px}`,
      html: () =>
        `<div class="mo3"><div class="wd3">${D.days.map((d) => `<span>${d}</span>`).join("")}</div><div class="gd3"></div></div><aside class="sd3 a-sl"></aside>`,
      run(pg, bar, api) {
        const W = 864e5,
          base = Date.UTC(2026, 11, 21);
        let m = 11,
          s = Date.UTC(2026, 11, 22);
        const mem = {},
          key = (t) => {
            if (mem[t]) return mem[t];
            const d = Math.round((t - base) / W);
            let l;
            if (d >= 0 && d < 7) return SH.filter((e) => e.d === d);
            else {
              const n = Math.floor(O.jitter(d, 4) * 4),
                N = ["Gym", "Seminar", "core, planner", "Lunch with Ola", "Library", "Velvet call", "Long run", "Groceries"];
              l =
                d > 24 && d % 7
                  ? []
                  : [...Array(n)].map((_, i) => {
                      const st = 540 + i * 170 + Math.floor(O.jitter(d, i) * 5) * 15;
                      return {
                        t: N[Math.floor(O.jitter(d, i + 9) * 8)],
                        s: st,
                        e: st + 45 + Math.floor(O.jitter(d, i + 3) * 5) * 15,
                        k: i % 3 ? "task" : "event",
                      };
                    });
            }
            return (mem[t] = l);
          },
          sum = (l) => l.reduce((a, e) => a + e.e - e.s, 0),
          dw = (t) => {
            const d = Math.round((t - base) / W);
            return d >= 0 && d < 7 ? d : null;
          },
          nm = (t, o) => new Date(t).toLocaleString("en-GB", { ...o, timeZone: "UTC" });
        const draw = () => {
          const f = Date.UTC(2026, m, 1),
            st = f - ((new Date(f).getUTCDay() + 6) % 7) * W,
            n = Math.ceil((((new Date(f).getUTCDay() + 6) % 7) + new Date(Date.UTC(2026, m + 1, 0)).getUTCDate()) / 7) * 7;
          $(".mn3", bar).textContent = nm(f, { month: "long", year: "numeric" });
          $(".gd3", pg).innerHTML = [...Array(n)]
            .map((_, i) => {
              const t = st + i * W,
                l = key(t),
                v = clamp(sum(l) / 480, 0, 1),
                o = new Date(t).getUTCMonth() !== new Date(f).getUTCMonth(),
                dl = l.find((e) => e.k === "deadline");
              return `<button class="x3 ${o ? "o" : ""} ${t === base + W ? "td" : ""}" data-t="${t}" data-drop="${t}" aria-pressed="${t === s}" aria-label="${nm(t, { day: "numeric", month: "long" })}, ${dur(sum(l))} planned">${new Date(t).getUTCDate()}${g("vess", o ? 0 : v * 0.95, { n: o ? 0.02 : 0.05 + v * 1.6, b: t < base + W ? 0.4 : 0.65, s: i })}${dl ? `<small>${dl.t}</small>` : ""}</button>`;
            })
            .join("");
          $$(".x3", pg).forEach(
            (b) =>
              (b.onclick = () => {
                s = +b.dataset.t;
                draw();
                $(`[data-t="${s}"]`, pg)?.focus({ preventScroll: true });
              }),
          );
          const l = key(s).sort((a, b) => a.s - b.s);
          $(".sd3", pg).innerHTML =
            `<h1 class="a-h">${s === base + W ? "Today" : nm(s, { weekday: "long" })}</h1><p>${nm(s, { day: "numeric", month: "long" })}${l.length ? `, ${dur(sum(l))} planned` : ""}</p><div class="a-g a-sc">${l.map((e, i) => `<div class="a-r a-dr" tabindex="0" data-e="${i}"><small>${clock(e.s)}</small><span>${esc(e.t)}</span><small>${e.k === "deadline" ? "deadline" : dur(e.e - e.s)}</small></div>`).join("") || `<p class="a-m" style="padding:0 12px">Nothing planned. A good day to leave alone.</p>`}</div><div class="a-f">${P.b("Add", "plus", "data-add")}${dw(s) != null ? c("Open the day", "arrow", "data-dy") : ""}</div>`;
          const dy = $("[data-dy]", pg);
          if (dy) dy.onclick = () => api && api.go("Day", dw(s));
          Z.wire($(".sd3", pg), "rise");
          $("[data-add]", pg).onclick = () => {
            const d = dw(s),
              e = { id: "a" + Math.random(), t: "New block", k: "task", d, s: 1080, e: 1140 };
            if (d != null) SH.push(e);
            else key(s).push(e);
            draw();
            P.event(e, draw);
          };
          $$(".x3", pg).forEach((n) => (n.ondblclick = () => dw(+n.dataset.t) != null && api && api.go("Day", dw(+n.dataset.t))));
        };
        draw();
        P.live(pg, 7000, { part: 20 });
        $$("[data-m]", bar).forEach(
          (b) =>
            (b.onclick = () => {
              m += +b.dataset.m;
              draw();
            }),
        );
        P.drag(pg, ".a-dr", {
          click: (el) => P.event(key(s).sort((a, b) => a.s - b.s)[+el.dataset.e], draw),
          drop: (el, z) => {
            const a = key(s),
              b = key(+z.dataset.drop),
              e = a[+el.dataset.e];
            const dn = (t) => Math.round((t - base) / W),
              from = s,
              tt = +z.dataset.drop,
              put = (x, y) => {
                const p = dn(x),
                  q = dn(y);
                if (p >= 0 && p < 7) SH.splice(SH.indexOf(e), 1);
                else {
                  const k = key(x);
                  k.splice(k.indexOf(e), 1);
                }
                if (q >= 0 && q < 7) {
                  e.d = q;
                  e.id ||= "m" + Math.random();
                  SH.push(e);
                } else key(y).push(e);
              };
            if (from === tt) return;
            put(from, tt);
            draw();
            P.undo(`${e.t}: ${nm(+z.dataset.drop, { weekday: "long", day: "numeric", month: "long" })}`, () => {
              put(tt, from);
              draw();
            });
          },
        });
        $(".gd3", pg).onkeydown = (e) => {
          const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key],
            l = $$(".x3", pg),
            i = l.indexOf(e.target);
          if (d && l[i + d]) {
            e.preventDefault();
            l[i + d].focus();
          }
        };
        return typeof draw === "function" ? draw : 0;
      },
    },
  ]);
})();

;
/* ===== pages/calendar ===== */
/* Calendar, round two. Week for planning with a finder for free time, month for the shape, day for the exact minute. */
(function () {
  const { ic, $, $$, clamp, dur, clock, now } = O,
    { esc, c, g } = P,
    { SH, EV, grid, free, hit, load, NM } = P.cal,
    E = X.E,
    R = K.R,
    TAU = Z.TAU,
    KN = { task: "Task", event: "From a calendar (example)", block: "Protected time", deadline: "Deadline" };
  const dn = (d) => (d === 1 ? "Today" : NM[d]),
    openings = ({ len, a, b, best, we }) => {
      const ops = [],
        sc = (d, t) => 2 - Math.abs(t - 990) / 600 - load(SH, d) / 500 - d * 0.05 - (t % 30 ? 0.3 : 0);
      for (let d = 1; d < 7; d++) {
        if (!we && d > 4) continue;
        free(SH, d, len, a, b).forEach(([p, q]) =>
          (best && p < 720 && q > 600
            ? [
                [p, 600],
                [720, q],
              ]
            : [[p, q]]
          ).forEach(([x, y]) => {
            x = Math.ceil(x / 15) * 15;
            if (y - x < len) return;
            let bt = x,
              v = -9;
            for (let t = x; t <= y - len; t += 15) {
              const k = sc(d, t);
              if (k > v) {
                v = k;
                bt = t;
              }
            }
            ops.push({ d, a: x, b: y, t: bt, v });
          }),
        );
      }
      return ops.sort((x, y) => y.v - x.v);
    };
  const book = (o, title, re, len) => {
    const e = { id: "b" + Math.random(), t: title || "Busy", k: "task", d: o.d, s: o.t, e: o.t + len };
    SH.push(e);
    re(e);
    P.undo(`${e.t}: ${NM[e.d]} ${clock(e.s)}`, () => {
      SH.splice(SH.indexOf(e), 1);
      re();
    });
    return e;
  };
  /* one block of time in the side sheet */
  P.event = (e, re) => {
    let B;
    const ro = e.k === "event",
      set = (o, w) => {
        const old = Object.fromEntries(Object.keys(o).map((k) => [k, e[k]]));
        Object.assign(e, o);
        re();
        dr();
        w &&
          P.undo(`${e.t}: ${w}`, () => {
            Object.assign(e, old);
            re();
          });
      },
      st = (k, by) => c("", by < 0 ? "minus" : "plus", `data-n="${k}" data-by="${by}" aria-label="${k} ${by < 0 ? "earlier" : "later"}"`),
      dr = () => {
        if (!B?.isConnected) return;
        const x = e.d != null && hit(SH, e);
        B.innerHTML = `<p class="a-m">${KN[e.k]}</p><input class="a-t" value="${esc(e.t)}" ${ro ? "readonly" : ""} aria-label="Title" style="font-size:27px;width:calc(100% - 40px)" /><p style="margin-top:-6px">${e.d != null ? `${dn(e.d)}, ` : ""}${clock(e.s)}${e.k === "deadline" ? "" : ` to ${clock(e.e)}, ${dur(e.e - e.s)}`}</p>${x ? `<div class="a-r" style="background:#c9674b26;color:#fff">${ic("warn")}<span>Overlaps ${esc(x.t)}</span>${c("Move it", "", "data-mv")}</div>` : ""}${ro ? `<p>Change this in the calendar it comes from.</p>` : `<div style="display:grid;grid-template-columns:1fr auto auto auto;gap:8px 6px;align-items:center;font-size:16.5px"><span>Starts</span>${st("s", -5)}<b style="font-weight:300;font-size:22px;color:#fff;min-width:64px;text-align:center">${clock(e.s)}</b>${st("s", 5)}<span>Length</span>${st("e", -5)}<b style="font-weight:300;font-size:22px;color:#fff;min-width:64px;text-align:center">${dur(e.e - e.s)}</b>${st("e", 5)}</div><div class="lns">${e.d != null ? P.line("Day", dn(e.d), "d", "calendar") : ""}${P.line("Kind", KN[e.k], "k", "tag")}${P.line("Repeats", e.rep || "Once", "r", "repeat")}${P.line("Reminder", e.rem || "10 minutes before", "m", "bell")}</div>`}<h3>That day</h3><div style="position:relative;height:26px;background:#101113;border-radius:7px">${SH.filter(
          (q) => q.d === e.d && q.k !== "deadline",
        )
          .map(
            (q) =>
              `<i style="position:absolute;top:3px;bottom:3px;border-radius:4px;left:${((q.s - 420) / 960) * 100}%;width:${Math.max(0.8, ((q.e - q.s) / 960) * 100)}%;background:${q === e ? "#ece6db" : "#494a50"}"></i>`,
          )
          .join(
            "",
          )}</div><span class="a-g"></span>${ro ? "" : `<div class="a-f">${P.b("Start now", "focus", 'data-work="Timer started"', "pp")}${c("Delete", "trash", "data-dl")}</div>`}`;
        Z.wire(B);
        $("input", B).onchange = (v) => {
          e.t = v.target.value.trim() || e.t;
          re();
        };
        let h;
        $$("[data-n]", B).forEach((b) => {
          const go = () => {
            const v = +b.dataset.by;
            if (b.dataset.n === "s") {
              e.s = clamp(e.s + v, 0, 1380);
              e.e = e.e + v;
            } else e.e = Math.max(e.s + 5, e.e + v);
            re();
          };
          b.onclick = () => {
            go();
            dr();
            $(`[data-n="${b.dataset.n}"][data-by="${b.dataset.by}"]`, B).focus();
          };
        });
        P.lines(B, {
          d: [D.days.map((_, i) => dn(i)), (i) => set({ d: i }, NM[i])],
          k: [["Task", "Protected time", "Deadline"], (i) => set({ k: ["task", "block", "deadline"][i] })],
          r: [["Once", "Every day", "Every week", "Weekdays"], (_, x) => set({ rep: x })],
          m: [["None", "At the start", "10 minutes before", "1 hour before"], (_, x) => set({ rem: x })],
        });
        const mv = $("[data-mv]", B);
        if (mv)
          mv.onclick = () => {
            const o = openings({ len: e.e - e.s, a: 480, b: 1320, best: 0, we: 1 })[0];
            o && set({ d: o.d, s: o.t, e: o.t + e.e - e.s }, `${NM[o.d]} ${clock(o.t)}`);
          };
        const dl = $("[data-dl]", B);
        if (dl)
          dl.onclick = () => {
            const i = SH.indexOf(e);
            P.unsheet();
            if (i >= 0) SH.splice(i, 1);
            re();
            P.undo(`${e.t} deleted`, () => {
              SH.push(e);
              re();
            });
          };
      };
    P.sheet("", {
      on: (b) => {
        B = b;
        dr();
      },
    });
  };

  /* CA6: finding time opens inside the week, and every free place starts to glow */
  const F = { on: 0, len: 60, a: 540, b: 1260, best: 1, we: 1, s: 0, what: "Coffee with Ola" };
  let ops = [],
    RE,
    OP;
  const week6 = {
    ...P.V["One day wide"],
    n: "Week",
    mid: P.V["One day wide"].mid,
    right: P.b("Find a time", "search", "data-fd", "pp"),
    css:
      P.V["One day wide"].css +
      ` .w2{transition:left .55s cubic-bezier(.2,1,.3,1)} .fd .w2{left:368px} .q6{position:absolute;left:24px;top:6px;bottom:22px;width:330px;padding:24px 20px 16px;display:flex;flex-direction:column;gap:16px;translate:-370px 0;opacity:0;transition:translate .55s cubic-bezier(.2,1,.3,1),opacity .3s;visibility:hidden} .fd .q6{translate:0;opacity:1;visibility:visible} .q6 .ln{display:flex;gap:4px} .q6 .ln .a-c{flex:1;justify-content:center;padding:0} .q6 h2{margin-bottom:-6px} .q6 .a-r em{font-style:normal;width:26px;font-weight:200;font-size:26px;color:#fff} .op6{position:absolute;left:3px;right:3px;border-radius:8px;z-index:7;color:#fff;text-align:left;padding:7px 10px;font-size:15px;transition:background .2s,box-shadow .2s;box-shadow:inset 0 0 0 1px rgba(var(--warm),.16);animation:a-in .5s both;overflow:hidden} .op6>i{position:absolute;inset:2px} .op6 span{position:relative;z-index:2;text-shadow:0 0 5px #17181a,0 0 5px #17181a} .op6:is(:hover,.on){background:rgba(var(--warm),.12);box-shadow:inset 0 0 0 1.5px rgba(var(--warm),.75)} .dy2:not(.op) .op6{padding:4px 0;text-align:center} @media(max-width:1240px){.fd .sd2{display:none!important} .fd .op [data-day]{right:20px}}`,
    html: () =>
      P.V["One day wide"].html() +
      `<aside class="q6 a-sl a-sc"><input class="a-w" value="${F.what}" aria-label="What for" /><div class="ln">${["30m", "1h", "1h 30m", "2h"].map((n, i) => `<button class="a-c" data-i="${i}">${n}</button>`).join("")}</div><h2 class="a-m hr"></h2><div class="s1"></div><div class="s2"></div><div>${P.tog("Keep my best hours", "10:00 to 12:00 stays free", 1)}${P.tog("Weekend too", "", 1)}</div><div class="a-g rk"></div>${P.b("Book it", "check", "data-bk", "pp")}</aside>`,
    run(b, s, api) {
      const q = $(".q6", b);
      $("[data-wk]", s) && 0;
      const paint = (P.find = (pg, o, re, op) => {
        if (pg !== b) return;
        if (re) RE = re;
        if (op) OP = op;
        $$(".op6", b).forEach((n) => n.remove());
        if (!F.on) return;
        ops = openings(F);
        F.s = clamp(F.s, 0, Math.max(0, ops.length - 1));
        $$("[data-day]", b).forEach((z) => {
          const d = +z.dataset.day,
            wide = z.closest(".dy2").classList.contains("op");
          ops.forEach((k, i) => {
            if (k.d !== d) return;
            const n = E(
              "button",
              `op6 ${i === F.s ? "on" : ""}`,
              z,
              `${g("dust", 1, { n: (wide ? 2 : 1) * ((k.b - k.a) / 110), b: i === F.s ? 1 : i < 3 ? 0.75 : 0.35 })}<span>${wide ? `${clock(k.a)} to ${clock(k.b)}` : i < 3 ? i + 1 : ""}</span>`,
            );
            n.style.top = ((k.a - 420) / 960) * 100 + "%";
            n.style.height = ((k.b - k.a) / 960) * 100 + "%";
            n.setAttribute("aria-label", `${NM[d]}, free ${clock(k.a)} to ${clock(k.b)}`);
            n.onclick = (e) => {
              e.stopPropagation();
              F.s = i;
              OP(d);
            };
            n.onpointerdown = (e) => e.stopPropagation();
          });
        });
        $(".hr", q).textContent = `Between ${clock(F.a)} and ${clock(F.b)}`;
        $(".rk", q).innerHTML =
          ops
            .slice(0, 4)
            .map(
              (k, i) =>
                `<button class="a-r" data-o="${i}" aria-pressed="${i === F.s}"><em>${i + 1}</em><span>${dn(k.d)}</span><small>${clock(k.t)} to ${clock(k.t + F.len)}</small></button>`,
            )
            .join("") || `<p>No gap that long. Try a shorter time or more hours.</p>`;
        $$("[data-o]", q).forEach(
          (n) =>
            (n.onclick = () => {
              F.s = +n.dataset.o;
              OP(ops[F.s].d);
            }),
        );
        $("[data-bk]", q).disabled = !ops.length;
        O.reduced && O.kick();
      });
      const d = P.V["One day wide"].run(b, s, api),
        again = () => paint(b, 0);
      P.pick(
        $(".ln", q),
        (i) => {
          F.len = [30, 60, 90, 120][i];
          F.s = 0;
          again();
        },
        1,
      );
      P.sli($(".s1", q), {
        v: (F.a - 480) / 840,
        label: "From",
        say: (v) => clock(480 + Math.round(v * 56) * 15),
        on: (v) => {
          F.a = Math.min(F.b - 60, 480 + Math.round(v * 56) * 15);
          again();
        },
      });
      P.sli($(".s2", q), {
        v: (F.b - 480) / 840,
        label: "Until",
        say: (v) => clock(480 + Math.round(v * 56) * 15),
        on: (v) => {
          F.b = Math.max(F.a + 60, 480 + Math.round(v * 56) * 15);
          again();
        },
      });
      P.togs(q, (t, v) => {
        t === $$(".a-tg", q)[0] ? (F.best = v) : (F.we = v);
        again();
      });
      const bt = $("[data-fd]", s);
      bt.onclick = () => {
        F.on = !F.on;
        b.classList.toggle("fd", !!F.on);
        $("span", bt).textContent = F.on ? "Close the finder" : "Find a time";
        if (F.on) {
          ops = openings(F);
          ops[0] && OP(ops[0].d);
          $("input", q).focus({ preventScroll: true });
        }
        setTimeout(() => d(), 30);
      };
      $("[data-bk]", q).onclick = () => {
        const o = ops[F.s];
        F.on = 0;
        b.classList.remove("fd");
        $("span", bt).textContent = "Find a time";
        book(o, $("input", q).value.trim(), () => d(o.d), F.len);
      };
      return d;
    },
  };

  /* CA7: one surface, three depths. Free time is found by carrying a length over the week */
  const near = (d, m, len) => {
    let r = null;
    free(SH, d, len, 420, 1380).forEach(([a, b]) => {
      const t = clamp(Math.round(m / 15) * 15, Math.ceil(a / 5) * 5, b - len);
      if (r == null || Math.abs(t - m) < Math.abs(r - m)) r = t;
    });
    return r;
  };
  const pucks = () =>
    `<div class="pk7"><span class="a-m">Carry a length into the week</span>${[15, 30, 60, 90, 120].map((l) => `<button class="pu7 a-dr" data-len="${l}" style="width:${54 + l * 0.42}px">${dur(l)}</button>`).join("")}<i class="sp7"></i>${D.tasks
      .filter((t) => t.day == null && t.col !== "Done" && t.col !== "Gone")
      .slice(0, 3)
      .map(
        (t) => `<button class="pu7 a-dr tk" data-len="${t.len}" data-t="${t.id}"><span>${esc(t.title)}</span><small>${dur(t.len)}</small></button>`,
      )
      .join("")}</div>`;
  const PK = ` .pk7{position:absolute;left:24px;right:24px;bottom:18px;height:62px;display:flex;align-items:center;gap:8px} .pk7>span{margin-right:8px;white-space:nowrap} .pu7{min-height:46px;padding:0 14px;border-radius:11px;background:linear-gradient(160deg,#33343a,#25262a);box-shadow:0 8px 14px #0007,inset 0 1px 0 rgba(var(--warm),.2);color:#fff;font-size:15.5px;white-space:nowrap;flex:none;transition:translate .2s} .pu7:hover{translate:0 -2px;background:#3c3d43} .pu7.tk{display:flex;gap:10px;align-items:center;flex:0 1 auto;min-width:0} .pu7.tk span{overflow:hidden;text-overflow:ellipsis} .pu7 small{color:var(--mu);font-size:14px} .sp7{width:1px;height:26px;background:rgba(var(--warm),.14);margin:0 6px} .fr7{position:absolute;left:3px;right:3px;border-radius:9px;box-shadow:inset 0 0 0 1px rgba(var(--warm),.2);pointer-events:none;animation:a-in .35s} .fr7 i{position:absolute;inset:3px} .sn7{position:absolute;left:4px;right:4px;border-radius:9px;background:var(--pp);color:#1b1a18;z-index:8;padding:6px 11px;pointer-events:none;font-size:15px;box-shadow:0 12px 22px #000a} `;
  const carry = (b, re) => {
    const show = (len) =>
        $$("[data-day]", b).forEach((z) => {
          const d = +z.dataset.day;
          if (d < 1 && $$("[data-day]", b).length > 1) return;
          free(SH, d, len, 420, 1380).forEach(([a, q]) => {
            const n = E("div", "fr7", z, g("dust", 1, { n: (q - a) / 80, b: 0.6 }));
            n.style.top = ((a - 420) / 960) * 100 + "%";
            n.style.height = ((q - a) / 960) * 100 + "%";
          });
        }),
      off = () => $$(".fr7,.sn7", b).forEach((n) => n.remove());
    let at = null;
    const calc = (el, z, m) => {
      const r = z.getBoundingClientRect(),
        len = +el.dataset.len;
      return near(+z.dataset.day, 420 + ((m.clientY - r.top) / r.height) * 960 - len / 2, len);
    };
    P.drag(b, ".pu7", {
      over: (el, z, m) => {
        if (!$(".fr7", b)) show(+el.dataset.len);
        $$(".sn7", b).forEach((n) => n.remove());
        at = null;
        if (!z || z.dataset.day == null) return;
        const t = calc(el, z, m);
        if (t == null) return;
        at = { d: +z.dataset.day, t };
        const n = E("div", "sn7", z, `${clock(t)}`);
        n.style.top = ((t - 420) / 960) * 100 + "%";
        n.style.height = `max(24px,${(+el.dataset.len / 960) * 100}%)`;
      },
      drop: (el, z) => {
        if (!at) return;
        const len = +el.dataset.len,
          t = el.dataset.t != null ? D.tasks[+el.dataset.t] : null;
        if (t) t.day = at.d;
        const e = book(at, t ? t.title : "New block", re, len);
        if (!t) P.event(e, re);
      },
      click: (el) => {
        const len = +el.dataset.len,
          o = openings({ len, a: 480, b: 1320, best: 1, we: 1 })[0],
          t = el.dataset.t != null ? D.tasks[+el.dataset.t] : null;
        if (!o) return O.toast("No gap that long this week");
        if (t) t.day = o.d;
        const e = book(o, t ? t.title : "New block", re, len);
        if (!t) P.event(e, re);
      },
    });
    addEventListener("a-end", off);
    addEventListener("pointerup", () => setTimeout(off, 40));
  };
  const HR = [8, 10, 12, 14, 16, 18, 20, 22]
    .map((h) => `<span class="hr1" style="top:${((h * 60 - 420) / 960) * 100}%">${clock(h * 60)}</span>`)
    .join("");
  /* the week: one wide day and thin strips (CA6), the finder on the left, and the line of lengths and waiting tasks below (CA7) */
  const week = {
    ...week6,
    css:
      week6.css +
      PK +
      " .w2{bottom:94px!important} .pk7{transition:left .55s cubic-bezier(.2,1,.3,1)} .fd .pk7{left:368px} .fd .pk7 :is(.tk,.sp7){display:none} .dy2:not(.op) .sn7{padding:4px 0;text-align:center;font-size:14px} .dy2:not(.op) .fr7{left:8px;right:8px}",
    html: () => week6.html() + `<div class="pw"></div>`,
    run(b, s, api) {
      const d = week6.run(b, s, api),
        pw = $(".pw", b),
        re = () => {
          d();
          pw.innerHTML = pucks();
        };
      $$("[data-day]", b).forEach((z) => (z.dataset.drop = z.dataset.day));
      pw.innerHTML = pucks();
      carry(b, re);
      return (a) => {
        d(a);
        pw.innerHTML = pucks();
      };
    },
  };
  const day7 = {
    n: "Day",
    left: `<div class="a-f">${c("", "left", 'data-p="-1" aria-label="Day before"')}<h1 class="a-t dn" style="min-width:230px;text-align:center"></h1>${c("", "right", 'data-p="1" aria-label="Next day"')}</div>`,
    right: `<span class="a-m ld"></span>`,
    css: `${EV}${PK} .cl{position:absolute;left:84px;width:calc(46% - 84px);top:4px;bottom:96px;border-radius:14px;background:linear-gradient(165deg,#232427,#191a1d);box-shadow:0 14px 26px #0008,inset 0 1px 0 rgba(var(--warm),.12)} .hrs{position:absolute;left:24px;top:4px;bottom:96px;width:52px} .cl .e0{font-size:17px;left:8px;right:8px} .e0.hv{background:#4a4b52} .dl{position:absolute;left:48%;right:24px;top:0;bottom:90px;touch-action:none} .hb{position:absolute;left:48%;right:24px;top:0;bottom:90px;display:grid;place-content:center;justify-items:center;text-align:center;pointer-events:none;gap:5px} .hb b{font-weight:200;font-size:66px;letter-spacing:-.05em;color:#fff;line-height:1} .hb h2{font-weight:300;font-size:22px;color:var(--hi)} .hb .nx{display:grid;gap:2px;margin-top:12px;color:var(--mu)} .hl{position:absolute;color:var(--mu);font-size:15px;translate:-50% -50%}`,
    html: () =>
      `<div class="hrs">${HR}</div><div class="cl" data-day="1" data-drop="1"></div><div class="dl"></div><div class="hb"></div><div class="pw"></div>`,
    run(b, s) {
      let o = 1,
        hv = null,
        dr = null;
      const cl = $(".cl", b),
        dl = $(".dl", b),
        G = () => ({ x: dl.clientWidth / 2, y: dl.clientHeight / 2, r: Math.min(dl.clientWidth, dl.clientHeight) * 0.42 }),
        A = (m) => (m / 1440) * TAU - TAU / 4,
        day = () => SH.filter((e) => e.d === o && e.k !== "deadline");
      const hub = () => {
          const e = SH.find((q) => q.id === hv),
            f = free(SH, o, 15),
            nx = day()
              .filter((q) => o !== 1 || q.s >= now)
              .sort((a, q) => a.s - q.s)[0];
          $(".hb", b).innerHTML = e
            ? `<h2>${esc(e.t)}</h2><b>${clock(e.s)}</b><span class="a-m">to ${clock(e.e)}, ${dur(e.e - e.s)}</span>`
            : `<h2>${load(SH, o) ? "Planned" : "Nothing planned"}</h2><b>${load(SH, o) ? dur(load(SH, o)) : "free"}</b><div class="nx">${nx ? `<span>Next: ${esc(nx.t)}, ${clock(nx.s)}</span>` : ""}<span>${dur(f.reduce((a, q) => a + q[1] - q[0], 0))} still open</span></div>`;
          $$(".cl .e0", b).forEach((n) => n.classList.toggle("hv", n.dataset.id === hv));
        },
        re = () => {
          cl.dataset.day = cl.dataset.drop = o;
          T.draw();
          $(".dn", s).textContent = `${NM[o]}, ${21 + o} December`;
          $(".ld", s).textContent = o === 1 ? "The orange mark is now" : "";
          $(".pw", b).innerHTML = pucks();
          hub();
          O.reduced && O.kick();
        },
        T = grid(b, SH, {
          cols: () => [cl],
          on: (e) => {
            hub();
            e && e.t && P.event(e, re);
          },
        });
      Z.g(dl, 6800, () => [0, 0, 0], {
        k: 6,
        part: 22,
        mod: (i, q) => {
          const { x, y, r } = G(),
            l = day(),
            a = R(i, 1),
            e = R(i, 2),
            k = i % 4 && l.length ? l[Math.floor(R(i, 3) * l.length)] : null,
            m = k ? k.s + a * (k.e - k.s) : a * 1440,
            f = k ? (k.k === "event" ? 0.92 + e * 0.05 : 0.82 + e * 0.17) : 1;
          q.x = x + Math.cos(A(m)) * r * f;
          q.y = y + Math.sin(A(m)) * r * f;
          q.b = k ? (k.id === hv ? 1 : hv ? 0.35 : 0.68) : 0.32;
          q.e = 0;
          if (o === 1 && Math.abs(m - now) < 5) {
            q.e = 1;
            q.b = 1;
          }
        },
      });
      const lab = () => {
        $$(".hl", dl).forEach((n) => n.remove());
        const q = G();
        [0, 6, 12, 18].forEach((h) => {
          const n = E("span", "hl", dl, clock(h * 60));
          n.style.left = q.x + Math.cos(A(h * 60)) * (q.r + 26) + "px";
          n.style.top = q.y + Math.sin(A(h * 60)) * (q.r + 20) + "px";
        });
      };
      new ResizeObserver(lab).observe(dl);
      const mm = (e) => {
        const z = dl.getBoundingClientRect(),
          q = G(),
          x = e.clientX - z.left - q.x,
          y = e.clientY - z.top - q.y;
        return [(((Math.atan2(y, x) + TAU / 4) / TAU + 1) % 1) * 1440, Math.hypot(x, y) / q.r];
      };
      dl.onpointermove = (e) => {
        const [m, r] = mm(e);
        if (dr) {
          let k = m - dr.m;
          if (k > 720) k -= 1440;
          if (k < -720) k += 1440;
          const l = dr.o.e - dr.o.s;
          dr.e.s = clamp(Math.round((dr.o.s + k) / 5) * 5, 0, 1440 - l);
          dr.e.e = dr.e.s + l;
          dr.v = 1;
          T.draw();
          return hub();
        }
        const h = r > 0.7 && r < 1.1 && day().find((q) => m >= q.s - 6 && m <= q.e + 6);
        const id = h ? h.id : null;
        dl.style.cursor = h ? (h.k === "event" ? "pointer" : "grab") : "";
        if (id !== hv) {
          hv = id;
          hub();
        }
      };
      dl.onpointerdown = (e) => {
        const q = SH.find((k) => k.id === hv);
        if (!q) return;
        if (q.k === "event") return P.event(q, re);
        dr = { e: q, m: mm(e)[0], o: { ...q } };
        dl.setPointerCapture(e.pointerId);
      };
      dl.onpointerup = () => {
        if (!dr) return;
        const { e, o: old, v } = dr;
        dr = null;
        if (!v) return P.event(e, re);
        if (e.s !== old.s)
          P.undo(`${e.t}: ${clock(e.s)}`, () => {
            Object.assign(e, old);
            re();
          });
      };
      dl.onpointerleave = () => {
        if (!dr) {
          hv = null;
          hub();
        }
      };
      b.addEventListener("pointerover", (e) => {
        const n = e.target.closest(".cl .e0");
        if (n && !dr) {
          hv = n.dataset.id;
          hub();
        }
      });
      b.addEventListener("pointerout", (e) => {
        if (e.target.closest(".cl .e0") && !dr) {
          hv = null;
          hub();
        }
      });
      const go = (d) => {
        o = clamp(d, 0, 6);
        re();
      };
      $$("[data-p]", s).forEach((n) => (n.onclick = () => go(o + +n.dataset.p)));
      carry(b, re);
      P.live(b, 1600);
      go(1);
      return (a) => go(a ?? o);
    },
  };
  const month = { ...P.V["Month and day"], n: "Month" };
  P.set("calendar", [
    {
      name: "Calendar",
      tip: "Press Find a time, choose a length, then click a glowing place. Or drag a length from the bottom line onto a day, or click it to use the best place. Click any block for its details.",
      run(pg, bar) {
        P.tabs(pg, bar, [week, month, day7]);
      },
    },
  ]);
})();

;
/* ===== views/projects ===== */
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

;
/* ===== pages/projects ===== */
/* Projects, round two. All of them, one of them, the year, and what they are for. */
(function () {
  const { ic, $, $$, clamp, dur } = O,
    { esc, c, g } = P,
    E = X.E,
    { J, eur, date, tk, nt } = P.J,
    GO = { core: 0, Velvet: 2, College: null, Agent: 0, IBPA: null };
  /* every task stands under one milestone of its project */
  const AT = { 0: 3, 3: 0, 4: 1, 5: 2, 6: 0, 7: 2, 8: 1, 9: 2, 10: 2, 11: 0, 15: 1 };
  D.tasks.forEach((t) => (t.ms = AT[t.id] ?? 0));
  const HI = [
    ["Today", "Tide view finished"],
    ["Yesterday", "Two notes linked"],
    ["19 Dec", "Milestone moved by three days"],
    ["16 Dec", "Diagrams done"],
  ];
  [
    ["Search inside the capture", 45, 2],
    ["Paste an image into a note", 60, 2],
    ["Read a receipt into Money", 90, 2],
    ["Write the release notes", 30, 3],
    ["Try it on the second screen", 45, 3],
  ].forEach(([title, len, ms], i) =>
    D.tasks.push({
      id: D.tasks.length,
      title,
      project: "core",
      col: "Planned",
      day: i < 2 ? 2 + i : null,
      len,
      ms,
      imp: 0.5,
      urg: 0.3,
      deps: [],
      sub: [0, 0],
      took: 0,
    }),
  );
  const live = (p) => tk(p.name).filter((t) => t.col !== "Gone"),
    next = (p) =>
      live(p)
        .filter((t) => t.col !== "Done")
        .sort((a, b) => b.urg + b.imp - a.urg - a.imp)[0];
  const sheet = (t, re) => {
    let B;
    const set = (o) => {
        Object.assign(t, o);
        re();
        dr();
      },
      dr = () => {
        B.innerHTML = `<p class="a-m">${t.project}, ${J.find((p) => p.name === t.project)?.ms[t.ms]?.[0] || ""}</p><input class="a-t" value="${esc(t.title)}" aria-label="Title" style="font-size:26px;width:calc(100% - 40px)" /><div class="lns">${P.line("Stage", t.col, "c", "cols")}${P.line("Milestone", J.find((p) => p.name === t.project).ms[t.ms]?.[0] || "None", "m", "flag")}${P.line("Length", dur(t.len), "l", "clock")}${P.line("Day", t.day == null ? "No day yet" : D.days[t.day], "d", "calendar")}</div>${t.sub[1] ? `<h3>${t.sub[0]} of ${t.sub[1]} parts</h3>${g("fill", t.sub[0] / t.sub[1], { n: 2, st: "height:24px" })}` : ""}<span class="a-g"></span><div class="a-f">${P.b("Start", "focus", 'data-work="Timer started"', "pp")}<a class="a-c" href="tasking.html" style="text-decoration:none">${ic("tasks")}Open in Tasking</a></div>`;
        Z.wire(B);
        $("input", B).onchange = (e) => set({ title: e.target.value.trim() || t.title });
        P.lines(B, {
          c: [D.cols, (_, x) => set({ col: x })],
          m: [J.find((p) => p.name === t.project).ms.map((m) => m[0]), (i) => set({ ms: i })],
          l: [["15m", "30m", "45m", "1h", "1h 30m", "2h", "3h"], (i) => set({ len: [15, 30, 45, 60, 90, 120, 180][i] })],
          d: [D.days, (i) => set({ day: i })],
        });
      };
    P.sheet("", {
      on: (b) => {
        B = b;
        dr();
      },
    });
  };
  const row = (t) =>
    `<div class="a-r tk0" tabindex="0" role="button" data-t="${t.id}" ${t.col === "Done" ? 'style="opacity:.5"' : ""}>${ic(t.col === "Done" ? "check" : "circle")}<span>${esc(t.title)}</span><small>${t.col === "Done" ? `took ${dur(t.took || t.len)}` : `${t.day == null ? "no day" : D.days[t.day]}, ${dur(t.len)}`}</small></div>`;
  const rows = (root, re) =>
    $$(".tk0", root).forEach((e) => {
      const t = D.tasks[+e.dataset.t],
        fin = () => {
          const o = t.col;
          t.col = "Done";
          t.took = t.took || t.len;
          re();
          P.undo(`${t.title} is done`, () => {
            t.col = o;
            re();
          });
        };
      e.style.position = "relative";
      if (t.col !== "Done") P.holdrow(e, fin);
      e.onclick = () => {
        if (e.held) return;
        sheet(t, re);
      };
      e.onkeydown = (k) => {
        if (k.key === "Enter") sheet(t, re);
        if (k.key === " " && t.col !== "Done") {
          k.preventDefault();
          fin();
        }
      };
    });
  const adder = (root, p, ms, re) => {
    const i = $(".ad0", root);
    i.onkeydown = (e) => {
      if (e.key !== "Enter" || !i.value.trim()) return;
      const m = i.value.match(/(\d+)\s?(m|h)\b/),
        t = {
          id: D.tasks.length,
          title: i.value.replace(m?.[0] || "", "").trim(),
          project: p.name,
          col: "Planned",
          day: null,
          len: m ? +m[1] * (m[2] === "h" ? 60 : 1) : 30,
          imp: 0.5,
          urg: 0.4,
          deps: [],
          sub: [0, 0],
          took: 0,
          ms: ms(),
        };
      D.tasks.push(t);
      re();
      $(".ad0", root)?.focus();
      P.undo(`${t.title} added`, () => {
        t.col = "Gone";
        t.project = "-";
        re();
      });
    };
  };
  const side = (p, k) =>
    k === 0
      ? `${nt[p.name].map((i) => `<a class="a-r" href="notes.html">${ic("notes")}<span>${esc(D.notes[i].title)}</span><small>${D.notes[i].type}</small></a>`).join("")}${p.name === "Velvet" ? `<div class="a-r">${ic("file")}<span>Invoice_Velvet_12.pdf</span><small>€480</small></div>` : ""}${p.name === "Agent" ? `<a class="a-r" href="drawing.html">${ic("draw")}<span>The agent loop</span><small>Drawing</small></a>` : ""}${!nt[p.name].length && p.name !== "Velvet" ? `<p class="a-m" style="padding:10px 14px">Nothing linked yet. A note that mentions ${p.name} appears here.</p>` : ""}`
      : k === 1
        ? `<p class="bg0">${p.hours}h</p><p class="a-m" style="padding:0 14px">this month, last 22 days</p>${g("path", 1, { p: [...Array(22)].map((_, i) => (0.12 + O.jitter(i, p.id) * 0.8 * (i % 7 > 4 ? 0.3 : 1)).toFixed(2)).join(), n: 3, st: "height:150px;margin:14px" })}<div class="a-r"><span>Usual day</span><small>${dur(Math.round((p.hours * 60) / 22 / 5) * 5)}</small></div>`
        : k === 2
          ? `<p class="bg0">${eur(p.spent)}</p><p class="a-m" style="padding:0 14px 12px">spent so far</p>${p.name === "Velvet" ? `<div class="a-r"><span>Invoice 12, came in</span><small>€480</small></div>` : ""}<div class="a-r"><span>Limit</span><small>${eur(Math.max(20000, p.spent * 2))}</small></div>`
          : HI.map(([d, t]) => `<div class="a-r"><small style="min-width:76px">${d}</small><span>${t}</span></div>`).join("");
  E(
    "style",
    "",
    document.head,
    `.bg0{padding:6px 14px 0;font-weight:200;font-size:46px;letter-spacing:-.045em;color:#fff;line-height:1.1} .a-r.tk0{cursor:pointer;touch-action:pan-y;user-select:none}`,
  );

  /* PR6: the road leads, everything below belongs to the chosen stretch of it */

  const yv = P.V["The year ahead"],
    year = {
      ...yv,
      n: "Year",
      css: yv.css + ` .ln2>b{cursor:pointer;transition:color .2s} .ln2>b:hover{color:#fff}`,
      run(b, s, api) {
        const r = yv.run(b, s, api);
        b.addEventListener("click", (e) => {
          const l = e.target.closest(".ln2>b"),
            i = l && $$(".ln2", b).indexOf(l.parentNode);
          if (l) i < J.length ? P.J.go(J[i]) : api.go("Goals");
        });
        return r;
      },
    },
    goals = { ...P.V["Why am I doing this"], n: "Goals", mid: "" };

  /* PR7: the project opens where it stands */
  const rooms = {
    n: "Overview",
    css: `.w7{position:absolute;inset:4px 24px 20px;display:flex;gap:9px;overflow:hidden} .j7{position:relative;flex:1 1 0;min-width:0;border-radius:15px;overflow:hidden;background:linear-gradient(165deg,rgba(var(--warm),.08),rgba(var(--warm),.025));box-shadow:inset 0 1px 0 rgba(var(--warm),.12);transition:flex .6s cubic-bezier(.2,1,.3,1),background .3s} .w7.on .j7{flex:0 0 64px} .w7.on .j7.op{flex:1 1 0;background:linear-gradient(165deg,#242528,#1a1b1d);box-shadow:0 16px 30px #0008,inset 0 1px 0 rgba(var(--warm),.14)} .j7>.hit7{position:absolute;inset:0;width:100%;text-align:left;z-index:3} .j7:not(.op):hover{background:linear-gradient(165deg,rgba(var(--warm),.13),rgba(var(--warm),.05))} .j7>i{position:absolute;inset:0;transition:opacity .3s} .hit7 .big7{position:absolute;left:24px;right:14px;top:22px;transition:opacity .25s} .hit7 .big7 b{display:block;font-weight:250;font-size:29px;letter-spacing:-.03em;color:#fff} .hit7 .big7 span{color:var(--tx);font-size:15.5px;display:block;margin-top:4px} .hit7 .pc7{position:absolute;left:24px;bottom:22px;right:14px;color:var(--tx);font-size:15.5px;transition:opacity .25s} .hit7 .pc7 b{display:block;font-weight:200;font-size:50px;letter-spacing:-.05em;color:#fff;line-height:1} .hit7 .nr7{position:absolute;inset:0;writing-mode:vertical-rl;display:flex;align-items:center;padding:24px 0;font-size:19px;font-weight:300;color:var(--hi);opacity:0;transition:opacity .25s} .hit7 .nr7 span{margin:0 auto} .w7.on .j7 :is(.big7,.pc7){opacity:0} .w7.on .j7:not(.op) .nr7{opacity:1;transition-delay:.2s} .j7.op>.hit7{display:none} .j7.op>i{visibility:hidden} .in7{position:absolute;inset:0;padding:26px 30px 18px;display:grid;grid-template-columns:minmax(0,1.5fr) minmax(270px,1fr);grid-template-rows:auto 1fr;gap:16px 30px;min-width:760px;animation:a-in .5s .18s both cubic-bezier(.2,1,.3,1)} .in7 header{grid-column:1/3;display:flex;gap:20px;align-items:flex-end} .in7 .rv7{position:relative;padding-left:44px} .in7 .rv7>i{position:absolute;left:10px;top:12px;bottom:16px;width:18px} .sg7{position:relative;padding-bottom:14px} .sg7::before{content:"";position:absolute;left:-34px;top:17px;width:18px;height:18px;border-radius:50%;background:#1d1e21;box-shadow:inset 0 0 0 2px var(--pp),0 0 0 6px #202124} .sg7.dn::before{background:var(--pp)} .sg7>button{width:100%;min-height:50px;display:flex;align-items:baseline;gap:12px;text-align:left;font-size:20px;font-weight:300;color:#fff;padding:10px 10px 0;border-radius:9px} .sg7>button:hover{background:rgba(var(--warm),.05)} .sg7>button small{color:var(--mu);font-size:15px;flex:1} .sg7 .a-w{margin-top:4px} .sg7.cl>div{display:none} .fc7{display:flex;flex-direction:column;gap:10px;min-height:0} .fc7 .a-sc{flex:1} .srv7{display:block;padding:14px 16px;border-radius:12px;background:#121315;box-shadow:inset 2px 3px 9px #0008;color:var(--mu);font-size:15.5px;text-align:left;transition:background .2s} .srv7:hover{background:#191a1c} .srv7 b{display:block;font-weight:400;color:#fff;font-size:17.5px;margin-top:2px} .srv7 i{height:12px;margin-top:8px}`,
    html: `<div class="w7"></div>`,
    run(b, _, api) {
      let s = null,
        sd = 0;
      const w = $(".w7", b),
        cl = new Set();
      const draw = () => {
          w.classList.toggle("on", s != null);
          if (!w.children.length || w.dataset.n != J.length) {
            w.dataset.n = J.length;
            w.innerHTML = J.map(
              (p, i) =>
                `<section class="j7" data-i="${i}">${g("vess", p.p * 0.92, { n: 1.2 + p.hours / 9, b: 0.5 })}<button class="hit7" aria-label="Open ${p.name}"><span class="big7"><b>${p.name}</b><span>${p.what}</span><span style="margin-top:16px;color:#fff">Next: ${esc(next(p)?.title || "nothing")}</span></span><span class="pc7"><b>${Math.round(p.p * 100)}%</b>${p.left} days left. ${p.state}</span><span class="nr7"><span>${p.name}</span></span></button></section>`,
            ).join("");
            $$(".j7", w).forEach(
              (e, i) =>
                ($(".hit7", e).onclick = () => {
                  s = i;
                  draw();
                }),
            );
          }
          $$(".j7", w).forEach((e, i) => {
            e.classList.toggle("op", i === s);
            const x = $(".in7", e);
            if (i !== s) return x && x.remove();
            inside(e, J[i]);
          });
          O.reduced && O.kick();
        },
        inside = (e, p) => {
          let x = $(".in7", e);
          const y = x ? $(".rv7", x).scrollTop : 0,
            old = !!x;
          if (!x) x = E("div", "in7", e);
          const now = p.ms.findIndex((m) => !m[2]);
          x.innerHTML = `<header><div class="a-g"><p class="a-m">${p.what}. ${Math.round(p.p * 100)}% done, ${p.left} days left</p><h1 class="a-h">${p.name}</h1></div>${next(p) ? P.b("Start the next step", "focus", 'data-work="Timer started"', "pp") : ""}${c("", "x", 'data-x aria-label="Back to all projects"')}</header><div class="rv7 a-sc">${g("fill", 0, { n: 0.01 })}${p.ms
            .map((m, i) => {
              const l = live(p).filter((t) => t.ms === i),
                shut = m[2] ? !cl.has(p.name + i) : cl.has(p.name + i);
              return `<section class="sg7 ${m[2] ? "dn" : ""} ${shut ? "cl" : ""}"><button data-g2="${i}" aria-expanded="${!shut}">${m[0]}<small>${m[2] ? "done" : date(m[1] * 365)}${l.length ? `, ${l.filter((t) => t.col !== "Done").length} open` : ""}</small></button><div>${l.map(row).join("")}${i === now ? `<input class="a-w ad0" placeholder="Add a step to ${m[0].toLowerCase()}" aria-label="Add a step" />` : ""}</div></section>`;
            })
            .join(
              "",
            )}</div><aside class="fc7">${GO[p.name] != null ? `<button class="srv7" data-go>Serves the goal<b>${D.goals[GO[p.name]].name}</b>${g("fill", D.goals[GO[p.name]].p, { n: 0.8 })}</button>` : ""}${P.seg(["Notes", "Time", "Money", "History"])}<div class="a-sc sx7"></div></aside>`;
          if (old) x.style.animation = "none";
          Z.wire(x);
          $(".rv7", x).scrollTop = y;
          $("[data-x]", x).onclick = () => {
            s = null;
            draw();
          };
          const gb = $("[data-go]", x);
          if (gb) gb.onclick = () => api.go("Goals");
          $$("[data-g2]", x).forEach(
            (q) =>
              (q.onclick = () => {
                const k = p.name + q.dataset.g2;
                cl.has(k) ? cl.delete(k) : cl.add(k);
                q.parentNode.classList.toggle("cl");
                q.setAttribute("aria-expanded", !q.parentNode.classList.contains("cl"));
                O.reduced && O.kick();
              }),
          );
          const re = () => {
            inside(e, p);
            O.reduced && O.kick();
          };
          rows(x, re);
          $(".ad0", x) && adder(x, p, () => now, re);
          const inn = () => ($(".sx7", x).innerHTML = side(p, sd));
          P.sw(
            $(".fc7 .a-sw", x),
            (i) => {
              sd = i;
              inn();
            },
            sd,
          );
          inn();
        };
      P.J.go = (p) => {
        api.cur !== 0 && api.go("Overview");
        s = J.indexOf(p);
        draw();
      };
      P.live(b, 7600, {
        part: 20,
        top: 1,
        links: () => {
          const l = $$(".op .sg7", w);
          return l
            .slice(1)
            .map((e, i) => [$("button", l[i]), $("button", e), 0, 0])
            .filter(() => false);
        },
      });
      addEventListener("keydown", (e) => {
        if (b.closest("[hidden]") || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
        if (e.key === "Escape" && s != null && !P.unsheet) {
          s = null;
          draw();
        }
        if (s != null && /^Arrow(Left|Right)$/.test(e.key) && !e.target.closest("[role=slider]")) {
          s = clamp(s + (e.key === "ArrowRight" ? 1 : -1), 0, J.length - 1);
          draw();
        }
      });
      const q = RQ().get("p");
      if (q != null) s = +q;
      draw();
      return draw;
    },
  };
  P.set("projects", [
    {
      name: "Opens where it stands",
      why: "No page change. The project you press takes the space, the others stay as spines beside it, and its tasks hang along the road from top to bottom.",
      tip: "Click a project, then a spine to swap. Left and right arrows walk through them. Click a milestone to fold it.",
      run(pg, bar) {
        P.tabs(pg, bar, [rooms, year, goals]);
      },
    },
  ]);
})();

;
/* ===== views/drawing ===== */
/* Drawing: one small working drawing engine, dressed in five ways. Every stroke stays an object that can be picked, recoloured, moved and exported. */
(function () {
  const { ic, $, $$, clamp } = O,
    { esc, c } = P,
    E = X.E,
    NS = "http://www.w3.org/2000/svg",
    INK = [
      ["Paper", "#ece6db"],
      ["Ash", "#8f8b84"],
      ["Sand", "#c9b28a"],
      ["Rust", "#c9674b"],
      ["Moss", "#93a184"],
      ["Steel", "#8a9ab0"],
    ],
    W = [2, 4, 8, 16],
    TOOLS = [
      ["pick", "Select", "point", "V"],
      ["pen", "Pen", "pen", "P"],
      ["line", "Line", "line1", "L"],
      ["arrow", "Arrow", "shaft", "A"],
      ["box", "Box", "box", "B"],
      ["oval", "Oval", "oval", "O"],
      ["text", "Text", "type", "T"],
      ["erase", "Eraser", "erase", "E"],
    ];
  /* sample drawings, 1000 x 620 */
  const curve = (f, a, b, n = 60) =>
      [...Array(n + 1)].map((_, i) => {
        const x = a + ((b - a) * i) / n;
        return [x, f(x), 0.35 + 0.5 * Math.sin((i / n) * Math.PI)];
      }),
    bell = (m, s, h) => (x) => 500 - h * Math.exp(-((x - m) ** 2) / (2 * s * s)),
    wob = (l, k) => l.map(([x, y, p], i) => [x + (O.jitter(i, k) - 0.5) * 1.4, y + (O.jitter(i, k + 5) - 0.5) * 1.8, p]);
  const it = (t, layer, col, w, o) => ({ t, layer, col, w, ...o }),
    DOCS = [
      [
        "Sampling error",
        "Law of large numbers",
        () => [
          it("line", 1, 1, 2, {
            pts: [
              [110, 500],
              [900, 500],
            ],
          }),
          it("pen", 0, 1, 4, { pts: wob(curve(bell(500, 165, 170), 130, 880), 2) }),
          it("pen", 0, 0, 5, { pts: wob(curve(bell(500, 66, 350), 270, 730), 3) }),
          ...[
            [430, 474],
            [462, 481],
            [489, 470],
            [508, 483],
            [531, 472],
            [559, 480],
            [595, 476],
          ].map(([x, y], i) =>
            it("oval", 1, 2, 2, {
              pts: [
                [x - 6, y - 6],
                [x + 6, y + 6],
              ],
            }),
          ),
          it("line", 1, 2, 2, {
            pts: [
              [500, 128],
              [500, 530],
            ],
          }),
          it("arrow", 1, 3, 2, {
            pts: [
              [760, 210],
              [590, 270],
            ],
          }),
          it("text", 2, 3, 2, { pts: [[772, 206]], text: "many samples" }),
          it("arrow", 1, 1, 2, {
            pts: [
              [196, 300],
              [330, 398],
            ],
          }),
          it("text", 2, 1, 2, { pts: [[110, 286]], text: "few samples" }),
          it("text", 2, 2, 2, { pts: [[478, 562]], text: "mean" }),
        ],
      ],
      [
        "Two peaks",
        "Focus has a tide",
        () => [
          it("line", 1, 1, 2, {
            pts: [
              [100, 500],
              [910, 500],
            ],
          }),
          it("pen", 0, 0, 5, {
            pts: wob(
              curve((x) => 490 - 300 * Math.exp(-((x - 340) ** 2) / 9000) - 210 * Math.exp(-((x - 690) ** 2) / 7000), 120, 890, 90),
              5,
            ),
          }),
          it("text", 2, 2, 2, { pts: [[300, 150]], text: "10:30" }),
          it("text", 2, 2, 2, { pts: [[652, 240]], text: "17:20" }),
          it("box", 1, 3, 2, {
            pts: [
              [262, 180],
              [420, 500],
            ],
          }),
          it("text", 2, 3, 2, { pts: [[272, 546]], text: "protect this" }),
        ],
      ],
      [
        "Unit circle",
        "Statistics",
        () => [
          it("line", 1, 1, 2, {
            pts: [
              [200, 310],
              [800, 310],
            ],
          }),
          it("line", 1, 1, 2, {
            pts: [
              [500, 50],
              [500, 570],
            ],
          }),
          it("oval", 1, 0, 4, {
            pts: [
              [290, 100],
              [710, 520],
            ],
          }),
          it("arrow", 1, 2, 4, {
            pts: [
              [500, 310],
              [648, 161],
            ],
          }),
          it("line", 1, 3, 4, {
            pts: [
              [648, 161],
              [648, 310],
            ],
          }),
          it("text", 2, 2, 2, { pts: [[548, 212]], text: "1" }),
          it("text", 2, 3, 2, { pts: [[664, 246]], text: "sin a" }),
          it("text", 2, 1, 2, { pts: [[558, 346]], text: "cos a" }),
        ],
      ],
      [
        "The agent loop",
        "Rules for the agent",
        () =>
          [
            ["ask", 120, 240],
            ["look", 390, 240],
            ["propose", 660, 240],
          ]
            .flatMap(([t, x, y], i) => [
              it("box", 1, i === 2 ? 2 : 0, 4, {
                pts: [
                  [x, y],
                  [x + 190, y + 110],
                ],
              }),
              it("text", 2, i === 2 ? 2 : 0, 2, { pts: [[x + (i === 2 ? 38 : 62), y + 65]], text: t }),
            ])
            .concat([
              it("arrow", 1, 1, 2, {
                pts: [
                  [316, 295],
                  [384, 295],
                ],
              }),
              it("arrow", 1, 1, 2, {
                pts: [
                  [586, 295],
                  [654, 295],
                ],
              }),
              it("pen", 0, 3, 4, {
                pts: wob(
                  curve((x) => 366 + 130 * Math.sin(((x - 215) / 540) * Math.PI), 215, 755),
                  8,
                ),
              }),
              it("text", 2, 3, 2, { pts: [[410, 540]], text: "you decide" }),
            ]),
      ],
      [
        "Room by the window",
        "Life",
        () => [
          it("box", 1, 0, 4, {
            pts: [
              [180, 110],
              [820, 510],
            ],
          }),
          it("line", 1, 2, 8, {
            pts: [
              [380, 110],
              [620, 110],
            ],
          }),
          it("box", 1, 1, 4, {
            pts: [
              [400, 150],
              [600, 240],
            ],
          }),
          it("oval", 1, 1, 4, {
            pts: [
              [470, 262],
              [530, 322],
            ],
          }),
          it("box", 1, 1, 4, {
            pts: [
              [210, 350],
              [400, 480],
            ],
          }),
          it("text", 2, 1, 2, { pts: [[452, 205]], text: "desk" }),
          it("text", 2, 1, 2, { pts: [[274, 424]], text: "bed" }),
          it("pen", 0, 3, 4, {
            pts: wob(
              curve((x) => 440 - (x - 560) * 0.5 + 24 * Math.sin(x / 20), 560, 760),
              4,
            ),
          }),
        ],
      ],
      [
        "Grain study",
        "Grain and light",
        () =>
          [...Array(9)].flatMap((_, k) => [
            it("pen", 0, k % 3 ? 1 : 0, 2 + (k % 4) * 2, {
              pts: wob(
                curve((x) => 140 + k * 42 + 34 * Math.sin(x / (60 + k * 9) + k), 150, 850),
                k,
              ),
            }),
          ]),
      ],
    ];
  const outline = (pts, w) => {
    if (pts.length < 2) {
      const [x, y] = pts[0];
      return `M${x - w / 2} ${y}a${w / 2} ${w / 2} 0 1 0 ${w} 0a${w / 2} ${w / 2} 0 1 0 ${-w} 0Z`;
    }
    const L = [],
      R = [];
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)],
        b = pts[Math.min(pts.length - 1, i + 1)],
        d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        r = (w * (0.35 + (p[2] ?? 0.5))) / 2,
        nx = (-(b[1] - a[1]) / d) * r,
        ny = ((b[0] - a[0]) / d) * r;
      L.push([p[0] + nx, p[1] + ny]);
      R.push([p[0] - nx, p[1] - ny]);
    });
    const q = (l) =>
      l
        .map((p, i) =>
          i
            ? `Q${l[i - 1][0].toFixed(1)} ${l[i - 1][1].toFixed(1)} ${((l[i - 1][0] + p[0]) / 2).toFixed(1)} ${((l[i - 1][1] + p[1]) / 2).toFixed(1)}`
            : "",
        )
        .join("");
    R.reverse();
    return `M${L[0][0].toFixed(1)} ${L[0][1].toFixed(1)}${q(L)}L${R[0][0].toFixed(1)} ${R[0][1].toFixed(1)}${q(R)}Z`;
  };
  const shape = (o) => {
    const k = INK[o.col][1],
      [a, b = a] = o.pts,
      x = Math.min(a[0], b[0]),
      y = Math.min(a[1], b[1]),
      w = Math.abs(a[0] - b[0]),
      h = Math.abs(a[1] - b[1]),
      S = `fill="none" stroke="${k}" stroke-width="${o.w}" stroke-linecap="round" stroke-linejoin="round"`;
    if (o.t === "pen") return `<path d="${outline(o.pts, o.w)}" fill="${k}"/>`;
    if (o.t === "line") return `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" ${S}/>`;
    if (o.t === "arrow") {
      const d = Math.atan2(b[1] - a[1], b[0] - a[0]),
        l = 12 + o.w * 2;
      return `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}M${b[0] - Math.cos(d - 0.5) * l} ${b[1] - Math.sin(d - 0.5) * l}L${b[0]} ${b[1]}L${b[0] - Math.cos(d + 0.5) * l} ${b[1] - Math.sin(d + 0.5) * l}" ${S}/>`;
    }
    if (o.t === "box") return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" ${S}/>`;
    if (o.t === "oval") return `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w / 2}" ry="${h / 2}" ${S}/>`;
    return `<text x="${a[0]}" y="${a[1]}" fill="${k}" font-family="Outfit" font-size="${18 + o.w * 3}" font-weight="300">${esc(o.text || "")}</text>`;
  };
  const thumb = (l, on) =>
      `<svg viewBox="${on == null ? "70 40 860 560" : "0 0 1000 620"}" aria-hidden="true">${l
        .filter((o) => on == null || o.layer === on)
        .map(shape)
        .join("")}</svg>`,
    svgFile = (l) => `<svg xmlns="${NS}" viewBox="0 0 1000 620">${l.map(shape).join("")}</svg>`;
  const board = (el, doc, on) => {
    el.classList.add("bd0");
    el.innerHTML = `<svg class="cv0" role="application" aria-label="Drawing. Pick a tool, then draw." tabindex="0"><g class="vw0"></g><g class="tp0"></g></svg>`;
    const sv = $("svg", el),
      vw = $(".vw0", sv),
      tp = $(".tp0", sv);
    let n = 0;
    const A = {
      doc: doc.map((o) => ({ ...o, id: n++ })),
      tool: "pen",
      col: 0,
      w: 4,
      layer: 0,
      hide: new Set(),
      solo: null,
      sel: new Set(),
      x: 0,
      y: 0,
      z: 1,
      un: [],
      re: [],
    };
    const snap = () => JSON.stringify(A.doc),
      push = (b) => {
        A.un.push(b);
        A.un.length > 80 && A.un.shift();
        A.re = [];
      },
      chg = () => {
        draw();
        on && on(A);
      };
    const bb = (id) => {
        const e = vw.querySelector(`[data-o="${id}"]`);
        if (!e) return null;
        const b = e.getBBox();
        return b;
      },
      tr = () => {
        vw.setAttribute("transform", `translate(${A.x} ${A.y}) scale(${A.z})`);
        tp.setAttribute("transform", `translate(${A.x} ${A.y}) scale(${A.z})`);
      },
      draw = () => {
        tr();
        vw.innerHTML = [0, 1, 2]
          .map((l) =>
            A.hide.has(l)
              ? ""
              : `<g opacity="${A.solo != null && A.solo !== l ? 0.13 : 1}">${A.doc
                  .filter((o) => o.layer === l)
                  .map((o) => `<g data-o="${o.id}" class="ob0">${shape(o)}</g>`)
                  .join("")}</g>`,
          )
          .join("");
        mark();
      },
      mark = () => {
        tp.innerHTML = [...A.sel]
          .map((id) => {
            const b = bb(id);
            return b
              ? `<rect class="sl0" x="${b.x - 7}" y="${b.y - 7}" width="${b.width + 14}" height="${b.height + 14}" rx="5" vector-effect="non-scaling-stroke"/>`
              : "";
          })
          .join("");
      };
    const pt = (e) => {
        const r = sv.getBoundingClientRect();
        return [(e.clientX - r.left - A.x) / A.z, (e.clientY - r.top - A.y) / A.z, e.pointerType === "pen" ? e.pressure : 0.5];
      },
      live = (o) => {
        tp.innerHTML = shape(o);
      };
    let d = null,
      sp = 0;
    const hitAt = (e) => {
      for (const [dx, dy] of [
        [0, 0],
        [5, 0],
        [-5, 0],
        [0, 5],
        [0, -5],
        [8, 8],
        [-8, -8],
      ]) {
        const h = document.elementFromPoint(e.clientX + dx, e.clientY + dy)?.closest?.(".ob0");
        if (h && vw.contains(h)) return +h.dataset.o;
      }
      return null;
    };
    sv.onpointerdown = (e) => {
      if (e.button === 2) return;
      e.preventDefault();
      sv.focus({ preventScroll: true });
      sv.setPointerCapture(e.pointerId);
      const p = pt(e),
        b = snap();
      if (e.button === 1 || sp) return (d = { m: "pan", x: e.clientX - A.x, y: e.clientY - A.y });
      if (A.tool === "pick") {
        const h = hitAt(e);
        if (h == null) {
          if (!e.shiftKey) A.sel.clear();
          d = { m: "box", p };
        } else {
          if (e.shiftKey) A.sel.has(h) ? A.sel.delete(h) : A.sel.add(h);
          else if (!A.sel.has(h)) A.sel = new Set([h]);
          d = { m: "move", p, b, o: A.doc.filter((o) => A.sel.has(o.id)).map((o) => [o, o.pts.map((q) => [...q])]) };
        }
        mark();
        return on && on(A);
      }
      if (A.tool === "erase") {
        d = { m: "erase", b };
        const h = hitAt(e);
        if (h != null) {
          A.doc = A.doc.filter((o) => o.id !== h);
          draw();
        }
        return;
      }
      if (A.tool === "text") {
        d = null;
        const t = E("input", "tx0", el);
        t.style.left = e.clientX - el.getBoundingClientRect().left + "px";
        t.style.top = e.clientY - el.getBoundingClientRect().top - 24 + "px";
        t.style.color = INK[A.col][1];
        t.setAttribute("aria-label", "Text on the drawing");
        setTimeout(() => t.focus());
        let k = 0;
        const end = () => {
          if (k++) return;
          const v = t.value.trim();
          t.remove();
          if (v) {
            push(b);
            A.doc.push({ id: n++, t: "text", layer: 2, col: A.col, w: A.w, pts: [p], text: v });
            chg();
          }
        };
        t.onblur = end;
        t.onkeydown = (q) => {
          q.stopPropagation();
          if (q.key === "Enter") end();
          if (q.key === "Escape") {
            t.value = "";
            end();
          }
        };
        return;
      }
      d = { m: "draw", b, o: { id: n++, t: A.tool, layer: A.tool === "pen" ? A.layer : Math.max(A.layer, 1), col: A.col, w: A.w, pts: [p] }, v: 0.5 };
      live(d.o);
    };
    sv.onpointermove = (e) => {
      if (!d) return;
      if (d.m === "pan") {
        A.x = e.clientX - d.x;
        A.y = e.clientY - d.y;
        return tr();
      }
      if (d.m === "erase") {
        const h = hitAt(e);
        if (h != null) {
          A.doc = A.doc.filter((o) => o.id !== h);
          draw();
        }
        return;
      }
      const p = pt(e);
      if (d.m === "move") {
        d.mv = 1;
        d.o.forEach(([o, q]) => {
          o.pts = q.map((k) => [k[0] + p[0] - d.p[0], k[1] + p[1] - d.p[1], k[2]]);
        });
        return draw();
      }
      if (d.m === "box") {
        const [x, y] = [Math.min(p[0], d.p[0]), Math.min(p[1], d.p[1])],
          w = Math.abs(p[0] - d.p[0]),
          h = Math.abs(p[1] - d.p[1]);
        A.sel = new Set(
          A.doc
            .filter((o) => !A.hide.has(o.layer))
            .filter((o) => {
              const b = bb(o.id);
              return b && b.x < x + w && b.x + b.width > x && b.y < y + h && b.y + b.height > y;
            })
            .map((o) => o.id),
        );
        mark();
        tp.insertAdjacentHTML("beforeend", `<rect class="mq0" x="${x}" y="${y}" width="${w}" height="${h}" vector-effect="non-scaling-stroke"/>`);
        return;
      }
      const o = d.o;
      if (o.t === "pen") {
        (e.getCoalescedEvents?.() || [e]).forEach((q) => {
          const k = pt(q),
            l = o.pts.at(-1),
            s = Math.hypot(k[0] - l[0], k[1] - l[1]);
          if (s < 1.6) return;
          if (q.pointerType !== "pen") {
            d.v += (clamp(0.95 - s / 42, 0.2, 0.95) - d.v) * 0.25;
            k[2] = d.v;
          }
          o.pts.push([l[0] + (k[0] - l[0]) * 0.75, l[1] + (k[1] - l[1]) * 0.75, k[2]]);
        });
      } else {
        let q = p;
        if (e.shiftKey) {
          const a = o.pts[0],
            dx = p[0] - a[0],
            dy = p[1] - a[1];
          if (o.t === "box" || o.t === "oval") {
            const s = Math.max(Math.abs(dx), Math.abs(dy));
            q = [a[0] + Math.sign(dx) * s, a[1] + Math.sign(dy) * s];
          } else {
            const an = Math.round(Math.atan2(dy, dx) / (Math.PI / 12)) * (Math.PI / 12),
              s = Math.hypot(dx, dy);
            q = [a[0] + Math.cos(an) * s, a[1] + Math.sin(an) * s];
          }
        }
        o.pts[1] = q;
      }
      live(o);
    };
    sv.onpointerup = sv.onpointercancel = () => {
      if (!d) return;
      const k = d;
      d = null;
      tp.innerHTML = "";
      if (k.m === "draw" && (k.o.t === "pen" || k.o.pts.length > 1)) {
        push(k.b);
        A.doc.push(k.o);
        chg();
      } else if (k.m === "move" && k.mv) {
        push(k.b);
        chg();
      } else if (k.m === "erase" && k.b !== snap()) {
        push(k.b);
        chg();
      } else {
        draw();
        on && on(A);
      }
    };
    sv.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        if (!e.ctrlKey && Math.abs(e.deltaX) > 0) {
          A.x -= e.deltaX;
          A.y -= e.deltaY;
          return tr();
        }
        const r = sv.getBoundingClientRect(),
          k = clamp(A.z * Math.exp(-e.deltaY * 0.0014), 0.2, 6),
          f = k / A.z,
          mx = e.clientX - r.left,
          my = e.clientY - r.top;
        A.x = mx - (mx - A.x) * f;
        A.y = my - (my - A.y) * f;
        A.z = k;
        tr();
        on && on(A);
      },
      { passive: false },
    );
    sv.oncontextmenu = (e) => e.preventDefault();
    Object.assign(A, {
      el,
      sv,
      draw,
      thumb: () => thumb(A.doc),
      fit: (pad = 0.9) => {
        const w = el.clientWidth,
          h = el.clientHeight;
        A.z = Math.min(w / 1000, h / 620) * pad;
        A.x = (w - 1000 * A.z) / 2;
        A.y = (h - 620 * A.z) / 2;
        tr();
        on && on(A);
      },
      undo: () => {
        if (!A.un.length) return;
        A.re.push(snap());
        A.doc = JSON.parse(A.un.pop());
        A.sel.clear();
        chg();
      },
      redo: () => {
        if (!A.re.length) return;
        A.un.push(snap());
        A.doc = JSON.parse(A.re.pop());
        A.sel.clear();
        chg();
      },
      del: () => {
        if (!A.sel.size) return;
        push(snap());
        A.doc = A.doc.filter((o) => !A.sel.has(o.id));
        A.sel.clear();
        chg();
      },
      paint: (i) => {
        A.col = i;
        if (A.sel.size) {
          push(snap());
          A.doc.forEach((o) => A.sel.has(o.id) && (o.col = i));
          draw();
        }
        on && on(A);
      },
      wide: (v) => {
        A.w = v;
        if (A.sel.size) {
          push(snap());
          A.doc.forEach((o) => A.sel.has(o.id) && (o.w = v));
          draw();
        }
        on && on(A);
      },
      set: (t) => {
        A.tool = t;
        if (t !== "pick") A.sel.clear();
        sv.dataset.tool = t;
        mark();
        on && on(A);
      },
      load: (l) => {
        A.doc = l.map((o) => ({ ...o, id: n++ }));
        A.un = [];
        A.re = [];
        A.sel.clear();
        chg();
      },
      save: () => {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([svgFile(A.doc)], { type: "image/svg+xml" }));
        a.download = "drawing.svg";
        a.click();
        P.undo("Saved drawing.svg", null);
      },
      pt,
    });
    addEventListener("keydown", (e) => {
      if (/INPUT|TEXTAREA/.test(e.target.tagName) || e.target.isContentEditable || !el.offsetParent) return;
      if (e.key === " " && (e.target === sv || e.target === document.body)) {
        sp = 1;
        sv.style.cursor = "grab";
        return e.preventDefault();
      }
      if (e.ctrlKey || e.metaKey) {
        if (e.key === "z") {
          e.preventDefault();
          e.shiftKey ? A.redo() : A.undo();
        }
        if (e.key === "y") {
          e.preventDefault();
          A.redo();
        }
        if (e.key === "a" && A.tool === "pick") {
          e.preventDefault();
          A.sel = new Set(A.doc.map((o) => o.id));
          mark();
          on && on(A);
        }
        return;
      }
      if (e.altKey) return;
      const t = TOOLS.find((q) => q[3] === e.key.toUpperCase());
      if (t) return A.set(t[0]);
      if (e.key === "Delete" || e.key === "Backspace") A.del();
      const mv = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[e.key];
      if (mv && A.sel.size && e.target === sv) {
        e.preventDefault();
        push(snap());
        A.doc.forEach((o) => A.sel.has(o.id) && (o.pts = o.pts.map((p) => [p[0] + mv[0], p[1] + mv[1], p[2]])));
        draw();
      }
    });
    addEventListener("keyup", (e) => {
      if (e.key === " ") {
        sp = 0;
        sv.style.cursor = "";
      }
    });
    A.set("pen");
    draw();
    return A;
  };
  const CSS = `.bd0{position:absolute;inset:0;overflow:hidden} .cv0{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair;outline:0} .cv0[data-tool=pick]{cursor:default} .cv0[data-tool=text]{cursor:text} .cv0[data-tool=pick] .ob0{cursor:move} .cv0[data-tool=erase] .ob0:hover{opacity:.3} .sl0{fill:rgba(236,230,219,.05);stroke:var(--pp);stroke-width:1.5;stroke-dasharray:4 4;pointer-events:none} .mq0{fill:rgba(236,230,219,.06);stroke:#ece6db80;stroke-width:1;pointer-events:none} .tx0{position:absolute;font-size:26px;font-weight:300;min-width:200px;border-bottom:1px dashed currentColor;z-index:3} .in0{position:relative;width:44px;height:44px;display:grid;place-items:center;border-radius:10px;flex:none} .in0::before{content:"";width:20px;height:20px;border-radius:50%;background:var(--k);transition:.25s var(--e);box-shadow:0 2px 6px #0008} .in0:hover{background:rgba(var(--warm),.07)} .in0[aria-pressed=true]::before{width:26px;height:26px;box-shadow:0 0 0 3px #232427,0 0 0 4.5px var(--k)} .wd0{width:44px;height:44px;display:grid;place-items:center;border-radius:10px;flex:none} .wd0 i{width:22px;border-radius:9px;background:var(--mu)} .wd0:hover i{background:#fff} .wd0[aria-pressed=true]{background:rgba(var(--warm),.12)} .wd0[aria-pressed=true] i{background:#fff} .tl0{width:46px;height:46px;border-radius:11px;display:grid;place-items:center;color:var(--tx);flex:none;position:relative} .tl0 svg{width:21px;height:21px} .tl0:hover{background:rgba(var(--warm),.08);color:#fff} .tl0[aria-pressed=true]{background:var(--pp);color:#1b1a18} .sp0{width:1px;height:26px;background:rgba(var(--warm),.14);flex:none;margin:0 4px} `;
  const tools = (l = TOOLS) =>
      l.map(([k, n, i, h]) => `<button class="tl0" data-tl="${k}" aria-label="${n}" title="${n}, ${h}">${ic(i)}</button>`).join(""),
    inks = () => INK.map(([n, k], i) => `<button class="in0" data-k="${i}" style="--k:${k}" aria-label="${n}" title="${n}"></button>`).join(""),
    wides = () =>
      W.map(
        (w, i) =>
          `<button class="wd0" data-w="${w}" aria-label="${["Fine", "Normal", "Bold", "Very bold"][i]} line"><i style="height:${Math.max(1.5, w * 0.7)}px"></i></button>`,
      ).join(""),
    hist = `<button class="tl0" data-u aria-label="Undo" title="Undo, Ctrl Z">${ic("undo")}</button><button class="tl0" data-r aria-label="Redo" title="Redo, Ctrl Y">${ic("redo")}</button>`;
  const bind = (r, get) => {
      r.addEventListener("click", (e) => {
        const b = e.target.closest("[data-tl],[data-k],[data-w],[data-u],[data-r],[data-sv]"),
          A = get();
        if (!b || !A) return;
        const s = b.dataset;
        if (s.tl) A.set(s.tl);
        else if (s.k) A.paint(+s.k);
        else if (s.w) A.wide(+s.w);
        else if ("u" in s) A.undo();
        else if ("r" in s) A.redo();
        else A.save();
      });
    },
    paintUI = (r, A) => {
      $$("[data-tl]", r).forEach((b) => b.setAttribute("aria-pressed", b.dataset.tl === A.tool));
      $$("[data-k]", r).forEach((b) => b.setAttribute("aria-pressed", +b.dataset.k === A.col));
      $$("[data-w]", r).forEach((b) => b.setAttribute("aria-pressed", +b.dataset.w === A.w));
      $$("[data-u]", r).forEach((b) => (b.style.opacity = A.un.length ? 1 : 0.3));
      $$("[data-r]", r).forEach((b) => (b.style.opacity = A.re.length ? 1 : 0.3));
    };
  /* a small bar that stands over the selection */
  const over = (pg, host) => {
    const b = E(
      "div",
      "ov0 a-sm",
      pg,
      `${INK.map(([n, k], i) => `<button class="in0" data-oc="${i}" style="--k:${k}" aria-label="Make it ${n.toLowerCase()}"></button>`).join("")}<i class="sp0"></i><button class="tl0" data-cp aria-label="Copy">${ic("copy")}</button><button class="tl0" data-dl aria-label="Delete">${ic("trash")}</button>`,
    );
    b.style.cssText = "position:absolute;z-index:8;display:none;align-items:center;padding:5px;transform:translate(-50%,-100%)";
    let A;
    b.onclick = (e) => {
      const k = e.target.closest("button");
      if (!k) return;
      if (k.dataset.oc) A.paint(+k.dataset.oc);
      else if ("dl" in k.dataset) A.del();
      else {
        const l = A.doc.filter((o) => A.sel.has(o.id));
        A.un.push(JSON.stringify(A.doc));
        const m = Math.max(...A.doc.map((o) => o.id));
        A.sel = new Set();
        l.forEach((o, i) => {
          const q = { ...o, id: m + 1 + i, pts: o.pts.map((p) => [p[0] + 24, p[1] + 24, p[2]]) };
          A.doc.push(q);
          A.sel.add(q.id);
        });
        A.draw();
        at(A);
      }
    };
    const at = (a) => {
      A = a;
      const l = $$(".sl0", a.sv);
      if (!l.length) return (b.style.display = "none");
      b.style.display = "flex";
      const R = l.map((q) => q.getBoundingClientRect()),
        z = pg.getBoundingClientRect(),
        h = host().getBoundingClientRect(),
        x = (Math.min(...R.map((r) => r.left)) + Math.max(...R.map((r) => r.right))) / 2 - z.left,
        y = Math.min(...R.map((r) => r.top)) - z.top - 10;
      b.style.left = clamp(x, h.left - z.left + 215, h.right - z.left - 215) + "px";
      b.style.top = Math.max(y, h.top - z.top + 66) + "px";
    };
    return at;
  };
  /* the shelf of saved drawings, shared by every view */
  const LIB = DOCS.map(([name, note, f], i) => ({ id: i, name, note, doc: f(), ago: [3, 6, 12, 0, 9, 20][i] ?? 2, keep: i === 3 }));
  P.D = { board, over, bind, paintUI, tools, inks, wides, hist, INK, W, TOOLS, shape, thumb, CSS, LIB, cur: Math.min(3, LIB.length - 1), A: null };
  P.keep("drawing", [
    {
      name: "Inside a note",
      why: "Thinking in words and lines at once. The drawing lives in the text, and the text lives on in the drawing.",
      mid: `<span class="a-m">Law of large numbers</span>`,
      tip: "Draw on the right and the small copy in the text follows. Click a word in bold to point at its part of the drawing.",
      css: `${CSS} .nt4{position:absolute;left:24px;top:4px;bottom:20px;width:42%;padding:38px 48px 20px} .fg4{display:block;width:100%;margin:22px 0;border-radius:12px;background:#151618;box-shadow:inset 2px 3px 10px #0009;position:relative;aspect-ratio:1000/560;overflow:hidden;text-align:left} .fg4 svg{width:100%;height:100%} .cp4{font-size:15px;color:var(--mu)} .b4{position:absolute;left:calc(42% + 38px);right:24px;top:4px;bottom:20px;border-radius:14px;background-color:#18191b;background-image:radial-gradient(rgba(var(--warm),.13) 1px,#0000 1.4px);background-size:26px 26px;box-shadow:inset 3px 5px 18px #0009;overflow:hidden} .t4{position:absolute;left:14px;top:14px;right:14px;display:flex;gap:2px;z-index:4;align-items:center} .k4{position:absolute;left:14px;bottom:12px;display:flex;z-index:4;align-items:center} .hl4{color:#fff;border-bottom:1.5px solid var(--k);font-size:inherit;display:inline;line-height:1.2}`,
      html: () =>
        `<article class="nt4 a-sl a-sc"><h1 class="a-h">Law of large numbers</h1><div class="a-tx" style="margin-top:20px"><p>The mean of many samples settles. One day of data says nothing, a month says a lot.</p><p>With <button class="hl4" data-hl="1" style="--k:#8f8b84">few samples</button> the curve is wide. With <button class="hl4" data-hl="3" style="--k:#c9674b">many samples</button> it stands close to the <button class="hl4" data-hl="2" style="--k:#c9b28a">mean</button>.</p></div><button class="fg4" aria-label="Fit the drawing on the right"></button><p class="cp4">Sampling error. Kept as SVG, so it stays sharp and can be edited.</p></article><section class="b4"><div class="bb4"></div><div class="t4">${tools()}<span class="a-g"></span>${hist}</div><div class="k4">${inks()}<i class="sp0"></i>${wides()}</div></section>`,
      run(pg) {
        const at = over(pg, () => $(".b4", pg)),
          ui = (a) => {
            LIB[0].doc = a.doc;
            paintUI(pg, a);
            at(a);
            $(".fg4", pg).innerHTML = thumb(a.doc);
          };
        const A = board($(".bb4", pg), LIB[0].doc, ui);
        P.D.note = A;
        bind(pg, () => A);
        ui(A);
        requestAnimationFrame(() => A.fit(0.9));
        $(".fg4", pg).onclick = () => A.fit(0.9);
        $$("[data-hl]", pg).forEach(
          (b) =>
            (b.onclick = () => {
              A.set("pick");
              A.sel = new Set(A.doc.filter((o) => o.col === +b.dataset.hl).map((o) => o.id));
              A.draw();
              ui(A);
            }),
        );
        return () => {
          A.load(LIB[0].doc);
          A.fit(0.9);
        };
      },
    },
    {
      name: "Wheel at the pen",
      why: "No bars at all. Hold the right button, or press Tab, and the tools open in a ring around your hand.",
      mid: `<span class="a-m nm5"></span>`,
      tip: "Hold the right mouse button, move to a tool, let go. Tab opens the same ring for the keyboard.",
      css: `${CSS} .wh5{position:absolute;width:0;height:0;z-index:9;display:none} .wh5.on{display:block} .wh5 .bg5{position:absolute;left:-172px;top:-172px;width:344px;height:344px;border-radius:50%;background:#1d1e21f7;box-shadow:0 26px 60px #000b,inset 0 1px 0 rgba(var(--warm),.2);animation:wh5 .28s var(--e)} @keyframes wh5{from{transform:scale(.6);opacity:0}} .wh5 button{position:absolute;left:0;top:0;translate:-50% -50%;animation:wh5b .3s both var(--e)} @keyframes wh5b{from{opacity:0;left:0;top:0}} .wh5 .tl0[aria-pressed=true]:not(.hv){background:none;color:#fff;box-shadow:inset 0 0 0 1.5px var(--pp)} .wh5 .hv{background:var(--pp);color:#1b1a18} .wh5 .in0.hv{background:rgba(var(--warm),.2)} .wh5 b{position:absolute;translate:-50% -50%;font-weight:400;color:#fff;font-size:15px;white-space:nowrap;text-align:center} .ct5{position:absolute;left:24px;bottom:22px;display:flex;gap:6px;z-index:5} .cu5{position:absolute;right:30px;bottom:30px;display:flex;align-items:center;gap:12px;color:var(--mu);font-size:15.5px;z-index:5} .cu5 i{width:26px;border-radius:9px}`,
      html: () =>
        `<div class="b5"></div><div class="wh5" role="menu" aria-label="Tools"></div><div class="ct5">${hist}${c("Export SVG", "down2", "data-sv")}</div><div class="cu5"></div>`,
      run(pg, bar) {
        const at = over(pg, () => $(".b5", pg)),
          ui = (a) => {
            paintUI(pg, a);
            at(a);
            const t = TOOLS.find((q) => q[0] === a.tool);
            const q = LIB[P.D.cur];
            if (a.own === q) q.doc = a.doc;
            const nm = $(".nm5", bar);
            if (nm) nm.textContent = q.name;
            P.D.ui && P.D.ui(a);
            $(".cu5", pg).innerHTML =
              `${t[1]}, ${INK[a.col][0].toLowerCase()}<i style="height:${Math.max(2, a.w)}px;background:${INK[a.col][1]}"></i>`;
          };
        const A = board($(".b5", pg), LIB[P.D.cur].doc, ui),
          wh = $(".wh5", pg);
        P.D.A = A;
        A.own = LIB[P.D.cur];
        A.show = (i) => {
          P.D.cur = i;
          A.own = null;
          A.load(LIB[i].doc);
          A.own = LIB[i];
          A.fit(0.88);
        };
        bind($(".ct5", pg), () => A);
        ui(A);
        requestAnimationFrame(() => A.fit(0.88));
        let on = 0,
          px = 0,
          py = 0,
          hv = null,
          kb = 0;
        const IT = [
          ...TOOLS.map((t, i) => ({
            a: -90 + i * 45,
            r: 142,
            h: `<button class="tl0" role="menuitem" data-tl="${t[0]}" aria-label="${t[1]}">${ic(t[2])}</button>`,
            n: t[1],
            f: () => A.set(t[0]),
          })),
          ...INK.map(([n, k], i) => ({
            a: -90 + i * 60,
            r: 84,
            h: `<button class="in0" role="menuitem" data-k="${i}" style="--k:${k}" aria-label="${n}"></button>`,
            n,
            f: () => A.paint(i),
          })),
        ];
        const open = (x, y) => {
            on = 1;
            hv = null;
            px = clamp(x, 180, pg.clientWidth - 180);
            py = clamp(y, 176, pg.clientHeight - 176);
            wh.style.left = px + "px";
            wh.style.top = py + "px";
            wh.classList.add("on");
            wh.innerHTML = `<i class="bg5"></i>${IT.map((o) => o.h).join("")}<b></b>`;
            $$("button", wh).forEach((b, i) => {
              const o = IT[i],
                a = (o.a * Math.PI) / 180;
              b.style.left = Math.cos(a) * o.r + "px";
              b.style.top = Math.sin(a) * o.r + "px";
              b.style.animationDelay = i * 12 + "ms";
              b.onclick = (e) => {
                e.stopPropagation();
                o.f();
                shut();
              };
              b.onfocus = () => set(i);
            });
            paintUI(wh, A);
            set(null);
          },
          set = (i) => {
            hv = i;
            $$("button", wh).forEach((b, k) => b.classList.toggle("hv", k === i));
            $("b", wh).textContent = i == null ? "" : IT[i].n;
          },
          shut = () => {
            on = 0;
            wh.classList.remove("on");
            if (kb) A.sv.focus();
            kb = 0;
          },
          at2 = (e) => {
            const r = pg.getBoundingClientRect(),
              dx = e.clientX - r.left - px,
              dy = e.clientY - r.top - py,
              d = Math.hypot(dx, dy);
            if (d < 44) return set(null);
            const l = d > 113 ? [0, 8] : [8, 14],
              a = (Math.atan2(dy, dx) * 180) / Math.PI;
            let b = null,
              m = 999;
            for (let i = l[0]; i < l[1]; i++) {
              const q = Math.abs(((a - IT[i].a + 540) % 360) - 180);
              if (q < m) {
                m = q;
                b = i;
              }
            }
            set(b);
          };
        const B = $(".b5", pg);
        B.addEventListener("pointerdown", (e) => {
          if (e.button !== 2) return;
          const r = pg.getBoundingClientRect();
          open(e.clientX - r.left, e.clientY - r.top);
          const up = (q) => {
            removeEventListener("pointermove", at2);
            removeEventListener("pointerup", up);
            if (hv != null) {
              IT[hv].f();
              shut();
            }
          };
          addEventListener("pointermove", at2);
          addEventListener("pointerup", up);
        });
        addEventListener("pointerdown", (e) => {
          if (on && e.button === 0 && !wh.contains(e.target)) shut();
        });
        addEventListener("contextmenu", (e) => pg.contains(e.target) && e.preventDefault());
        addEventListener(
          "keydown",
          (e) => {
            if (e.key === "Tab" && !on && e.target === A.sv) {
              e.preventDefault();
              kb = 1;
              open(pg.clientWidth / 2, pg.clientHeight / 2);
              $("button", wh).focus();
            } else if (on && e.key === "Escape") shut();
            else if (on && /Arrow/.test(e.key)) {
              e.preventDefault();
              e.stopPropagation();
              const i = hv ?? 0,
                ou = i < 8,
                v = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
              const j = v ? (ou ? (i + v + 8) % 8 : 8 + ((i - 8 + v + 6) % 6)) : ou ? 8 : 0;
              $$("button", wh)[j].focus();
            }
          },
          true,
        );
        A.wheel = () => {
          kb = 1;
          open(pg.clientWidth / 2, pg.clientHeight / 2);
        };
        return (a) => {
          if (a != null) A.show(a);
        };
      },
    },
  ]);
})();

;
/* ===== pages/drawing ===== */
/* Drawing, round two. A sketch pad whose main job is to explain a picture to an AI: draw, copy one clean image, paste it anywhere. */
(function () {
  const { ic, $, $$, clamp } = O,
    { esc, c, g } = P,
    E = X.E,
    { LIB, shape, INK } = P.D,
    SAY = ["black", "grey", "ochre", "red", "green", "blue"],
    INKW = ["#141414", "#6d6d6d", "#b07a12", "#cf3f27", "#3c7a3f", "#2a66ad"],
    STY = ["Flat vector", "Ink drawing", "Clean diagram", "Soft 3D", "Photo"],
    FMT = [
      ["As drawn", 0],
      ["Square", 1],
      ["Wide", 16 / 9],
      ["Tall", 4 / 5],
    ];
  const O2 = { sty: 0, fmt: 0, nums: 0, words: null };
  /* what is on the sketch, in words */
  const box = (o) => {
      const x = o.pts.map((p) => p[0]),
        y = o.pts.map((p) => p[1]);
      if (o.t === "text") {
        const f = (18 + o.w * 3) * 1.12,
          w = (o.text || "").length * f * 0.56;
        return [x[0], y[0] - f * 0.8, x[0] + w, y[0] + f * 0.25];
      }
      return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)];
    },
    all = (d) =>
      d.length
        ? d.map(box).reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])])
        : [0, 0, 1000, 620];
  const parts = (d) => {
      const B = all(d),
        out = [],
        used = new Set(),
        where = (b) => {
          const u = ((b[0] + b[2]) / 2 - B[0]) / Math.max(1, B[2] - B[0]),
            v = ((b[1] + b[3]) / 2 - B[1]) / Math.max(1, B[3] - B[1]),
            h = u < 0.34 ? "left" : u > 0.66 ? "right" : "",
            k = v < 0.34 ? "top" : v > 0.66 ? "bottom" : "";
          return [k, h].filter(Boolean).join(" ") || "middle";
        };
      const big = d.filter((o) => (o.t === "box" || o.t === "oval") && box(o)[2] - box(o)[0] > 24);
      big.forEach((o) => {
        const b = box(o),
          t = d.find((q) => {
            if (q.t !== "text" || used.has(q)) return false;
            const k = box(q),
              x = (k[0] + k[2]) / 2,
              y = (k[1] + k[3]) / 2;
            return x > b[0] && x < b[2] && y > b[1] && y < b[3] && (b[2] - b[0]) * (b[3] - b[1]) < 90000;
          });
        t && used.add(t);
        out.push({
          o,
          b,
          n: `${o.t === "box" ? "Box" : "Circle"}, ${where(b)}${t ? `, with the word “${t.text}”` : ""}`,
          s: t ? `“${t.text}”` : o.t === "box" ? "the box" : "the circle",
        });
      });
      const small = d.filter((o) => o.t === "oval" && !big.includes(o));
      if (small.length) {
        const b = all(small);
        out.push({ b, n: `${small.length} small dots, ${where(b)}`, s: "the dots" });
      }
      const nr = (p) => {
          let m = 1e9,
            r = null;
          out.forEach((q) => {
            const x = clamp(p[0], q.b[0], q.b[2]),
              y = clamp(p[1], q.b[1], q.b[3]),
              k = Math.hypot(x - p[0], y - p[1]);
            if (k < m) {
              m = k;
              r = q;
            }
          });
          return m < 46 ? r : null;
        },
        end = [];
      d.forEach((o) => {
        const b = box(o),
          k = SAY[o.col];
        if (o.t === "text" && !used.has(o)) end.push({ b, n: `The words “${o.text}”, ${where(b)}`, s: `“${o.text}”` });
        else if (o.t === "arrow") {
          const a = nr(o.pts[0]),
            z = nr(o.pts[1] || o.pts[0]);
          end.push({
            b,
            n:
              a && z && a !== z
                ? `Arrow from ${a.s} to ${z.s}`
                : `Arrow, ${where(b)}, pointing ${Math.abs(o.pts[1][0] - o.pts[0][0]) > Math.abs(o.pts[1][1] - o.pts[0][1]) ? (o.pts[1][0] > o.pts[0][0] ? "right" : "left") : o.pts[1][1] > o.pts[0][1] ? "down" : "up"}`,
          });
        } else if (o.t === "line") end.push({ b, n: `Straight ${k} line, ${where(b)}` });
      });
      const pn = d.filter((o) => o.t === "pen");
      if (pn.length > 5) end.push({ b: all(pn), n: `${pn.length} hand-drawn lines, ${where(all(pn))}` });
      else
        pn.forEach((o) => {
          const b = box(o);
          end.push({ b, n: `Hand-drawn ${k0(o)} curve, ${where(b)}` });
        });
      return [...out, ...end];
    },
    k0 = (o) => SAY[o.col];
  const words = (q) =>
    `Turn this sketch into a finished picture. Keep the arrangement, the order and every word as drawn.\n\nSubject: ${q.name}.\nStyle: ${STY[O2.sty].toLowerCase()}.\n\nWhat is in it:\n${parts(
      q.doc,
    )
      .map((p, i) => `${i + 1}. ${p.n}`)
      .join("\n")}\n\nWhite is empty space. Colours only separate the parts.`;
  /* the same drawing in dark ink on white, cropped to what is there */
  const paper = (d, W = 1600) => {
    const B = all(d),
      pad = 56;
    let x = B[0] - pad,
      y = B[1] - pad,
      w = B[2] - B[0] + pad * 2,
      h = B[3] - B[1] + pad * 2;
    const f = FMT[O2.fmt][1];
    if (f) {
      if (w / h < f) {
        x -= (h * f - w) / 2;
        w = h * f;
      } else {
        y -= (w / f - h) / 2;
        h = w / f;
      }
    }
    const H = Math.round((W * h) / w),
      rc = d
        .map((o) => {
          let s = shape({ ...o, w: o.t === "text" ? o.w : Math.max(3.4, o.w * 1.15) })
            .split(INK[o.col][1])
            .join(INKW[o.col]);
          if (o.t === "text")
            s = s
              .replace('font-family="Outfit"', 'font-family="Outfit, Segoe UI, Arial, sans-serif"')
              .replace('font-weight="300"', 'font-weight="500"');
          return s;
        })
        .join(""),
      nb = O2.nums
        ? parts(d)
            .map((p, i) => {
              const X0 = clamp(p.b[0] - 6, x + 20, x + w - 20),
                Y0 = clamp(p.b[1] - 6, y + 20, y + h - 20);
              return `<circle cx="${X0}" cy="${Y0}" r="15" fill="#141414"/><text x="${X0}" y="${Y0 + 5.6}" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="700" fill="#fff">${i + 1}</text>`;
            })
            .join("")
        : "";
    return {
      W,
      H,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${x} ${y} ${w} ${h}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff"/>${rc}${nb}</svg>`,
    };
  };
  const png = (d) =>
    new Promise((ok, no) => {
      const p = paper(d),
        im = new Image();
      im.onload = () => {
        const k = document.createElement("canvas");
        k.width = p.W;
        k.height = p.H;
        k.getContext("2d").drawImage(im, 0, 0);
        k.toBlob((b) => (b ? ok(b) : no(new Error("empty"))));
      };
      im.onerror = no;
      im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(p.svg);
    });
  const save = async (q) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(await png(q.doc));
    a.download = q.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".png";
    a.click();
    P.undo(`Saved ${a.download}`, null);
  };
  /* one press: the image is on the clipboard, and a small card says what was copied */
  let card, ct;
  const told = (q, ok) => {
    card && card.remove();
    const p = paper(q.doc, 640);
    card = E(
      "aside",
      "cc0 a-sm",
      $(".app"),
      `<div class="im0">${p.svg}</div><div class="a-g"><b>${ok ? "Copied as an image" : "The browser kept the clipboard closed"}</b><p>${ok ? `PNG, 1600 × ${paper(q.doc).H}, dark lines on white. Paste it into any AI.` : "Save the file instead, or press Copy again."}</p><div class="a-f">${ok ? c("Copy the words too", "copy", "data-w") : c("Save PNG", "down2", "data-s", "pr")}${c("Options", "settings", "data-o")}</div></div><button class="sx0" aria-label="Close">${ic("x")}</button>`,
    );
    card.setAttribute("role", "status");
    const off = () => {
        clearTimeout(ct);
        const e = card;
        if (!e) return;
        card = null;
        e.classList.add("of");
        setTimeout(() => e.remove(), 260);
      },
      arm = () => {
        clearTimeout(ct);
        ct = setTimeout(off, 9000);
      };
    card.onpointerenter = () => clearTimeout(ct);
    card.onpointerleave = arm;
    arm();
    $(".sx0", card).onclick = off;
    const w = $("[data-w]", card);
    if (w) w.onclick = () => txt(q, w);
    const s = $("[data-s]", card);
    if (s) s.onclick = () => save(q);
    $("[data-o]", card).onclick = () => {
      off();
      P.unsheet && P.unsheet(1);
      brief(q);
    };
  };
  const copy = (q, from) => {
      if (!q.doc.length) return P.undo("Draw something first", null);
      let w;
      try {
        w = navigator.clipboard.write([new ClipboardItem({ "image/png": png(q.doc) })]);
      } catch (e) {
        w = Promise.reject(e);
      }
      return w.then(
        () => {
          told(q, 1);
          from && !O.reduced && P.fly(from, $(".im0", card));
          return 1;
        },
        () => told(q, 0),
      );
    },
    txt = (q, b) =>
      navigator.clipboard.writeText(O2.words ?? words(q)).then(
        () => {
          b.innerHTML = ic("check") + "Copied";
          setTimeout(() => b.isConnected && (b.innerHTML = ic("copy") + "Copy the words"), 1600);
        },
        () => P.undo("The browser kept the clipboard closed", null),
      );
  E(
    "style",
    "",
    document.head,
    `.cc0{position:absolute;z-index:62;right:24px;bottom:22px;width:480px;display:flex;gap:18px;padding:16px;animation:sh-in .42s cubic-bezier(.2,1,.3,1);align-items:center} .cc0.of{opacity:0;transform:translateX(24px);transition:.24s} .cc0 .im0{width:148px;flex:none;border-radius:9px;overflow:hidden;box-shadow:0 8px 18px #0009} .cc0 svg:not([stroke]){display:block} .im0 svg{width:100%;height:auto;display:block} .cc0 b{font-weight:400;font-size:17.5px;color:#fff;display:block;padding-right:34px} .cc0 p{font-size:15px;line-height:1.4;color:var(--tx);margin:3px 0 10px} .bf0 .im0{border-radius:10px;overflow:hidden;box-shadow:0 12px 24px #000a;background:#fff;display:grid;place-items:center} .bf0 .im0 svg{max-height:270px;width:auto;max-width:100%} .bf0 textarea{min-height:150px;padding:14px 16px;font-size:15.5px;line-height:1.5} .bf0{display:flex;flex-direction:column;gap:12px} .bf0 .a-f .a-c{padding:0 12px} @media(prefers-reduced-motion:reduce){.cc0{animation:none}}`,
  );
  /* the brief: what the picture will look like for the AI, live */
  const briefUI = (h, get) => {
      h.classList.add("bf0");
      h.innerHTML = `<div class="im0"></div><div class="a-f w sy0">${STY.map((s, i) => c(s, "", `data-i="${i}"`)).join("")}</div><div class="a-f w fm0">${FMT.map((s, i) => c(s[0], "", `data-i="${i}"`)).join("")}</div>${P.tog("Number the parts", "So you can write: make 3 larger", O2.nums)}<textarea class="a-w a-sc a-g" aria-label="Words for the AI"></textarea><div class="a-f w">${c("Copy image", "image", "data-ci", "pr")}${c("Copy the words", "copy", "data-cw")}${c("", "down2", 'data-sv2 aria-label="Save PNG"')}</div>`;
      const t = $("textarea", h),
        dr = () => {
          const q = get();
          $(".im0", h).innerHTML = paper(q.doc, 800).svg;
          if (document.activeElement !== t && O2.words == null) t.value = words(q);
        };
      P.pick(
        $(".sy0", h),
        (i) => {
          O2.sty = i;
          O2.words = null;
          dr();
        },
        O2.sty,
      );
      P.pick(
        $(".fm0", h),
        (i) => {
          O2.fmt = i;
          dr();
        },
        O2.fmt,
      );
      P.togs(h, (_, v) => {
        O2.nums = v;
        dr();
      });
      t.oninput = () => (O2.words = t.value.trim() ? t.value : null);
      $("[data-ci]", h).onclick = (e) => copy(get(), $(".im0", h));
      $("[data-cw]", h).onclick = (e) => txt(get(), e.currentTarget);
      $("[data-sv2]", h).onclick = () => save(get());
      dr();
      return dr;
    },
    brief = (q) => {
      O2.words = null;
      P.sheet(`<h1 class="a-t">For the AI</h1><div class="hh0 a-g"></div>`, { wide: 1, on: (b) => briefUI($(".hh0", b), () => q) });
    };
  const cur = () => LIB[P.D.cur],
    fresh = () => {
      LIB.push({ id: LIB.length, name: "New sketch", note: "", doc: [], ago: 0 });
      return LIB.length - 1;
    },
    live = () => LIB.filter((q) => !q.off),
    when = (d) => (d ? (d === 1 ? "yesterday" : `${d} days ago`) : "today");
  const CP = (id = "") => P.b("Copy for AI", "image", `data-ai${id} title="Copy as an image, C"`, "pp"),
    keyC = (host, f) =>
      addEventListener("keydown", (e) => {
        if (
          e.key.toLowerCase() === "c" &&
          !e.ctrlKey &&
          !e.metaKey &&
          !e.altKey &&
          !/INPUT|TEXTAREA/.test(e.target.tagName) &&
          !e.target.isContentEditable &&
          host.offsetParent
        )
          f();
      });
  const wheel = P.V["Wheel at the pen"],
    rename = (b) =>
      P.menu(
        b,
        [
          ["Rename", "pen"],
          ["Duplicate", "copy"],
          ["Start an empty one", "plus"],
          ["Export SVG", "down2"],
        ],
        (i) => {
          const q = cur(),
            A = P.D.A;
          if (i === 0)
            P.sheet(`<h1 class="a-t">Name of the drawing</h1><input class="a-w" value="${esc(q.name)}" aria-label="Name" />`, {
              on: (h) => {
                const n = $("input", h);
                setTimeout(() => n.select(), 60);
                n.onkeydown = (e) => {
                  if (e.key === "Enter") {
                    q.name = n.value.trim() || q.name;
                    P.unsheet();
                    P.D.redo && P.D.redo();
                  }
                };
              },
            });
          if (i === 1) {
            LIB.push({ ...q, id: LIB.length, name: q.name + ", copy", doc: q.doc.map((o) => ({ ...o })), ago: 0 });
            A.show(LIB.length - 1);
            P.D.redo && P.D.redo();
          }
          if (i === 2) {
            A.show(fresh());
            P.D.redo && P.D.redo();
          }
          if (i === 3) A.save();
        },
      );

  /* the shelf */
  const shelf = {
    n: "Library",
    left: `<label class="a-w" style="display:flex;align-items:center;gap:10px;min-height:46px;width:290px">${ic("search")}<input placeholder="Search drawings" aria-label="Search drawings" style="flex:1;min-width:0;height:44px" /></label>`,
    mid: P.seg(["All", "Pinned", "In a note"]),
    right: P.b("New drawing", "plus", "data-new"),
    css: `.lb6{position:absolute;inset:2px 14px 0 24px;padding:4px 10px 24px 0;display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));grid-auto-rows:min-content;gap:14px} .it6{position:relative;border-radius:14px;overflow:hidden;background:linear-gradient(160deg,#26272a,#1b1c1f);box-shadow:0 12px 24px #0007,inset 0 1px 0 rgba(var(--warm),.12);transition:translate .4s cubic-bezier(.2,1,.3,1),box-shadow .3s} .it6:hover{translate:0 -4px;box-shadow:0 22px 36px #000a,inset 0 1px 0 rgba(var(--warm),.24)} .it6 .op6{display:block;width:100%;text-align:left} .it6 .pc6{display:block;aspect-ratio:1000/600;background:#141517;padding:12px} .it6 .pc6 svg{width:100%;height:100%} .it6:hover .pc6 svg>*{animation:rp6 .3s both;animation-delay:calc(var(--i)*38ms)} @keyframes rp6{from{opacity:0}} .it6 .tt6{display:block;padding:14px 18px 16px;color:var(--mu);font-size:15px} .it6 .tt6 b{display:block;font-weight:400;font-size:18px;color:#fff} .it6 .ac6{position:absolute;right:10px;top:10px;display:flex;gap:5px;opacity:0;translate:0 -6px;transition:.25s} .it6:is(:hover,:focus-within) .ac6{opacity:1;translate:0} .ac6 .a-c{background:#2d2e32;box-shadow:0 6px 12px #0008} .ac6 .a-c:hover{background:var(--pp);color:#1b1a18} .it6 .pi6{position:absolute;left:14px;top:14px;color:var(--pp);width:17px} .nw6{min-height:200px;border-radius:14px;box-shadow:inset 0 0 0 1.5px rgba(var(--warm),.14);color:var(--mu);display:grid;place-content:center;justify-items:center;gap:10px;font-size:16.5px;transition:.2s} .nw6:hover{color:#fff;background:rgba(var(--warm),.05)} @media(prefers-reduced-motion:reduce){.it6:hover .pc6 svg>*{animation:none}}`,
    html: `<div class="lb6 a-sc"></div>`,
    run(b, s, api) {
      let f = 0;
      const q = $("input", s),
        dr = () => {
          const t = q.value.trim().toLowerCase(),
            l = live()
              .filter((x) => (!f || (f === 1 ? x.keep : x.note)) && (x.name + x.note).toLowerCase().includes(t))
              .sort((x, y) => x.ago - y.ago);
          $(".lb6", b).innerHTML =
            l
              .map(
                (x) =>
                  `<article class="it6" data-id="${x.id}"><button class="op6" aria-label="Open ${esc(x.name)}"><span class="pc6">${P.D.thumb(x.doc)}</span><span class="tt6"><b>${esc(x.name)}</b>${x.note ? `In ${esc(x.note)}, ` : ""}${when(x.ago)}</span></button>${x.keep ? `<span class="pi6">${ic("flag")}</span>` : ""}<div class="ac6">${c("Copy for AI", "image", "data-a")}${c("", "more", 'data-m aria-label="More"')}</div></article>`,
              )
              .join("") + `<button class="nw6">${ic("plus")}${l.length ? "Empty sheet" : "Nothing found. Start a new one"}</button>`;
          $$(".pc6 svg", b).forEach((v) => [...v.children].forEach((k, i) => k.style.setProperty("--i", i)));
          $(".nw6", b).onclick = () => api.go("Draw", fresh());
          $$(".it6", b).forEach((e) => {
            const x = LIB[+e.dataset.id];
            $(".op6", e).onclick = () => api.go("Draw", x.id);
            $("[data-a]", e).onclick = () => copy(x, $(".pc6", e));
            $("[data-m]", e).onclick = (k) =>
              P.menu(
                k.currentTarget,
                [
                  ["What the AI will see", "eye"],
                  [x.keep ? "Unpin" : "Pin", "flag"],
                  ["Duplicate", "copy"],
                  ["Save PNG", "down2"],
                  ["Delete", "trash"],
                ],
                (i) => {
                  if (i === 0) brief(x);
                  if (i === 1) {
                    x.keep = !x.keep;
                    dr();
                  }
                  if (i === 2) {
                    LIB.push({ ...x, id: LIB.length, name: x.name + ", copy", doc: x.doc.map((o) => ({ ...o })), ago: 0, keep: 0 });
                    dr();
                  }
                  if (i === 3) save(x);
                  if (i === 4) {
                    x.off = 1;
                    dr();
                    P.undo(`${x.name} deleted`, () => {
                      x.off = 0;
                      dr();
                    });
                  }
                },
              );
          });
        };
      q.oninput = dr;
      P.sw($(".mid .a-sw", s), (v) => {
        f = v;
        dr();
      });
      $("[data-new]", s).onclick = () => api.go("Draw", fresh());
      dr();
      return dr;
    },
  };

  P.set("drawing", [
    {
      name: "Draw, copy, paste",
      why: "The canvas is empty except for the drawing. Tools open in a wheel at the pen, and one button puts a clean white image on the clipboard for any AI.",
      tip: "Hold the right mouse button or press Tab for the wheel. Copy for AI, or the letter C, copies a real PNG. Options add numbers, a style and a written description.",
      run(pg, bar) {
        const draw = {
          ...wheel,
          n: "Draw",
          left: `<div class="a-f"><button class="a-c nm6" data-nm></button></div>`,
          mid: "",
          right: `${c("Tools", "pen", 'data-wh title="Tab"')}${c("Options", "settings", "data-op")}${CP()}`,
          run(b, s, api) {
            const r = wheel.run(b, s, api),
              nm = () => ($(".nm6", s).innerHTML = `${esc(cur().name)}${ic("down")}`);
            P.D.redo = nm;
            nm();
            $("[data-nm]", s).onclick = (e) => rename(e.currentTarget);
            $("[data-wh]", s).onclick = () => P.D.A.wheel();
            $("[data-op]", s).onclick = () => brief(cur());
            const go = () => copy(cur(), $(".cv0", b));
            $("[data-ai]", s).onclick = go;
            keyC(b, go);
            return (a) => {
              r(a);
              nm();
            };
          },
        };
        const nv = P.V["Inside a note"],
          note = {
            ...nv,
            n: "In a note",
            mid: "",
            left: `<span class="a-m">The drawing in the text follows your pen</span>`,
            right: CP(1),
            run(b, s, api) {
              const r = nv.run(b, s, api);
              $("[data-ai1]", s).onclick = () => copy(LIB[0], $(".b4", b));
              keyC(b, () => copy(LIB[0], $(".b4", b)));
              return r;
            },
          };
        P.tabs(pg, bar, [draw, shelf, note]);
      },
    },
  ]);
})();

;
/* ===== views/agent ===== */
/* Agent: talking, deciding what it may do, seeing what it did, and what runs by itself. No model is connected, answers are written examples. */
(function () {
  const { ic, $, $$, clamp, now } = O,
    { esc, c, g } = P,
    R = K.R,
    T = Z.TAU;
  const ANS = [
      [
        /plan|day|today|afternoon/i,
        "You have 3 hours 35 left. Heat view first, then Call Mom at 16:00. Read moves to 17:00, so Meal prep keeps its place.",
        ["calendar", "Move Read to 17:00"],
        "Used: today's tasks, calendar, your usual energy",
      ],
      [
        /spend|money|spent|eating|budget/i,
        "Eating out is at €194 of €200, with nine days to go. Everything else has room.",
        ["money", "Remind me at €200"],
        "Used: December payments, budgets",
      ],
      [
        /note|focus|attention|know/i,
        "You wrote that attention is a budget. Your timers agree: peaks at 10:30 and 17:20.",
        ["notes", "Open Focus has a tide"],
        "Used: two notes, seven weeks of timers",
      ],
      [
        /paper|seminar|split|break/i,
        "The seminar paper is 3 hours and due Thursday at 18:00. I would cut it in three: outline, draft, sources.",
        ["tasks", "Split it in three"],
        "Used: the task, Thursday's calendar",
      ],
    ],
    ans = (q) =>
      ANS.find((a) => a[0].test(q)) || [
        "",
        "I can do that, but not in this reference. Try the plan, the money, a note or the paper.",
        null,
        "No model is connected",
      ],
    ASK = ["Plan the afternoon", "How is eating out going?", "What do I know about focus?", "Split the seminar paper"],
    demo = `<span class="a-m">Written examples, no model connected</span>`;
  const type = (el, t, end) => {
      if (O.reduced || /still/.test(String(RQ()))) {
        el.textContent = t;
        return end && end();
      }
      const w = t.split(" ");
      let i = 0;
      el.textContent = "";
      const k = () => {
        if (!el.isConnected) return;
        el.textContent = w.slice(0, ++i).join(" ");
        i < w.length ? setTimeout(k, 42) : end && end();
      };
      k();
    },
    IC = { done: "check", "said no": "x", failed: "warn", waiting: "clock" };
  P.A = { ANS, ans, ASK, type, IC, demo };
  P.keep("agent", [
    {
      name: "Presence",
      why: "You speak and the field answers. Almost nothing on screen, and one suggestion waits when there is something worth saying.",
      mid: demo,
      tip: "Type, or press one of the questions. Hold the round button to pretend you are speaking.",
      css: `.f1{position:absolute;inset:0} .an1{position:absolute;left:50%;translate:-50%;top:52%;width:min(820px,80vw);text-align:center;display:grid;gap:18px;justify-items:center} .an1 p.sy{font-weight:250;font-size:34px;line-height:1.24;letter-spacing:-.025em;color:#fff;min-height:84px;text-wrap:balance} .an1 .a-f{min-height:52px} .in1{position:absolute;left:50%;translate:-50%;bottom:26px;width:min(760px,86vw);display:flex;gap:10px;align-items:center} .in1 .a-w{flex:1;height:62px;font-size:19px} .mc1{width:62px;height:62px;border-radius:50%;background:var(--pp);color:#1b1a18;display:grid;place-items:center;transition:.25s var(--e);touch-action:none} .mc1:active,.mc1.on{transform:scale(1.1);box-shadow:0 0 0 10px rgba(var(--warm),.12)} .qs1{position:absolute;left:0;right:0;bottom:104px;display:flex;justify-content:center;gap:6px}`,
      html: () =>
        `<div class="f1"></div><div class="an1" aria-live="polite"><p class="sy"></p><div class="a-f"></div><p class="a-m us1"></p></div><div class="qs1">${ASK.map((q) => c(q, "", `data-q="${q}"`)).join("")}</div><form class="in1"><input class="a-w" placeholder="Ask, or tell it what to do" aria-label="Message" /><button type="button" class="mc1" aria-label="Hold to speak">${ic("mic")}</button></form>`,
      run(pg) {
        const f = $(".f1", pg);
        let st = 0,
          en = 0,
          lv = 0;
        Z.g(f, 9000, () => [0, 0, 0], {
          k: 5,
          part: 40,
          pre: (t, dt) => {
            en = O.to(en, st === 1 ? 1 : st === 2 ? 0.55 : 0.12, 5, dt);
            lv = 0.5 + 0.5 * Math.sin(t * 5.1) * Math.sin(t * 2.3 + 1);
          },
          mod: (i, o, t, w, h) => {
            const a = R(i, 1) * T,
              k = i % 9,
              cx = w / 2,
              cy = h * 0.235,
              S = Math.min(h * 0.19, 170),
              r = S * (0.42 + k * 0.075) * (1 + en * 0.1 * Math.sin(t * 2 + k)),
              tilt = 0.5 + 0.42 * Math.sin(k * 1.7 + t * 0.12),
              wv = en * S * 0.2 * (0.4 + lv) * Math.sin(a * (3 + (k % 4)) + t * (2 + k * 0.4)),
              sp = a + t * (0.05 + k * 0.012) * (k % 2 ? 1 : -1),
              x = Math.cos(sp) * (r + wv),
              y = Math.sin(sp) * (r + wv) * tilt,
              q = k * 0.7 + t * 0.05;
            o.x = cx + x * Math.cos(q) - y * Math.sin(q) + (R(i, 2) - 0.5) * 5;
            o.y = cy + x * Math.sin(q) + y * Math.cos(q) + (R(i, 3) - 0.5) * 5;
            o.b = 0.35 + 0.35 * Math.sin(sp * 2 + k) + en * 0.3;
          },
        });
        const sy = $(".sy", pg),
          ac = $(".an1 .a-f", pg),
          us = $(".us1", pg),
          say = (q) => {
            st = 1;
            ac.innerHTML = "";
            us.textContent = `“${q}”`;
            sy.textContent = "";
            setTimeout(
              () => {
                const a = P.A.ans(q);
                st = 2;
                type(sy, a[1], () => {
                  st = 0;
                  us.textContent = a[3];
                  P.A.log && P.A.log(q, a);
                  if (a[2]) {
                    ac.innerHTML = (P.A.card ? P.A.card(a) : "") + c(a[2][1], "check", "data-ok", "pr") + c("Not now", "x", "data-no");
                    $("[data-ok]", ac).onclick = () => {
                      ac.innerHTML = "";
                      type(sy, "Done.");
                      P.undo(a[2][1], () => type(sy, "Put back."));
                    };
                    $("[data-no]", ac).onclick = () => {
                      ac.innerHTML = "";
                      type(sy, "All right.");
                    };
                  }
                });
              },
              O.reduced ? 0 : 700,
            );
          };
        $$("[data-q]", pg).forEach((b) => (b.onclick = () => say(b.dataset.q)));
        $(".in1", pg).onsubmit = (e) => {
          e.preventDefault();
          const i = $("input", pg);
          i.value.trim() && say(i.value.trim());
          i.value = "";
        };
        const m = $(".mc1", pg),
          dn = () => {
            st = 1;
            m.classList.add("on");
            us.textContent = "Listening (demo, the microphone stays off)";
          },
          up = () => {
            if (!m.classList.contains("on")) return;
            m.classList.remove("on");
            say(ASK[0]);
          };
        m.onpointerdown = dn;
        addEventListener("pointerup", up);
        m.onkeydown = (e) => e.key === " " && !e.repeat && (e.preventDefault(), dn());
        m.onkeyup = (e) => e.key === " " && up();
        sy.textContent = "Good afternoon. Thursday is too full, and one hour could move to Friday.";
        ac.innerHTML = c("Show me", "arrow", "data-ok", "pr") + c("Not now", "x", "data-no");
        $("[data-ok]", ac).onclick = () => say(ASK[3]);
        $("[data-no]", ac).onclick = () => {
          ac.innerHTML = "";
          type(sy, "All right.");
        };
        return typeof draw === "function" ? draw : 0;
      },
    },
    {
      name: "Runs by itself",
      why: "Automations as something you can see flowing: a trigger, a condition, the steps, and the last two weeks of runs.",
      mid: `<span class="a-m">Automations. This is a drawing, nothing runs yet</span>`,
      tip: "Choose one on the left. Click any part to change it, press Test to watch it run.",
      css: `.ls5{position:absolute;left:24px;top:4px;bottom:20px;width:320px;display:flex;flex-direction:column;gap:6px} .au5{position:relative;padding:14px 16px;border-radius:12px;text-align:left;display:grid;gap:3px} .au5:hover{background:rgba(var(--warm),.05)} .au5[aria-pressed=true]{background:rgba(var(--warm),.1)} .au5 b{font-weight:400;font-size:17.5px;color:#fff} .au5 span{color:var(--mu);font-size:15px} .au5 i{height:14px;margin-top:6px} .au5.of{opacity:.55} .fl5{position:absolute;left:372px;right:24px;top:4px;bottom:214px} .nd5{position:absolute;translate:-50% -50%;width:200px;min-height:88px;padding:15px 17px;border-radius:13px;text-align:left;background:linear-gradient(160deg,#2f3034,#222326);box-shadow:0 14px 26px #0009,inset 0 1px 0 rgba(var(--warm),.17);transition:background .25s,color .25s;z-index:2} .nd5:hover{background:#38393e} .nd5 small{display:block;color:var(--mu);font-size:14.5px;margin-bottom:4px} .nd5 b{font-weight:400;font-size:17px;line-height:1.25;color:#fff;display:block} .nd5.go{background:var(--pp)} .nd5.go *{color:#1b1a18} .nd5.pl5{background:none;box-shadow:inset 0 0 0 1px rgba(var(--warm),.18);min-height:48px;width:auto;display:flex;align-items:center;gap:8px;color:var(--tx)} .rn5{position:absolute;left:372px;right:24px;bottom:20px;height:180px;padding:20px 26px;display:grid;grid-template-rows:auto 1fr auto} .rn5 .br5{height:74px;align-self:end}`,
      html: () => `<div class="ls5"></div><section class="fl5"></section><section class="rn5 a-sm"></section>`,
      run(pg) {
        let s = 1;
        const A = D.autos,
          fl = $(".fl5", pg),
          TR = ["A photo arrives in Telegram", "Every day at 07:30", "Every Sunday at 19:00", "A task is late by a day", "I write a certain word"],
          ST = ["Ask me", "Send to Telegram", "Add a task", "Add an expense", "Write a note", "Remind me", "Wait an hour"];
        const dr = () => {
          $(".ls5", pg).innerHTML =
            A.map(
              (a, i) =>
                `<button class="au5 ${a.on ? "" : "of"}" aria-pressed="${i === s}" data-i="${i}"><b>${esc(a.name)}</b><span>${a.on ? esc(a.when) : "Resting"}</span>${g("fill", a.runs.filter(Boolean).length / 14, { n: 0.7, b: a.on ? 0.8 : 0.3 })}</button>`,
            ).join("") + `<span class="a-g"></span>${c("New automation", "plus", "data-nw")}`;
          const a = A[s],
            N = [["When", a.when, "t"], ...(a.cond ? [["Only if", a.cond, "c"]] : []), ...a.steps.map((t, i) => [i ? "Then" : "Do", t, i])],
            n = N.length + 1;
          fl.innerHTML =
            N.map(([k, t, id], i) => `<button class="nd5" data-n="${id}"><small>${k}</small><b>${esc(t)}</b></button>`).join("") +
            `<button class="nd5 pl5" data-pl>${ic("plus")}Step</button>`;
          const w = fl.clientWidth,
            h = fl.clientHeight,
            per = Math.max(2, Math.floor(w / 232)),
            rows = Math.ceil(n / per);
          $$(".nd5", fl).forEach((e, i) => {
            const r = Math.floor(i / per),
              q = i % per,
              k = r % 2 ? per - 1 - q : q;
            e.style.left = ((k + 0.5) / per) * 100 + "%";
            e.style.top = ((r + 0.5) / rows) * 100 + (rows > 1 ? 0 : q % 2 ? 9 : -9) + "%";
            e.dataset.r = r;
          });
          const ok = a.runs.filter(Boolean).length,
            bad = a.runs.length - ok;
          $(".rn5", pg).innerHTML =
            `<div class="a-f"><h1 class="a-t a-g">${a.on ? "Running" : "Resting"}</h1>${c("Test", "play", "data-ts")}${c(a.on ? "Let it rest" : "Wake it", a.on ? "pause" : "play", "data-on")}</div>${g("bars", 1, { p: a.runs.map((r, i) => (r ? 0.45 + O.jitter(i, s) * 0.5 : 0.08)).join(), n: 3, cls: "br5" })}<p class="a-m">Last ${a.runs.length} runs. ${bad ? `${bad} failed, tried again after ten minutes, then asked you.` : "None failed."}</p>`;
          $$("[data-i]", pg).forEach(
            (b) =>
              (b.onclick = () => {
                s = +b.dataset.i;
                dr();
              }),
          );
          $("[data-nw]", pg).onclick = () => {
            A.push({ id: A.length, name: "New automation", when: TR[4], cond: "", steps: [ST[0]], on: 0, runs: [] });
            s = A.length - 1;
            dr();
          };
          $("[data-pl]", fl).onclick = (e) =>
            P.menu(
              e.currentTarget,
              ST.map((x) => [x]),
              (_, t) => {
                a.steps.push(t);
                dr();
              },
            );
          $$("[data-n]", fl).forEach(
            (b) =>
              (b.onclick = () => {
                const k = b.dataset.n;
                P.menu(
                  b,
                  k === "t"
                    ? TR.map((x) => [x])
                    : k === "c"
                      ? [["It looks like a receipt"], ["It is important"], ["I am at home"], ["No condition", "x"]]
                      : [...ST.map((x) => [x]), ["Remove this step", "trash"]],
                  (_, t) => {
                    if (k === "t") a.when = t;
                    else if (k === "c") a.cond = t === "No condition" ? "" : t;
                    else if (t === "Remove this step") a.steps.splice(+k, 1);
                    else a.steps[+k] = t;
                    dr();
                  },
                );
              }),
          );
          $("[data-on]", pg).onclick = () => {
            a.on = a.on ? 0 : 1;
            dr();
          };
          $("[data-ts]", pg).onclick = () => {
            const l = $$(".nd5:not(.pl5)", fl);
            l.forEach((e, i) =>
              setTimeout(() => {
                l.forEach((q) => q.classList.remove("go"));
                e.classList.add("go");
                if (i === l.length - 1)
                  setTimeout(() => {
                    e.classList.remove("go");
                    P.undo("The test went through. Nothing was changed.", null);
                  }, 700);
              }, i * 620),
            );
          };
          O.reduced && O.kick();
        };
        dr();
        let q;
        new ResizeObserver(() => {
          clearTimeout(q);
          q = setTimeout(dr, 80);
        }).observe(fl);
        P.live(pg, 3600, {
          links: () => {
            const l = $$(".nd5", fl);
            return l
              .slice(1)
              .map((e, i) => [
                e.offsetLeft < l[i].offsetLeft - 9 ? e : l[i],
                e.offsetLeft < l[i].offsetLeft - 9 ? l[i] : e,
                5,
                l[i].classList.contains("go") ? 1 : A[s].on ? 0.6 : 0.2,
                0,
                e.dataset.r !== l[i].dataset.r,
              ]);
          },
        });
        return typeof draw === "function" ? draw : 0;
      },
    },
  ]);
})();

;
/* ===== pages/agent ===== */
/* Agent, round two. General is a presence you talk to, Automations is what runs without you. No model is connected, every answer is a written example. */
(function () {
  const { ic, $, $$, clamp, mix, to, now, clock } = O,
    { esc, c, g } = P,
    E = X.E,
    { ASK, type, ANS } = P.A,
    base = P.A.ans,
    SEE = [
      ["Tasks", "tasks", 1],
      ["Calendar", "calendar", 1],
      ["Money", "money", 1],
      ["Notes", "notes", 1],
    ],
    NEED = { calendar: "Calendar", money: "Money", notes: "Notes", tasks: "Tasks" };
  P.A.ans = (q) => {
    const a = base(q),
      n = a[2] && NEED[a[2][0]],
      s = SEE.find((x) => x[0] === n);
    return s && !s[2] ? ["", `I cannot see your ${n.toLowerCase()} right now. Turn it on above and ask again.`, null, "Nothing was read"] : a;
  };
  /* before anything changes you see the change itself */
  const row = (t, a, b) => `<div class="rw0"><span>${t}</span><s>${a}</s>${ic("arrow")}<b>${b}</b></div>`,
    CARD = {
      calendar: () => row("Read The Order of Time", "16:20", "17:00") + row("Meal prep", "18:30", "stays"),
      money: () => `<div class="rw0"><span>Eating out</span><b>€194 of €200</b></div>${g("fill", 0.97, { n: 1.2, b: 0.95, cls: "mb0" })}`,
      notes: () => `<p class="qt0">“${esc(D.notes[3].body.split("\n")[0])}”</p><div class="rw0"><span>Focus has a tide</span><b>150 words</b></div>`,
      tasks: () =>
        ["Outline, 45m", "Draft, 1h 30m", "Sources, 45m"]
          .map((x, i) => `<div class="rw0"><span>${x.split(",")[0]}</span><b>${x.split(",")[1]}</b></div>`)
          .join(""),
    },
    card = (a) => (a[2] ? `<div class="cd0">${CARD[a[2][0]]()}</div>` : "");
  P.A.card = card;
  const HIST = [
    ["Which tasks can wait?", "Sort the old photos, and the member list. Both have no date."],
    ["Remind me to call Ola", "At 19:30, after the seminar work. I put it on the ring."],
  ];
  P.A.log = (q, a) => HIST.push([q, a[1]]);
  E(
    "style",
    "",
    document.head,
    `.cd0{width:min(520px,100%);padding:12px 20px;border-radius:13px;background:#141517;box-shadow:inset 2px 3px 10px #0008;text-align:left;animation:a-in .5s cubic-bezier(.2,1,.3,1)} .rw0{display:flex;align-items:center;gap:12px;min-height:42px;font-size:16.5px;color:var(--hi)} .rw0 span{flex:1} .rw0 s{color:var(--mu)} .rw0 b{font-weight:400;color:#fff} .rw0 svg{width:16px;color:var(--mu)} .mb0{height:14px;margin-bottom:8px} .qt0{font-size:17px;color:var(--hi);line-height:1.45;padding:8px 0 4px}`,
  );
  const ST = { done: ["check", "Done"], "said no": ["x", "You said no"], failed: ["warn", "Did not work"] };
  const acts = () => {
    let B;
    const dr = () => {
      B.innerHTML = `<h1 class="a-t">What it did</h1><p class="a-m">Everything it changes is listed here and can be put back.</p>${D.acts.map((a) => `<div class="a-r" style="align-items:flex-start;padding:12px 10px" data-a="${a.id}">${ic(ST[a.state][0])}<span style="padding:0"><b style="font-weight:400;color:#fff;display:block">${esc(a.what)}</b><small style="white-space:normal;line-height:1.4;display:block">${a.at}. ${esc(a.why)}</small></span>${a.state === "done" && a.id < 4 ? c(a.back ? "Undone" : "Undo", a.back ? "" : "undo", `data-u ${a.back ? "disabled" : ""}`) : ""}</div>`).join("")}<h3>Earlier today, in words</h3>${HIST.slice(
        -4,
      )
        .map(
          ([q, a]) =>
            `<div style="padding:4px 10px 8px"><p class="a-m">“${esc(q)}”</p><p style="color:var(--hi);line-height:1.4">${esc(a)}</p></div>`,
        )
        .join("")}`;
      $$("[data-u]", B).forEach(
        (b) =>
          (b.onclick = () => {
            const a = D.acts[+b.closest("[data-a]").dataset.a];
            a.back = 1;
            dr();
            P.undo(`Put back: ${a.what}`, () => {
              a.back = 0;
              B.isConnected && dr();
            });
          }),
      );
    };
    P.sheet("", {
      on: (b) => {
        B = b;
        dr();
      },
    });
  };
  const seeBar = () => `<span class="a-m">It can see</span>${SEE.map(([n, i, on], k) => c(n, i, `data-see="${k}" aria-pressed="${!!on}"`)).join("")}`,
    seeWire = (s) =>
      $$("[data-see]", s).forEach(
        (b) =>
          (b.onclick = () => {
            const x = SEE[+b.dataset.see];
            x[2] = !x[2];
            $$(`[data-see="${b.dataset.see}"]`).forEach((q) => q.setAttribute("aria-pressed", !!x[2]));
            P.undo(x[2] ? `It can read ${x[0].toLowerCase()} again` : `${x[0]} is closed to it`, () => {
              b.click();
            });
          }),
      ),
    demo = `<span class="a-m">Written examples, no model connected</span>`;

  const pv = P.V.Presence,
    general = {
      ...pv,
      n: "General",
      mid: "",
      left: seeBar(),
      right: `${demo}${c("", "history", 'data-hs aria-label="What it did"')}`,
      css:
        pv.css +
        ` .an1 .a-f{flex-wrap:wrap;justify-content:center;width:100%} .an1 .cd0{margin:0 calc(50% - 260px)} .vs{grid-template-columns:auto 1fr auto} .an1{top:46%} &:has(.cd0) .qs1{opacity:0;pointer-events:none} .qs1{transition:opacity .25s} &:has(.cd0) .an1{top:41%;gap:12px} &:has(.cd0) .an1 p.sy{font-size:28px;min-height:0} [data-see]:not([aria-pressed=true]){opacity:.5}`,
      run(b, s, api) {
        const r = pv.run(b, s, api);
        seeWire(s);
        $("[data-hs]", s).onclick = acts;
        return r;
      },
    };
  const av = P.V["Runs by itself"],
    auto = {
      ...av,
      n: "Automations",
      mid: `<span class="a-m">A drawing of how it will work. Nothing runs yet</span>`,
      right: c("History", "history", "data-hs"),
      run(b, s, api) {
        const r = av.run(b, s, api);
        $("[data-hs]", s).onclick = acts;
        return r;
      },
    };

  /* AG7 */

  P.set("agent", [
    {
      name: "Presence and flow",
      why: "General is almost empty: a field that answers, what it may see, and the change itself before you agree. Automations is the drawing of what flows without you.",
      tip: "Ask something, then look at the card before saying yes. Close one of the four sources and ask about it. The clock opens everything it did.",
      run(pg, bar) {
        P.tabs(pg, bar, [general, auto]);
      },
    },
  ]);
})();

;
/* ===== views/money ===== */
/* Money: pace, flow, records, what comes next, and limits. Example data in euros, no bank is connected. */
(function () {
  const { ic, $, $$, clamp } = O,
    { esc, c, g } = P,
    E = X.E,
    R = K.R,
    C = D.cats.map((k) => k[0]),
    CI = ["cart", "coffee", "zap", "home"],
    m2 = (v) => "€" + (Math.abs(v) / 100).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    m0 = (v) => "€" + Math.round(Math.abs(v) / 100).toLocaleString("en-GB"),
    TD = 22,
    spent = (L, k) => -L.filter((t) => t.amt < 0 && (k == null || t.cat === k)).reduce((a, t) => a + t.amt, 0),
    inc = (L) => L.filter((t) => t.amt > 0).reduce((a, t) => a + t.amt, 0),
    LIM = D.cats.map((k) => k[2]),
    SUM = (l) => l.reduce((a, b) => a + b, 0),
    ex = `<span class="a-m">Example data, no bank connected</span>`;
  P.M = { C, CI, m2, m0, TD, spent, inc, LIM, SUM };
  P.keep("money", [
    {
      name: "In and out",
      why: "The month as a river. It comes in on the left, splits by what it was for, and what stays runs on.",
      mid: ex,
      tip: "Point at a stream. Click it to see the payments inside.",
      css: `.f2b{position:absolute;left:210px;right:470px;top:20px;bottom:30px} .sr2{position:absolute;translate:0 -50%;text-align:right;color:var(--mu);font-size:15px} .sr2 b,.ot2 b{display:block;font-weight:250;font-size:27px;letter-spacing:-.03em;color:#fff} .ot2{position:absolute;translate:0 -50%;text-align:left;padding:8px 14px;border-radius:11px;color:var(--mu);font-size:15.5px;min-width:150px} .ot2:hover{background:rgba(var(--warm),.06)} .ot2[aria-pressed=true]{background:rgba(var(--warm),.11);color:#fff} .sd2{position:absolute;right:24px;top:6px;bottom:20px;width:270px;padding:26px 12px 12px;display:flex;flex-direction:column;gap:10px} .sd2 h1,.sd2>p{padding:0 14px} .sd2 .a-r span small{display:block;min-width:0;text-align:left}`,
      html: () => `<div class="f2b"></div><aside class="sd2 a-sl"></aside>`,
      run(pg) {
        const L = D.tx,
          I = L.filter((t) => t.amt > 0).sort((a, b) => b.amt - a.amt),
          tot = inc(L),
          O2 = [...C.map((n, i) => [n, spent(L, i)]), ["Stays with you", tot - spent(L)]],
          f = $(".f2b", pg);
        let s = 4,
          hv = null;
        const lay = (l, gap) => {
            const S = SUM(l),
              u = 1 - gap * (l.length - 1);
            let y = 0;
            return l.map((v) => {
              const h = Math.max(0.008, (v / S) * u),
                r = [y, h];
              y += h + gap;
              return r;
            });
          },
          A = lay(
            I.map((t) => t.amt),
            0.12,
          ),
          B = lay(
            O2.map((o) => o[1]),
            0.055,
          ),
          cum = (l) => {
            let a = 0;
            return l.map((v) => (a += v) - v);
          },
          ca = cum(I.map((t) => t.amt)),
          cb = cum(O2.map((o) => o[1]));
        I.forEach((t, i) => {
          const e = E("div", "sr2", pg, `<b>${m0(t.amt)}</b>${esc(t.text.split(",")[0])}`);
          e.dataset.i = i;
        });
        O2.forEach(([n, v], i) => {
          const e = E("button", "ot2", pg, `<b>${m0(v)}</b>${n}`);
          e.dataset.k = i;
          e.onpointerenter = e.onfocus = () => {
            hv = i;
            O.reduced && O.kick();
          };
          e.onpointerleave = e.onblur = () => (hv = null);
          e.onclick = () => {
            s = i;
            side();
          };
        });
        const place = () => {
            const h = f.clientHeight;
            $$(".sr2", pg).forEach((e, i) => {
              e.style.top = f.offsetTop + (A[i][0] + A[i][1] / 2) * h + "px";
              e.style.right = pg.clientWidth - f.offsetLeft + 18 + "px";
            });
            $$(".ot2", pg).forEach((e, i) => {
              e.style.top = f.offsetTop + (B[i][0] + B[i][1] / 2) * h + "px";
              e.style.left = f.offsetLeft + f.clientWidth + 6 + "px";
            });
          },
          side = () => {
            $$(".ot2", pg).forEach((b, i) => b.setAttribute("aria-pressed", i === s));
            const l = L.filter((t) => t.cat === s && t.amt < 0);
            $(".sd2", pg).innerHTML =
              s < 4
                ? `<h1 class="a-t">${C[s]}</h1><p>${l.length} payments, ${m2(spent(L, s))}</p><div class="a-g a-sc">${l.map((t) => `<div class="a-r"><span>${esc(t.text)}<small>${t.day} December</small></span><small>${m2(t.amt)}</small></div>`).join("")}</div>`
                : `<h1 class="a-t">Stays with you</h1><p>${m2(O2[4][1])} so far, ${Math.round((O2[4][1] / tot) * 100)}% of what came in.</p><p>Phone and gym still take €54 before the month ends.</p><span class="a-g"></span>${c("Move €500 to savings", "arrow", 'data-work="Noted. Moving money stays with your bank."')}`;
            O.reduced && O.kick();
          };
        Z.g(f, 12500, () => [0, 0, 0], {
          k: 6,
          part: 26,
          mod: (i, o, t, w, h) => {
            const v = R(i, 1) * tot;
            let a = 0,
              b = 0;
            while (a < I.length - 1 && v > ca[a + 1]) a++;
            while (b < O2.length - 1 && v > cb[b + 1]) b++;
            const y0 = (A[a][0] + ((v - ca[a]) / I[a].amt) * A[a][1]) * h,
              y1 = (B[b][0] + ((v - cb[b]) / O2[b][1]) * B[b][1]) * h,
              u = O.reduced ? R(i, 2) : (R(i, 2) + t * 0.012 * (1 + R(i, 3))) % 1,
              e = u * u * (3 - 2 * u);
            o.x = u * w;
            o.y = y0 + (y1 - y0) * e + (R(i, 4) - 0.5) * 3;
            o.b = (hv ?? s) === b ? 0.95 : hv != null ? 0.14 : 0.36;
          },
        });
        place();
        new ResizeObserver(place).observe(f);
        side();
        return typeof draw === "function" ? draw : 0;
      },
    },
    {
      name: "The book",
      why: "Every payment on its line. Write a new one in plain words, search, change a category, take it out as a file.",
      mid: P.seg(["All", "Out", "In", "Repeats"]),
      tip: "Type 12.50 lunch and press Enter. Click a category to change it. Export gives a real CSV file.",
      css: `.tp3{position:absolute;left:24px;right:24px;top:4px;display:flex;gap:8px} .tp3 .a-w{height:58px;font-size:18px} .tb3{position:absolute;left:24px;right:24px;top:76px;bottom:20px;padding:0 10px 10px} .r3{display:grid;grid-template-columns:86px minmax(0,1fr) 170px 120px 130px 48px;align-items:center;gap:14px;min-height:54px;padding:0 14px;border-radius:10px;color:var(--tx);font-size:16.5px} .r3:not(.h3b):hover{background:rgba(var(--warm),.05)} .r3 b{font-weight:400;color:#fff} .r3 .am3{text-align:right;color:var(--hi);font-variant-numeric:tabular-nums;font-size:17.5px} .r3 .am3.in3{color:#fff;font-weight:500} .h3b{position:sticky;top:0;background:#222326;z-index:3;border-radius:0;color:var(--mu);font-size:15px;min-height:50px} .h3b button{text-align:left;color:inherit;font:inherit;min-height:44px;display:flex;align-items:center;gap:6px} .h3b button:hover{color:#fff} .h3b svg{width:14px} .r3 .dy3{color:var(--mu)}`,
      html: () =>
        `<div class="tp3"><input class="a-w a-g ad3" placeholder="Write one: 12.50 lunch" aria-label="New payment" /><input class="a-w sr3" style="width:240px;flex:none" placeholder="Search" aria-label="Search payments" />${c("Import CSV", "down2", "data-im")}${c("Export", "up2", "data-ex")}</div><section class="tb3 a-sl a-sc"></section>`,
      run(pg, bar) {
        let L = D.tx,
          f = 0,
          so = "day",
          di = -1;
        const tb = $(".tb3", pg),
          q = $(".sr3", pg),
          get = () =>
            L.filter(
              (t) =>
                (f === 0 || (f === 1 ? t.amt < 0 : f === 2 ? t.amt > 0 : t.rep)) &&
                (t.text + (C[t.cat] || "Income")).toLowerCase().includes(q.value.toLowerCase()),
            ).sort((a, b) => di * (so === "text" ? a.text.localeCompare(b.text) : a[so] - b[so])),
          draw = () => {
            const l = get();
            tb.innerHTML =
              `<div class="r3 h3b">${[
                ["day", "Day"],
                ["text", "What"],
                ["cat", "Category"],
              ]
                .map(([k, n]) => `<button data-so="${k}">${n}${so === k ? ic(di < 0 ? "down" : "up") : ""}</button>`)
                .join(
                  "",
                )}<span>From</span><button data-so="amt" style="justify-content:flex-end">${so === "amt" ? ic(di < 0 ? "down" : "up") : ""}${m2(SUM(l.map((t) => t.amt)))}</button><span></span></div>` +
              l
                .map(
                  (t) =>
                    `<div class="r3"><span class="dy3">${t.day === TD ? "Today" : t.day + " Dec"}</span><b>${esc(t.text)}</b><button class="a-c" data-ct="${t.id}" style="justify-self:start">${t.cat < 0 ? "Income" : C[t.cat]}</button><span class="a-m">${t.acc}${t.rep ? ", repeats" : ""}</span><span class="am3 ${t.amt > 0 ? "in3" : ""}">${t.amt > 0 ? "+" : ""}${m2(t.amt)}</span><button class="a-c" data-dl="${t.id}" aria-label="Remove ${esc(t.text)}">${ic("x")}</button></div>`,
                )
                .join("") +
              (l.length ? "" : `<p style="padding:40px 14px">Nothing like that this month.</p>`);
            $$("[data-so]", tb).forEach(
              (b) =>
                (b.onclick = () => {
                  if (so === b.dataset.so) di *= -1;
                  else {
                    so = b.dataset.so;
                    di = so === "text" ? 1 : -1;
                  }
                  draw();
                }),
            );
            $$("[data-ct]", tb).forEach(
              (b) =>
                (b.onclick = () => {
                  const t = L.find((k) => k.id === +b.dataset.ct);
                  P.menu(
                    b,
                    [...C, "Income"].map((n) => [n]),
                    (i) => {
                      const o = t.cat;
                      t.cat = i > 3 ? -1 : i;
                      draw();
                      P.undo(`${t.text}: ${i > 3 ? "Income" : C[i]}`, () => {
                        t.cat = o;
                        draw();
                      });
                    },
                  );
                }),
            );
            $$("[data-dl]", tb).forEach(
              (b) =>
                (b.onclick = () => {
                  const t = L.find((k) => k.id === +b.dataset.dl);
                  L.splice(L.indexOf(t), 1);
                  draw();
                  P.undo(`${t.text} removed`, () => {
                    L.push(t);
                    draw();
                  });
                }),
            );
          };
        q.oninput = draw;
        const ad = $(".ad3", pg);
        ad.onkeydown = (e) => {
          if (e.key !== "Enter") return;
          const m = ad.value.match(/(\d+(?:[.,]\d{1,2})?)/);
          if (!m) return O.toast("Add an amount, like 12.50 lunch");
          const text = ad.value.replace(m[0], "").replace(/€/g, "").trim() || "Payment",
            low = text.toLowerCase(),
            cat = /lunch|coffee|dinner|ramen|pizza|bar/.test(low)
              ? 1
              : /bus|train|taxi|fuel|ticket/.test(low)
                ? 2
                : /rent|power|phone|cloud/.test(low)
                  ? 3
                  : 0,
            [w, z = ""] = m[1].replace(",", ".").split("."),
            t = {
              id: Math.max(...L.map((k) => k.id)) + 1,
              day: TD,
              text: text[0].toUpperCase() + text.slice(1),
              cat,
              amt: -(+w * 100 + +z.padEnd(2, "0")),
              acc: "Card",
              rep: 0,
            };
          L.push(t);
          ad.value = "";
          so = "day";
          di = -1;
          draw();
          P.undo(`${t.text}, ${m2(t.amt)}, ${C[cat]}`, () => {
            L.splice(L.indexOf(t), 1);
            draw();
          });
        };
        $("[data-im]", pg).onclick = () => O.toast("Import shows the rows first and skips doubles. Demo only.");
        $("[data-ex]", pg).onclick = () => {
          const l = get(),
            a = document.createElement("a");
          a.href = URL.createObjectURL(
            new Blob(
              [
                "day,text,category,cents,from\n" +
                  l
                    .map((t) => `2026-12-${String(t.day).padStart(2, "0")},"${t.text.replace(/"/g, '""')}",${C[t.cat] || "Income"},${t.amt},${t.acc}`)
                    .join("\n"),
              ],
              { type: "text/csv" },
            ),
          );
          a.download = "december.csv";
          a.click();
          P.undo(`${l.length} rows saved as december.csv`, null);
        };
        draw();
        P.sw($(".mid .a-sw", bar), (v) => {
          f = v;
          draw();
        });
        return typeof draw === "function" ? draw : 0;
      },
    },
    {
      name: "Limits",
      why: "Each budget is a vessel. Pull its edge to change the limit, and see at once whether the month still adds up.",
      mid: P.seg(["December", "January"]),
      tip: "Drag the paper line of a vessel, or use the arrow keys. Drag one vessel's name onto another to lend it money.",
      css: `.w5{position:absolute;left:24px;right:24px;top:4px;bottom:126px;display:grid;grid-template-columns:repeat(4,1fr) 1.25fr;gap:12px} .v5{position:relative;border-radius:15px;background:#111214;box-shadow:inset 3px 4px 16px #000a;overflow:hidden;touch-action:none} .v5>i{position:absolute;inset:0} .v5 header{position:absolute;left:12px;right:12px;top:12px;z-index:4} .v5 .nm5{font-weight:300;font-size:21px;color:#fff;cursor:grab;padding:8px 10px;min-height:44px;border-radius:9px;touch-action:none} .v5 .nm5:hover{background:rgba(var(--warm),.08)} .v5 header p{padding:0 10px;font-size:15.5px} .li5{position:absolute;left:0;right:0;height:44px;translate:0 50%;cursor:ns-resize;z-index:5;transition:bottom .3s var(--e)} .dr5 .li5{transition:none} .li5::before{content:"";position:absolute;left:14px;right:14px;top:20px;height:4px;border-radius:2px;background:var(--pp);box-shadow:0 2px 8px #000} .li5 b{position:absolute;right:18px;top:-6px;font-weight:400;color:#fff;font-size:16px} .bg5b{position:absolute;left:22px;bottom:18px;z-index:4;font-weight:200;font-size:38px;letter-spacing:-.045em;color:#fff;text-shadow:0 0 12px #111214,0 0 5px #111214} .v5.ov5 .bg5b{color:#e08a6e} .v5.hot5{box-shadow:inset 0 0 0 1.5px var(--pp)} .sv5{background:linear-gradient(165deg,#27282b,#1a1b1d);box-shadow:0 16px 30px #0008,inset 0 1px 0 rgba(var(--warm),.14)} .ft5b{position:absolute;left:24px;right:24px;bottom:20px;height:92px;padding:0 30px;display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:30px} .ft5b i{height:26px}`,
      html: () =>
        `<div class="w5">${C.map((n, i) => `<section class="v5" data-drop="${i}">${g("vess", 0.5, { n: 2.6 })}<header><button class="nm5" data-i="${i}">${n}</button><p></p></header><div class="li5" role="slider" tabindex="0" aria-label="Limit for ${n}" data-i="${i}"><b></b></div><span class="bg5b"></span></section>`).join("")}<section class="v5 sv5">${g("vess", 0.74, { n: 3.4, b: 0.8 })}<header><span class="nm5" style="display:block;cursor:auto">Savings</span><p>Six months, €12,000</p></header><span class="bg5b">€8,880</span></section></div><section class="ft5b a-sm"></section>`,
      run(pg, bar) {
        let L = LIM,
          L0 = [...LIM],
          jan = 0;
        const T = D.tx,
          IN = 182000,
          MX = 50000,
          sp = (i) => (jan ? 0 : spent(T, i)),
          V = $$(".v5:not(.sv5)", pg),
          y = (v) => (v / MX) * 82,
          draw = () => {
            V.forEach((el, i) => {
              const v = $("i", el);
              v.dataset.v = Math.max(0.012, y(sp(i)) / 100);
              v.dataset.b = 0.5 + 0.4 * Math.min(1, sp(i) / L[i]);
              $(".li5", el).style.bottom = y(L[i]) + "%";
              $(".li5 b", el).textContent = m0(L[i]);
              const s = $(".li5", el);
              s.setAttribute("aria-valuenow", Math.round(L[i] / 100));
              s.setAttribute("aria-valuemin", 0);
              s.setAttribute("aria-valuemax", MX / 100);
              const left = L[i] - sp(i);
              $("header p", el).textContent = left >= 0 ? `${m0(left)} left` : `${m0(left)} over`;
              $(".bg5b", el).textContent = m0(sp(i));
              el.classList.toggle("ov5", left < 0);
            });
            const all = SUM(L),
              st = IN - all;
            $(".ft5b", pg).innerHTML =
              `<div><h1 class="a-t">${st >= 0 ? `${m0(st)} can be saved` : `${m0(st)} more than you earn`}</h1><p class="a-m">Limits ${m0(all)}, salary ${m0(IN)}</p></div>${g("fill", Math.min(1, all / IN), { n: 2 })}${c("Back to before", "undo", "data-rs")}`;
            $("[data-rs]", pg).onclick = () => {
              L0.forEach((v, i) => (L[i] = v));
              draw();
            };
            O.reduced && O.kick();
          };
        V.forEach((el, i) => {
          const s = $(".li5", el);
          s.onpointerdown = (e) => {
            e.preventDefault();
            s.focus({ preventScroll: true });
            el.classList.add("dr5");
            s.setPointerCapture(e.pointerId);
            const o = L[i],
              y0 = e.clientY;
            s.onpointermove = (q) => {
              L[i] = clamp(Math.round((o + ((y0 - q.clientY) / el.clientHeight / 0.82) * MX) / 500) * 500, 0, MX);
              draw();
            };
            s.onpointerup = () => {
              s.onpointermove = s.onpointerup = null;
              el.classList.remove("dr5");
              if (L[i] !== o)
                P.undo(`${C[i]}: ${m0(L[i])}`, () => {
                  L[i] = o;
                  draw();
                });
            };
          };
          s.onkeydown = (e) => {
            const v = { ArrowUp: 500, ArrowDown: -500, PageUp: 5000, PageDown: -5000 }[e.key];
            if (v) {
              e.preventDefault();
              L[i] = clamp(L[i] + v, 0, MX);
              draw();
            }
          };
        });
        P.drag($(".w5", pg), "button.nm5", {
          over: (el, z) => V.forEach((v) => v.classList.toggle("hot5", v === z)),
          drop: (el, z) => {
            V.forEach((v) => v.classList.remove("hot5"));
            const a = +el.dataset.i,
              b = +z.dataset.drop,
              k = 2000;
            if (a === b) return;
            L[a] -= k;
            L[b] += k;
            draw();
            P.undo(`${C[a]} lends ${C[b].toLowerCase()} €20`, () => {
              L[a] += k;
              L[b] -= k;
              draw();
            });
          },
        });
        draw();
        P.live(pg, 7200, { part: 24 });
        P.sw($(".mid .a-sw", bar), (v) => {
          jan = v;
          draw();
        });
        return typeof draw === "function" ? draw : 0;
      },
    },
  ]);
})();

;
/* ===== pages/money ===== */
/* Money, round two. The pace first, then limits, the book, the river and the numbers. Example data in euros, no bank is connected. */
(function () {
  const { ic, $, $$, clamp, mix, to } = O,
    { esc, c, g } = P,
    E = X.E,
    R = K.R,
    { C, m2, m0, TD, spent, inc, LIM, SUM } = P.M,
    MO = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  /* eleven made-up months, December comes from the payments themselves */
  const H = [...Array(11)].map((_, i) => ({
      c: [27000, 18200, 15200, 40100].map(
        (v, k) => Math.round((v * (0.74 + O.jitter(i, k + 3) * 0.5 + (k === 2 && i > 5 && i < 8 ? 0.7 : 0) + (k === 1 ? i * 0.012 : 0))) / 100) * 100,
      ),
      in: 182000 + Math.round(O.jitter(i, 9) * 4) * 12000,
    })),
    months = () => [...H, { c: C.map((_, k) => spent(D.tx, k)), in: inc(D.tx) }],
    sig = () => D.tx.map((t) => `${t.id}${t.cat}${t.amt}`).join() + LIM.join();
  const limits = { ...P.V.Limits, n: "Limits" },
    book = { ...P.V["The book"], n: "Book" },
    flow = P.fresh({ ...P.V["In and out"], n: "In and out" }, sig);

  /* MO7: pace with its payments beneath, and one bar that hands the salary out */
  const desk = {
    n: "Overview",
    css: `.l7{position:absolute;left:44px;right:520px;top:14px;z-index:3} .l7 h1{font-weight:200;font-size:72px;letter-spacing:-.055em;color:#fff;line-height:1.05} .l7 p{font-size:18.5px} .f7{position:absolute;left:44px;right:520px;top:150px;bottom:148px;touch-action:none;cursor:crosshair} .f7>span{position:absolute;color:var(--mu);font-size:15px;white-space:nowrap} .hr7{position:absolute;top:0;bottom:24px;width:1px;background:rgba(var(--warm),.45);opacity:0;pointer-events:none} .cs7{position:absolute;left:44px;right:520px;bottom:24px;display:grid;grid-template-columns:repeat(4,1fr);gap:8px} .cs7 button{padding:12px 14px;border-radius:11px;text-align:left;color:var(--mu);font-size:15px;transition:background .2s} .cs7 button:hover{background:rgba(var(--warm),.06)} .cs7 [aria-pressed=true]{background:rgba(var(--warm),.12);color:#fff} .cs7 b{display:block;font-weight:300;font-size:22px;color:#fff} .cs7 i{height:12px;margin-top:6px} .bk7{position:absolute;right:24px;top:4px;bottom:20px;width:452px;padding:18px 12px 12px;display:flex;flex-direction:column;gap:8px} .bk7 .a-sc{flex:1} .bk7 h3{font-weight:400;font-size:15px;color:var(--mu);padding:12px 14px 4px;display:flex;justify-content:space-between} .bk7 .a-r{min-height:48px;transition:background .15s,opacity .2s} .bk7 .a-r small.am{font-size:16.5px;color:var(--hi)} .bk7 .a-r.hi{background:rgba(var(--warm),.15);color:#fff}`,
    html: `<div class="l7"></div><div class="f7"><i class="hr7"></i></div><div class="cs7"></div><aside class="bk7 a-sl"><input class="a-w" placeholder="Write a payment: 12.50 lunch" aria-label="New payment" /><div class="a-sc"></div></aside>`,
    run(b, _, api) {
      let k = null,
        sh = Array(31).fill(0),
        M = 1,
        hd = null;
      const f = $(".f7", b),
        T = D.tx,
        lb = $(".bk7 .a-sc", b),
        tot = (d) => -T.filter((t) => t.amt < 0 && t.day <= d && (k == null || t.cat === k)).reduce((a, t) => a + t.amt, 0),
        lim = () => (k == null ? SUM(LIM) : LIM[k]),
        end = () => {
          const v = tot(TD),
            fx = -T.filter((t) => t.amt < 0 && t.rep && (k == null || t.cat === k)).reduce((a, t) => a + t.amt, 0);
          return v + ((v - fx) / TD) * (31 - TD) + (k == null || k === 3 ? 5400 : 0);
        },
        tg = () => [...Array(31)].map((_, i) => (i < TD ? tot(i + 1) : mix(tot(TD), end(), (i + 1 - TD) / (31 - TD))));
      const top = () => {
          const l = lim(),
            v = tot(TD),
            d = l - end();
          M = Math.max(l, end()) * 1.12;
          P.num($("h1", $(".l7", b)) || (($(".l7", b).innerHTML = "<h1></h1><p></p>"), $(".l7 h1", b)), l - v, m0);
          $(".l7 p", b).textContent =
            `left of ${m0(l)}${k == null ? "" : ` for ${C[k].toLowerCase()}`}. ${d >= 0 ? `At this pace ${m0(d)} stays.` : `At this pace it ends ${m0(d)} over.`}`;
        },
        draw = () => {
          top();
          $(".cs7", b).innerHTML = C.map(
            (n, i) =>
              `<button data-k="${i}" aria-pressed="${k === i}">${n}<b>${m0(LIM[i] - spent(T, i))}</b>left${g("fill", Math.min(1, spent(T, i) / LIM[i]), { n: 0.8 })}</button>`,
          ).join("");
          $$("[data-k]", b).forEach((e, i) => {
            e.onclick = () => {
              k = k === i ? null : i;
              draw();
              $(`[data-k="${i}"]`, b).focus({ preventScroll: true });
            };
          });
          const y = lb.scrollTop,
            ds = [...new Set(T.filter((t) => k == null || t.cat === k).map((t) => t.day))].sort((a, z) => z - a);
          lb.innerHTML = ds
            .map((d) => {
              const l = T.filter((t) => t.day === d && (k == null || t.cat === k));
              return `<h3><span>${d === TD ? "Today" : `${d} December`}</span>${l.length > 1 ? `<span>${m2(SUM(l.map((t) => t.amt)))}</span>` : ""}</h3>${l.map((t) => `<button class="a-r" data-d="${d}" data-id="${t.id}"><span>${esc(t.text)}</span><small>${t.cat < 0 ? "Income" : C[t.cat]}</small><small class="am">${t.amt > 0 ? "+" : ""}${m2(t.amt)}</small></button>`).join("")}`;
            })
            .join("");
          lb.scrollTop = y;
          $$("[data-id]", lb).forEach((e) => {
            e.onpointerenter = () => mark(+e.dataset.d, 0);
            e.onpointerleave = () => mark(null);
            e.onclick = () => {
              const t = T.find((q) => q.id === +e.dataset.id);
              P.menu(e, [...C.map((n) => [n, t.cat === C.indexOf(n) ? "check" : ""]), ["Open the book", "list"], ["Remove", "trash"]], (i) => {
                if (i === 4) return api.go("Book");
                if (i === 5) {
                  T.splice(T.indexOf(t), 1);
                  draw();
                  return P.undo(`${t.text} removed`, () => {
                    T.push(t);
                    draw();
                  });
                }
                const o = t.cat;
                t.cat = i;
                draw();
                P.undo(`${t.text}: ${C[i]}`, () => {
                  t.cat = o;
                  draw();
                });
              });
            };
          });
          $$(":scope>span", f).forEach((n) => n.remove());
          [
            [1, "1 Dec"],
            [TD, "Today"],
            [31, "31 Dec"],
          ].forEach(([d, t]) => {
            const n = E("span", "", f, t);
            n.style.cssText = `left:${((d - 1) / 30) * 100}%;bottom:-6px;translate:${d === 1 ? 0 : d === 31 ? "-100%" : "-50%"};${d === TD ? "color:var(--now)" : ""}`;
          });
          const q = E("span", "", f, `Limit ${m0(lim())}`);
          q.style.cssText = `left:0;top:${(1 - lim() / M) * (f.clientHeight - 24)}px;translate:0 -130%`;
          O.reduced && O.kick();
        },
        mark = (d, scroll) => {
          hd = d;
          const h = $(".hr7", f);
          h.style.opacity = d ? 1 : 0;
          if (d) h.style.left = ((d - 1) / 30) * 100 + "%";
          $$("[data-id]", lb).forEach((e) => e.classList.toggle("hi", +e.dataset.d === d));
          if (d && scroll) {
            const e = $(`[data-d="${d}"]`, lb);
            e && lb.scrollTo({ top: e.offsetTop - 120, behavior: O.reduced ? "auto" : "smooth" });
          }
        };
      Z.g(f, 8200, () => [0, 0, 0], {
        k: 6,
        part: 26,
        pre: (t, dt) => {
          const g0 = tg();
          sh = sh.map((v, i) => to(v, g0[i] / M, 7, dt));
        },
        mod: (i, o, t, w, h) => {
          const Q = h - 24,
            a = R(i, 1),
            q = R(i, 2),
            z = i % 10;
          if (!z) {
            o.x = a * w;
            o.y = (1 - lim() / M) * Q;
            o.b = 0.4;
            return;
          }
          const x = a * 30,
            j = Math.min(29, x | 0),
            v = mix(sh[j], sh[j + 1], x - j),
            fu = x > TD - 1,
            ln = z < 4;
          o.x = a * w;
          if (fu) {
            o.y = Q - v * Q + (q - 0.5) * ((x - TD + 1) / 9) * Q * 0.24;
            o.b = 0.4 * (1 - Math.abs(q - 0.5));
          } else {
            o.y = Q - (ln ? v : v * q) * Q + (ln ? (q - 0.5) * 2.5 : 0);
            o.b = (ln ? 0.95 : 0.1 + q * q * 0.38) * (hd && Math.abs(x - hd + 1) > 0.6 ? 0.45 : 1);
            if (Math.abs(x - TD + 1) < 0.09) {
              o.e = 1;
              o.b = 0.9;
            }
          }
        },
      });
      f.onpointermove = (e) => {
        const r = f.getBoundingClientRect();
        mark(clamp(Math.round(((e.clientX - r.left) / r.width) * 30) + 1, 1, 31), 1);
      };
      f.onpointerleave = () => mark(null);
      const ad = $(".bk7 input", b);
      ad.onkeydown = (e) => {
        if (e.key !== "Enter") return;
        const m = ad.value.match(/(\d+)(?:[.,](\d{1,2}))?/);
        if (!m) return P.undo("Add an amount, like 12.50 lunch", null);
        const tx = ad.value.replace(m[0], "").replace(/€/g, "").trim() || "Payment",
          lw = tx.toLowerCase(),
          t = {
            id: Math.max(...T.map((q) => q.id)) + 1,
            day: TD,
            text: tx[0].toUpperCase() + tx.slice(1),
            cat: /lunch|coffee|dinner|ramen|pizza/.test(lw) ? 1 : /bus|train|taxi|fuel/.test(lw) ? 2 : /rent|power|phone/.test(lw) ? 3 : 0,
            amt: -(+m[1] * 100 + +(m[2] || "0").padEnd(2, "0")),
            acc: "Card",
            rep: 0,
          };
        T.push(t);
        ad.value = "";
        draw();
        $(`[data-id="${t.id}"]`, lb)?.classList.add("pu0");
        lb.scrollTop = 0;
        P.undo(`${t.text}, ${m2(t.amt)}`, () => {
          T.splice(T.indexOf(t), 1);
          draw();
        });
      };
      draw();
      P.live($(".cs7", b), 700, { part: 0 });
      $(".cs7", b).style.position = "absolute";
      new ResizeObserver(draw).observe(f);
      return draw;
    },
  };

  const streams = {
    n: "Statistics",
    left: `<h1 class="a-t s7t"></h1>`,
    mid: P.seg(["This month", "Picked time", "In general"]),
    right: `${c("As shares", "cols", "data-sh aria-pressed=false")}`,
    css: `.sf7{position:absolute;left:44px;right:250px;top:20px;bottom:150px;touch-action:none} .sf7>u{position:absolute;top:0;bottom:0;width:1px;background:rgba(var(--warm),.4);opacity:0;text-decoration:none;pointer-events:none} .lg7{position:absolute;right:24px;width:214px;top:0;bottom:130px} .lg7 button{position:absolute;left:0;right:0;translate:0 -50%;text-align:left;padding:8px 14px;border-radius:11px;color:var(--mu);font-size:15.5px;min-height:64px;transition:background .2s,top .5s cubic-bezier(.2,1,.3,1)} .lg7 button:hover{background:rgba(var(--warm),.06)} .lg7 [aria-pressed=true]{background:rgba(var(--warm),.12);color:#fff} .lg7 b{display:block;font-weight:300;font-size:25px;letter-spacing:-.03em;color:#fff} .ax7{position:absolute;left:44px;right:250px;bottom:116px;height:22px;color:var(--mu);font-size:15px} .ax7 span{position:absolute;translate:-50%} .mb7{position:absolute;left:44px;right:250px;bottom:24px;height:72px;touch-action:none} .mb7 .bx7{position:absolute;top:-4px;bottom:-4px;border-radius:10px;background:rgba(var(--warm),.08);box-shadow:inset 0 0 0 1px rgba(var(--warm),.3);cursor:grab;transition:left .35s cubic-bezier(.2,1,.3,1),width .35s cubic-bezier(.2,1,.3,1)} .mb7.dg .bx7{transition:none} .bx7 b{position:absolute;top:0;bottom:0;width:28px;cursor:ew-resize} .bx7 b:first-child{left:-14px} .bx7 b:last-child{right:-14px} .bx7 b::after{content:"";position:absolute;left:12px;top:22px;bottom:22px;width:4px;border-radius:2px;background:var(--pp)}`,
    html: `<div class="sf7"><u></u></div><div class="lg7"></div><div class="ax7"></div><div class="mb7"><div class="bx7"><b role="slider" tabindex="0" aria-label="From"></b><b role="slider" tabindex="0" aria-label="Until"></b></div></div>`,
    run(b, s) {
      let lo = 0,
        hi = 11,
        sh = 0,
        k = null,
        hv = null,
        F = null,
        G = null,
        v = 2;
      const f = $(".sf7", b),
        mb = $(".mb7", b),
        bx = $(".bx7", b),
        N = 33;
      const month1 = () => lo === hi,
        cells = () => {
          const M = months();
          if (month1()) {
            const sc = lo === 11 ? null : M[lo].c;
            return [...Array(N)].map((_, j) => {
              const d = Math.round(1 + (j / (N - 1)) * 30);
              return C.map((_, i) =>
                sc ? (sc[i] * d) / 31 : -D.tx.filter((t) => t.cat === i && t.amt < 0 && t.day <= Math.min(d, TD)).reduce((a, t) => a + t.amt, 0),
              );
            });
          }
          return [...Array(N)].map((_, j) => {
            const x = lo + (j / (N - 1)) * (hi - lo),
              a = Math.min(hi - 1, Math.floor(x)),
              q = x - a,
              e = q * q * (3 - 2 * q);
            return C.map((_, i) => mix(M[a].c[i], M[a + 1].c[i], e));
          });
        },
        shape = () => {
          const c0 = cells(),
            mx = Math.max(...c0.map(SUM)) * 1.05 || 1;
          return c0.map((r) => {
            const t = SUM(r) || 1;
            let y = 0;
            return r.map((q) => {
              const h = sh ? q / t : q / mx,
                o = [y, h];
              y += h + (sh ? 0 : 0.012);
              return o;
            });
          });
        };
      const draw = () => {
        const M = months(),
          n = hi - lo + 1,
          T0 = shape(),
          col = hv ?? N - 1,
          x = month1() ? null : Math.round(lo + (col / (N - 1)) * (hi - lo)),
          val = C.map((_, i) => (month1() ? cells()[col][i] : hv != null ? M[x].c[i] : SUM(M.slice(lo, hi + 1).map((m) => m.c[i])))),
          all = SUM(val);
        $(".s7t", s).textContent =
          hv != null
            ? month1()
              ? `Up to ${Math.round(1 + (col / (N - 1)) * 30)} ${FULL[lo]}: ${m0(all)}`
              : `${FULL[x]}: ${m0(all)}`
            : `${month1() ? `${FULL[lo]}${lo === 11 ? " so far" : ""}` : `${FULL[lo]} to ${FULL[hi]}`}: ${m0(all)}`;
        const H0 = f.clientHeight,
          ys = T0[N - 1].map(([y, h]) => 20 + H0 - (y + h / 2) * H0);
        for (let i = 1; i < 4; i++) ys[i] = Math.min(ys[i], ys[i - 1] - 68);
        const over = 40 - ys[3];
        if (over > 0) for (let i = 3; i >= 0; i--) ys[i] = Math.max(ys[i], 40 + (3 - i) * 68);
        const L = $(".lg7", b);
        if (!L.children.length) {
          L.innerHTML = C.map((n0, i) => `<button data-k="${i}"><b></b><span></span></button>`).join("");
          $$("button", L).forEach(
            (e, i) =>
              (e.onclick = () => {
                k = k === i ? null : i;
                draw();
              }),
          );
        }
        $$("button", L).forEach((e, i) => {
          e.style.top = ys[i] + "px";
          e.setAttribute("aria-pressed", k === i);
          $("b", e).textContent = sh ? Math.round((val[i] / all) * 100) + "%" : m0(val[i]);
          $("span", e).textContent = C[i];
        });
        $(".ax7", b).innerHTML = (
          month1() ? [1, 8, 15, 22, 31].map((d) => [(d - 1) / 30, `${d}`]) : M.slice(lo, hi + 1).map((_, i) => [n > 1 ? i / (n - 1) : 0, MO[lo + i]])
        )
          .map(([p, t]) => `<span style="left:${p * 100}%">${t}</span>`)
          .join("");
        bx.style.left = (lo / 12) * 100 + "%";
        bx.style.width = (n / 12) * 100 + "%";
        $$("b", bx).forEach((h, i) => h.setAttribute("aria-valuetext", FULL[i ? hi : lo]));
        G = T0;
        O.reduced && O.kick();
      };
      Z.g(f, 11000, () => [0, 0, 0], {
        k: 7,
        part: 24,
        pre: (t, dt) => {
          if (!G) return;
          if (!F) F = G.map((r) => r.map((q) => [...q]));
          F.forEach((r, j) =>
            r.forEach((q, i) => {
              q[0] = to(q[0], G[j][i][0], 7, dt);
              q[1] = to(q[1], G[j][i][1], 7, dt);
            }),
          );
        },
        mod: (i, o, t, W, Q) => {
          if (!F) return;
          const a = R(i, 1),
            z = (i >> 1) % 4,
            u = R(i, 2),
            x = a * (N - 1),
            j = Math.min(N - 2, x | 0),
            q = x - j,
            y = mix(F[j][z][0], F[j + 1][z][0], q),
            h = mix(F[j][z][1], F[j + 1][z][1], q),
            ln = i % 5 === 0;
          o.x = a * W;
          o.y = Q - (y + h * (ln ? 0.985 : u)) * Q + (ln ? (u - 0.5) * 2 : 0);
          o.b = (ln ? 0.95 : [0.5, 0.34, 0.22, 0.42][z] * (0.55 + 0.6 * u)) * (k == null || k === z ? 1 : 0.16);
          if (ln && h < 0.004) o.b = 0.1;
        },
      });
      Z.g(mb, 1700, () => [0, 0, 0], {
        k: 8,
        part: 0,
        mod: (i, o, t, W, Q) => {
          const M = months(),
            j = (i >> 3) % 12,
            tt = SUM(M[j].c) / 150000,
            a = R(i, 1),
            u = R(i, 2);
          o.x = ((j + 0.5) / 12) * W + (a - 0.5) * (W / 12) * 0.6;
          o.y = Q - (i % 6 ? u : 1) * Math.min(1, tt) * Q;
          o.b = (i % 6 ? 0.35 : 0.9) * (j >= lo && j <= hi ? 1 : 0.3);
        },
      });
      f.onpointermove = (e) => {
        const r = f.getBoundingClientRect();
        hv = clamp(Math.round(((e.clientX - r.left) / r.width) * (N - 1)), 0, N - 1);
        if (!month1()) {
          const n = hi - lo;
          hv = Math.round((Math.round((hv / (N - 1)) * n) / n) * (N - 1));
        }
        const u = $("u", f);
        u.style.opacity = 1;
        u.style.left = (hv / (N - 1)) * 100 + "%";
        draw();
      };
      f.onpointerleave = () => {
        hv = null;
        $("u", f).style.opacity = 0;
        draw();
      };
      const seg = $$(".mid [data-i]", s),
        tell = () => {
          const i = lo === 11 && hi === 11 ? 0 : lo === 0 && hi === 11 ? 2 : 1;
          if (i !== v) {
            v = i;
            quiet = 1;
            seg[i].click();
            quiet = 0;
          }
        };
      let quiet = 0;
      const [A, B] = $$("b", bx);
      mb.onpointerdown = (p) => {
        p.preventDefault();
        const W = mb.clientWidth / 12,
          r = mb.getBoundingClientRect(),
          t = p.target,
          a = lo,
          z = hi,
          x0 = p.clientX,
          on = t.closest(".bx7");
        mb.classList.add("dg");
        if (!on) {
          lo = hi = clamp(Math.floor((p.clientX - r.left) / W), 0, 11);
        }
        const mv = (q) => {
            const d = Math.round((q.clientX - x0) / W);
            if (t === A) lo = clamp(a + d, 0, hi);
            else if (t === B) hi = clamp(z + d, lo, 11);
            else if (on) {
              lo = clamp(a + d, 0, 11 - (z - a));
              hi = lo + z - a;
            } else {
              const m = clamp(Math.floor((q.clientX - r.left) / W), 0, 11),
                s0 = clamp(Math.floor((x0 - r.left) / W), 0, 11);
              lo = Math.min(m, s0);
              hi = Math.max(m, s0);
            }
            draw();
          },
          up = () => {
            mb.classList.remove("dg");
            removeEventListener("pointermove", mv);
            removeEventListener("pointerup", up);
            tell();
          };
        addEventListener("pointermove", mv);
        addEventListener("pointerup", up);
        draw();
      };
      [A, B].forEach(
        (h, i) =>
          (h.onkeydown = (q) => {
            const d = { ArrowLeft: -1, ArrowRight: 1 }[q.key];
            if (!d) return;
            q.preventDefault();
            i ? (hi = clamp(hi + d, lo, 11)) : (lo = clamp(lo + d, 0, hi));
            draw();
            tell();
          }),
      );
      P.sw(
        $(".mid .a-sw", s),
        (i) => {
          v = i;
          if (quiet) return;
          [lo, hi] = [
            [11, 11],
            [5, 10],
            [0, 11],
          ][i];
          draw();
        },
        2,
      );
      $("[data-sh]", s).onclick = (e) => {
        sh ^= 1;
        e.currentTarget.setAttribute("aria-pressed", !!sh);
        draw();
      };
      new ResizeObserver(draw).observe(f);
      draw();
      return draw;
    },
  };
  P.set("money", [
    {
      name: "Money",
      tip: "Move along the line, or point at a payment. In Limits pull the paper line of a vessel. In Statistics drag across the small months below.",
      run(pg, bar) {
        P.tabs(pg, bar, [desk, limits, book, flow, streams]);
      },
    },
  ]);
})();

;
/* ===== views/review ===== */
/* Review: looking back so the next week starts better. All numbers are examples. */
(function () {
  const { ic, $, $$, clamp, mix, dur, to } = O,
    { esc, c, g } = P,
    E = X.E,
    R = K.R,
    T = Z.TAU,
    DN = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  /* measures: name, unit, this week by day, last week by day, better direction */
  const M = [
      ["Focus", "h", [3.2, 2.1, 4.4, 3.8, 2.6, 0.8, 1.4], [2.6, 2.9, 3.1, 1.8, 2.2, 1.2, 0.6], 1],
      ["Finished tasks", "", [5, 3, 6, 4, 5, 2, 1], [4, 4, 3, 2, 5, 1, 2], 1],
      ["Sleep", "h", [6.8, 7.2, 6.4, 7.6, 7.1, 8.2, 8.0], [7.4, 7.0, 7.1, 6.9, 7.3, 8.4, 7.8], 1],
      ["Spent", "€", [0, 0, 11, 23, 19, 49, 0], [0, 52, 62, 61, 41, 3, 53], -1],
      ["New notes", "", [2, 0, 3, 1, 1, 0, 2], [1, 1, 0, 2, 0, 0, 1], 1],
      ["Pages read", "", [12, 20, 0, 18, 24, 40, 32], [18, 22, 10, 0, 14, 30, 26], 1],
    ],
    sum = (l) => l.reduce((a, b) => a + b, 0),
    val = (m, l) => {
      const v = m[0] === "Sleep" ? sum(l) / 7 : sum(l);
      return m[1] === "h" ? dur(Math.round(v * 60)) : m[1] === "€" ? "€" + Math.round(v) : String(Math.round(v));
    };
  P.RV = { M, sum, val, DN };
  P.keep("review", [
    {
      name: "Wall",
      why: "Your approved diagrams side by side, each on the thing it shows best. Open one and it takes the wall.",
      mid: P.seg(["Time", "Energy", "Money", "Mind"]),
      tip: "Click a diagram's name to enlarge it. Escape brings the wall back.",
      css: `.w2{position:absolute;inset:4px 24px 20px;display:grid;grid-template-columns:1.25fr 1fr 1fr;grid-template-rows:1fr 1fr;gap:12px} .b2w{position:relative;border-radius:15px;background:linear-gradient(165deg,#232427,#18191b);box-shadow:0 14px 28px #0008,inset 0 1px 0 rgba(var(--warm),.12);overflow:hidden;display:flex;flex-direction:column} .b2w:first-child{grid-row:span 2} .b2w>button{display:flex;justify-content:space-between;align-items:center;min-height:54px;padding:4px 14px 0 22px;color:#fff;font-size:19px;font-weight:300;text-align:left;z-index:3} .b2w>button svg{width:17px;color:var(--mu)} .b2w>button:hover svg{color:#fff} .bx2{position:relative;flex:1;min-height:0;margin:0 14px 14px} .w2.big2{grid-template-columns:1fr;grid-template-rows:1fr} .w2.big2 .b2w:not(.up2w){display:none} .up2w{grid-row:auto!important}`,
      html: () => `<div class="w2"></div>`,
      run(pg, bar) {
        const SETS = [
            [
              ["D23", "Hours of the week"],
              ["D21", "Pace of the month"],
              ["D26", "One day"],
              ["D25", "Energy by hour"],
              ["D30", "The year so far"],
            ],
            [
              ["D31", "Rhythm over months"],
              ["D22", "Sleep, high and low"],
              ["D39", "Energy through the day"],
              ["D41", "Today's charge"],
              ["D29", "Every session"],
            ],
            [
              ["D28", "Where it goes"],
              ["D21", "Pace"],
              ["D33", "By day"],
              ["D27", "In and out"],
              ["D22", "Usual range"],
            ],
            [
              ["D40", "Subjects"],
              ["D24", "Ideas on their way"],
              ["D27", "Work and rest"],
              ["D32", "What it is built on"],
              ["D29", "Every note"],
            ],
          ],
          w = $(".w2", pg);
        let cur = 0,
          up = null;
        const draw = () => {
          w.classList.toggle("big2", up != null);
          w.innerHTML = SETS[cur]
            .map(([id, n], i) =>
              up != null && up !== i
                ? ""
                : `<section class="b2w ${up === i ? "up2w" : ""}"><button data-i="${i}" aria-label="${up === i ? "Back to the wall" : "Enlarge"}: ${n}">${n}${ic(up === i ? "x" : "expand")}</button><div class="bx2" data-u="${id}"></div></section>`,
            )
            .join("");
          $$("[data-u]", w).forEach((b) => {
            P.use(b.dataset.u, b);
            /* the money picture says what the Money page says */
            const say = () => {
              const n = [...b.querySelectorAll("*")].find((q) => !q.children.length && window.OVT && OVT[q.textContent]);
              if (n) n.textContent = OVT[n.textContent];
            };
            say();
            new MutationObserver(say).observe(b, { childList: true, subtree: true, characterData: true });
          });
          $$(":scope>section>button", w).forEach(
            (b) =>
              (b.onclick = () => {
                up = up == null ? +b.dataset.i : null;
                draw();
              }),
          );
        };
        draw();
        addEventListener("keydown", (e) => {
          if (e.key === "Escape" && up != null) {
            up = null;
            draw();
          }
        });
        P.sw($(".mid .a-sw", bar), (v) => {
          cur = v;
          up = null;
          draw();
        });
        return typeof draw === "function" ? draw : 0;
      },
    },
    {
      name: "Two weeks face to face",
      why: "This week looks at the last one across a mirror. What grew leans one way, what shrank the other.",
      mid: P.seg(["Last week", "Usual week"]),
      tip: "Pick a measure on the left. Point at a day to compare the two.",
      css: `.ls3{position:absolute;left:24px;top:4px;bottom:20px;width:370px;display:grid;align-content:space-between;gap:6px} .q3{display:grid;grid-template-columns:1fr auto;gap:2px 14px;align-items:center;padding:12px 18px;border-radius:12px;text-align:left;color:var(--mu);position:relative} .q3:hover{background:rgba(var(--warm),.05)} .q3[aria-pressed=true]{background:rgba(var(--warm),.1)} .q3 b{font-weight:300;font-size:21px;color:#fff} .q3 em{font-style:normal;font-size:17px;color:var(--hi)} .q3 i{grid-column:1/3;height:12px} .mr3b{position:absolute;left:440px;right:44px;top:96px;bottom:70px} .hd3b{position:absolute;left:440px;right:44px;top:10px;display:flex;justify-content:space-between;align-items:end} .hd3b h1{font-weight:200;font-size:44px} .sd3b{position:absolute;color:var(--mu);font-size:15.5px;left:0} .dx3{position:absolute;left:440px;right:44px;bottom:30px;display:grid;grid-template-columns:repeat(7,1fr);text-align:center;color:var(--mu)} .rd3c{position:absolute;pointer-events:none;translate:-50% 0;background:#26272a;border-radius:9px;padding:9px 13px;box-shadow:0 10px 20px #000a;color:#fff;font-size:15.5px;opacity:0;transition:opacity .15s;white-space:nowrap;z-index:4}`,
      html: () =>
        `<div class="ls3"></div><div class="hd3b"></div><div class="mr3b"><span class="sd3b" style="top:0">This week</span><span class="sd3b lw3" style="bottom:0">Last week</span><div class="rd3c"></div></div><div class="dx3">${DN.map((d) => `<span>${d}</span>`).join("")}</div>`,
      run(pg, bar) {
        let s = 0,
          us = 0,
          A = Array(7).fill(0),
          B = Array(7).fill(0),
          hv = -1;
        const mb = $(".mr3b", pg),
          oth = (m) => (us ? m[3].map((v, i) => +(v * 0.6 + m[2][6 - i] * 0.3).toFixed(1)) : m[3]),
          draw = () => {
            $(".ls3", pg).innerHTML = M.map((m, i) => {
              const a = sum(m[2]),
                b = sum(oth(m)),
                p = Math.round((a / b - 1) * 100);
              return `<button class="q3" data-i="${i}" aria-pressed="${i === s}"><b>${m[0]}</b><em>${p > 0 ? "+" : ""}${p}%</em><span>${val(m, m[2])}, before ${val(m, oth(m))}</span>${g("fill", clamp(a / (a + b), 0, 1), { n: 0.8, b: p * m[4] >= 0 ? 0.95 : 0.45 })}</button>`;
            }).join("");
            $$(".q3", pg).forEach(
              (b) =>
                (b.onclick = () => {
                  s = +b.dataset.i;
                  draw();
                  $(`.q3[data-i="${s}"]`, pg).focus();
                }),
            );
            const m = M[s],
              d = m[2].map((v, i) => v - oth(m)[i]),
              bi = d.reduce((q, v, i) => (Math.abs(v) > Math.abs(d[q]) ? i : q), 0);
            $(".hd3b", pg).innerHTML =
              `<div><h1 class="a-h">${m[0]}</h1><p>The biggest change was ${["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][bi]}.</p></div>`;
            $(".lw3", pg).textContent = us ? "Usual week" : "Last week";
            O.reduced && O.kick();
          };
        Z.g(mb, 8600, () => [0, 0, 0], {
          k: 6,
          part: 26,
          pre: (t, dt) => {
            const m = M[s],
              o = oth(m),
              x = Math.max(...m[2], ...o);
            A = A.map((v, i) => to(v, m[2][i] / x, 7, dt));
            B = B.map((v, i) => to(v, o[i] / x, 7, dt));
          },
          mod: (i, o, t, w, h) => {
            const k = i % 7,
              z = i % 12,
              a = R(i, 1),
              b = R(i, 2),
              mid = h / 2;
            if (z === 0) {
              o.x = a * w;
              o.y = mid;
              o.b = 0.5;
              return;
            }
            const up = z % 2,
              v = up ? A[k] : B[k],
              tp = z < 3,
              W = (w / 7) * 0.62;
            o.x = ((k + 0.5) / 7) * w + (a - 0.5) * W;
            o.y = mid + (up ? -1 : 1) * (6 + (tp ? 1 : b) * v * (mid - 36));
            o.b = (tp ? 1 : 0.25 + b * 0.4) * (up ? 1 : 0.55) * (hv < 0 || hv === k ? 1 : 0.35);
          },
        });
        const rd = $(".rd3c", mb);
        mb.onpointermove = (e) => {
          const r = mb.getBoundingClientRect();
          hv = clamp(Math.floor(((e.clientX - r.left) / r.width) * 7), 0, 6);
          const m = M[s],
            f = (v) => (m[1] === "h" ? dur(Math.round(v * 60)) : m[1] === "€" ? "€" + Math.round(v) : v);
          rd.style.left = ((hv + 0.5) / 7) * 100 + "%";
          rd.style.top = "calc(50% - 20px)";
          rd.style.opacity = 1;
          rd.textContent = `${DN[hv]}: ${f(m[2][hv])}, before ${f(oth(m)[hv])}`;
          O.reduced && O.kick();
        };
        mb.onpointerleave = () => {
          hv = -1;
          rd.style.opacity = 0;
        };
        draw();
        P.live(pg, 1700);
        P.sw($(".mid .a-sw", bar), (v) => {
          us = v;
          draw();
        });
        return typeof draw === "function" ? draw : 0;
      },
    },
    {
      name: "Ask it",
      why: "Build a question from words and get one large answer. The grain rearranges itself each time you change a word.",
      mid: `<span class="a-m">Example data</span>`,
      tip: "Click the underlined words. Point at the answer to read single values.",
      css: `.qs4b{position:absolute;left:44px;right:44px;top:14px;font-weight:200;font-size:46px;letter-spacing:-.035em;line-height:1.3;color:var(--mu)} .qs4b button{font:inherit;letter-spacing:inherit;color:#fff;border-bottom:1.5px solid rgba(var(--warm),.35)} .qs4b button:hover{border-color:#fff} .cv4{position:absolute;left:44px;right:44px;top:170px;bottom:130px} .cv4 span{position:absolute;color:var(--mu);font-size:15px;translate:-50%} .an4{position:absolute;left:24px;right:24px;bottom:20px;height:80px;padding:0 18px 0 28px;display:flex;align-items:center;gap:16px} .rd4{position:absolute;pointer-events:none;translate:-50% -140%;background:#26272a;border-radius:9px;padding:8px 13px;box-shadow:0 10px 20px #000a;color:#fff;opacity:0;white-space:nowrap;font-size:15.5px}`,
      html: () =>
        `<h1 class="qs4b">How does <button data-k="0"></button> change <button data-k="1"></button> over <button data-k="2"></button>?</h1><div class="cv4"><b class="rd4" style="font-weight:400"></b></div><section class="an4 a-sm"><div class="a-g"><h2 class="a-t"></h2><p class="a-m"></p></div>${c("Keep on the dashboard", "dashboard", 'data-work="Kept on Mission Control"')}</section>`,
      run(pg) {
        const Q = [
            ["focus", "sleep", "spending", "finished work", "the note count"],
            ["by hour", "by weekday", "with sleep", "day after day"],
            ["four weeks", "three months", "this year"],
          ],
          s = [0, 0, 0],
          cv = $(".cv4", pg),
          hr = (h, k) =>
            clamp(
              (Math.exp(-((h - 10.5) ** 2) / 5) + 0.7 * Math.exp(-((h - 17.3) ** 2) / 4.5)) * (k === 1 ? 0.2 : 1) +
                (k === 2 ? Math.exp(-((h - 13) ** 2) / 3) * 0.6 : 0) +
                0.04,
              0,
              1,
            );
        let V = [],
          F = [];
        const n = () => [24, 7, 40, [28, 90, 180][s[2]]][s[1]],
          build = () => {
            const N = n();
            V = [...Array(N)].map((_, i) => {
              const j = O.jitter(i, s[0] * 7 + s[2] + 1);
              if (s[1] === 0) return clamp(hr(i, s[0]) + (j - 0.5) * 0.08, 0.02, 1);
              if (s[1] === 1) return clamp(M[[0, 2, 3, 1, 4][s[0]]][2][i] / Math.max(...M[[0, 2, 3, 1, 4][s[0]]][2]) - s[2] * 0.05 * j, 0.03, 1);
              if (s[1] === 2) return clamp(0.12 + (i / N) * (s[0] === 2 ? -0.35 : 0.62) + (s[0] === 2 ? 0.45 : 0) + (j - 0.5) * 0.34, 0.03, 0.98);
              return clamp((s[0] === 4 ? i / N : 0.45 + 0.2 * Math.sin(i / (N / 9)) + (i / N) * 0.15) + (j - 0.5) * 0.3, 0.03, 1);
            });
          },
          ans = () => {
            const a = ["Focus", "Sleep", "Spending", "Finished work", "The note count"][s[0]];
            const t =
              s[1] === 0
                ? [
                    ["Two peaks, at 10:30 and 17:20", "The low after lunch is there in every week."],
                    ["Sleep has no daytime hours to show", "The small rise is an afternoon nap on Sundays."],
                    ["You spend at lunch", "Most small payments fall between 12 and 14."],
                    ["Things get finished before noon", "Six in ten are done by 12:00."],
                    ["Notes come with focus", "Most are written in the late morning."],
                  ][s[0]]
                : s[1] === 1
                  ? [`${["Wednesday", "Saturday", "Saturday", "Wednesday", "Wednesday"][s[0]]} stands out`, "The weekday matters more than the week."]
                  : s[1] === 2
                    ? [
                        s[0] === 1 ? "Of course it does" : s[0] === 2 ? `${a} falls after good nights` : `${a} rises with sleep`,
                        "Forty days, one point each. A link is not yet a cause.",
                      ]
                    : [s[0] === 4 ? "It grows steadily" : `${a} moves in waves of about nine days`, "The last weeks sit a little higher."];
            $(".an4 h2", pg).textContent = t[0];
            $(".an4 p", pg).textContent = t[1];
          },
          draw = () => {
            $$("[data-k]", pg).forEach((b) => (b.textContent = Q[+b.dataset.k][s[+b.dataset.k]]));
            build();
            ans();
            $$("span", cv).forEach((e) => e.remove());
            (s[1] === 0
              ? [0, 6, 12, 18, 23].map((h) => [(h + 0.5) / 24, h + ":00"])
              : s[1] === 1
                ? DN.map((d, i) => [(i + 0.5) / 7, d])
                : s[1] === 2
                  ? [
                      [0.06, "5 hours"],
                      [0.5, "7 hours"],
                      [0.94, "9 hours"],
                    ]
                  : [
                      [0.04, "then"],
                      [0.97, "now"],
                    ]
            ).forEach(([x, t]) => {
              const e = E("span", "", cv, t);
              e.style.left = x * 100 + "%";
              e.style.bottom = "-26px";
            });
            O.reduced && O.kick();
          };
        Z.g(cv, 9200, () => [0, 0, 0], {
          k: 5,
          part: 28,
          pre: (t, dt) => {
            if (F.length !== V.length) F = V.map((v, i) => F[Math.floor((i / V.length) * F.length)] ?? 0);
            F = F.map((v, i) => to(v, V[i], 6, dt));
          },
          mod: (i, o, t, w, h) => {
            const N = F.length,
              a = R(i, 1),
              b = R(i, 2),
              H = h - 6;
            if (!N) return;
            if (s[1] === 2) {
              const k = i % N,
                r = Math.sqrt(b) * 13;
              o.x = ((k + 0.5) / N) * w + Math.cos(a * T) * r;
              o.y = H - F[k] * H + Math.sin(a * T) * r;
              o.b = 1 - b * 0.55;
              return;
            }
            if (s[1] === 1) {
              const k = i % N,
                tp = i % 9 === 0;
              o.x = ((k + 0.5) / N) * w + (a - 0.5) * (w / N) * 0.6;
              o.y = H - (tp ? 1 : b) * F[k] * H;
              o.b = tp ? 1 : 0.25 + b * 0.4;
              return;
            }
            const x = a * (N - 1),
              k = Math.min(N - 2, x | 0),
              q = x - k,
              e = q * q * (3 - 2 * q),
              v = mix(F[k], F[k + 1], e),
              ln = i % 3 === 0;
            o.x = ((x + 0.5) / N) * w;
            o.y = H - (ln ? v : v * b) * H + (ln ? (b - 0.5) * 2 : 0);
            o.b = ln ? 0.95 : 0.12 + b * 0.35;
          },
        });
        draw();
        $$("[data-k]", pg).forEach(
          (b) =>
            (b.onclick = () =>
              P.menu(
                b,
                Q[+b.dataset.k].map((x) => [x]),
                (i) => {
                  s[+b.dataset.k] = i;
                  draw();
                },
              )),
        );
        const rd = $(".rd4", cv);
        cv.onpointermove = (e) => {
          const r = cv.getBoundingClientRect(),
            N = V.length,
            k = clamp(Math.floor(((e.clientX - r.left) / r.width) * N), 0, N - 1);
          rd.style.left = ((k + 0.5) / N) * 100 + "%";
          rd.style.top = (1 - V[k]) * r.height + "px";
          rd.style.opacity = 1;
          const v = V[k];
          rd.textContent = `${
            s[1] === 0
              ? k + ":00"
              : s[1] === 1
                ? DN[k]
                : s[1] === 2
                  ? (5 + (k / N) * 4)
                      .toFixed(1)
                      .replace(".", "h ")
                      .replace(/h (\d)/, (_, x) => `h ${Math.round(x * 6)}m`) + " sleep"
                  : `day ${k + 1}`
          }: ${s[0] === 2 ? "€" + Math.round(v * 60) : s[0] === 3 ? Math.round(v * 9) + " tasks" : s[0] === 4 ? Math.round(v * (s[1] === 3 ? 48 : 5)) + " notes" : dur(Math.round(v * (s[1] === 0 ? 55 : s[0] === 1 ? 540 : 270)))}`;
        };
        cv.onpointerleave = () => (rd.style.opacity = 0);
        return typeof draw === "function" ? draw : 0;
      },
    },
    {
      name: "Sunday in five steps",
      why: "Not a report but a short ritual. Look, close what is open, keep one thought, choose three things, begin.",
      mid: `<span class="a-m">About eight minutes</span>`,
      tip: "Go on with Enter or the button. You can stop at any step, it waits for you.",
      css: `.pr5b{position:absolute;left:44px;right:44px;top:10px;height:54px;display:grid;grid-template-columns:repeat(5,1fr);gap:14px} .pr5b button{position:relative;text-align:left;color:var(--mu);font-size:16px;padding-top:20px;min-height:52px} .pr5b button i{position:absolute;left:0;right:0;top:4px;height:12px} .pr5b [aria-current]{color:#fff} .st5b{position:absolute;left:50%;translate:-50%;top:84px;bottom:96px;width:min(1080px,90vw)} .st5b>div{height:100%;display:flex;flex-direction:column;justify-content:center;gap:26px;animation:a-in .5s var(--e)} .st5b h1{font-weight:200;font-size:48px;text-align:center} .st5b h1+p{text-align:center;font-size:19px;margin-top:-14px} .wg5{height:270px;flex:none} .op5{display:grid;gap:4px} .op5 .a-r{min-height:58px;font-size:17.5px} .op5 .a-f{margin-left:auto} .st5b textarea{height:190px;padding:26px 28px;font-size:24px;font-weight:300;line-height:1.5} .ch5b{display:flex;flex-wrap:wrap;gap:9px;justify-content:center} .ch5b button{padding:17px 22px;border-radius:13px;font-size:18px;color:var(--tx);background:#26272a;box-shadow:0 8px 16px #0007,inset 0 1px 0 rgba(var(--warm),.13);transition:.25s var(--e)} .ch5b button:hover{background:#303136;color:#fff} .ch5b [aria-pressed=true]{background:var(--pp);color:#1b1a18;transform:translateY(-3px)} .nv5{position:absolute;left:0;right:0;bottom:28px;display:flex;justify-content:center;gap:8px}`,
      html: () =>
        `<div class="pr5b"></div><div class="st5b"></div><div class="nv5">${c("Back", "left", "data-bk")}${P.b("Go on", "arrow", "data-go", "pp")}</div>`,
      run(pg) {
        const N = ["Look", "Close", "Keep", "Choose", "Plan"];
        let s = 0,
          th = "",
          best = 0;
        const op = D.tasks
            .filter((t) => t.day != null && t.day < 5 && t.col !== "Done")
            .slice(0, 4)
            .map((t) => ({ t, a: null })),
          pick = new Set([1, 3]),
          cand = D.tasks.filter((t) => t.col !== "Done").slice(0, 9),
          draw = () => {
            best = Math.max(best, s);
            $(".pr5b", pg).innerHTML = N.map(
              (n, i) =>
                `<button data-i="${i}" ${i === s ? 'aria-current="step"' : ""}>${g("fill", i < s ? 1 : i === s ? 0.5 : 0, { n: 0.9, b: i <= s ? 0.9 : 0.4 })}${n}</button>`,
            ).join("");
            $$("[data-i]", $(".pr5b", pg)).forEach(
              (b) =>
                (b.onclick = () => {
                  s = +b.dataset.i;
                  draw();
                }),
            );
            const B = $(".st5b", pg);
            B.innerHTML = `<div>${[() => `<h1 class="a-h">This was your week</h1><p>18 hours of focus, 26 tasks, 7h 20m of sleep a night.</p>${g("bars", 1, { p: M[0][2].map((v) => (v / 4.8).toFixed(2)).join(), n: 7, cls: "wg5" })}`, () => `<h1 class="a-h">Four things stayed open</h1><p>Each one goes somewhere, or goes away.</p><div class="op5">${op.map((o, i) => `<div class="a-r"><span ${o.a === 2 ? 'style="opacity:.4;text-decoration:line-through"' : ""}>${esc(o.t.title)}</span><span class="a-f">${["Next week", "Later", "Let go"].map((x, k) => `<button class="a-c" data-o="${i}" data-a="${k}" aria-pressed="${o.a === k}">${x}</button>`).join("")}</span></div>`).join("")}</div>`, () => `<h1 class="a-h">One thing worth keeping</h1><p>It becomes a note in Zettelkasten.</p><textarea class="a-w" aria-label="One thing worth keeping" placeholder="What did this week teach you?">${esc(th)}</textarea>`, () => `<h1 class="a-h">Three things for next week</h1><p>${pick.size} of 3 chosen, ${dur(cand.filter((_, i) => pick.has(i)).reduce((a, t) => a + t.len, 0))} in all.</p><div class="ch5b">${cand.map((t, i) => `<button data-c="${i}" aria-pressed="${pick.has(i)}">${esc(t.title)}</button>`).join("")}</div>`, () => `<h1 class="a-h">Give them a day</h1><p>28 December to 3 January. Drag, or let it choose the empty days.</p><div class="np5" style="height:380px;position:relative"></div>`][s]()}</div>`;
            $$("[data-o]", B).forEach(
              (b) =>
                (b.onclick = () => {
                  op[+b.dataset.o].a = +b.dataset.a;
                  const k = [b.dataset.o, b.dataset.a];
                  draw();
                  $(`[data-o="${k[0]}"][data-a="${k[1]}"]`, pg)?.focus();
                }),
            );
            $$("[data-c]", B).forEach(
              (b) =>
                (b.onclick = () => {
                  const i = +b.dataset.c;
                  if (pick.has(i)) pick.delete(i);
                  else if (pick.size < 3) pick.add(i);
                  else return O.toast("Three is enough. Take one away first.");
                  draw();
                  $(`[data-c="${i}"]`, pg)?.focus();
                }),
            );
            const np = $(".np5", B);
            if (np)
              P.RV.week(np, () =>
                [...cand.filter((_, i) => pick.has(i)), ...op.filter((o) => o.a === 0).map((o) => o.t)].filter((t, i, a) => a.indexOf(t) === i),
              );
            const t = $("textarea", B);
            if (t) t.oninput = () => (th = t.value);
            $("[data-bk]", pg).style.visibility = s ? "" : "hidden";
            const go = $("[data-go]", pg);
            (go.querySelector("span") || go).textContent = s === 4 ? "Begin the week" : "Go on";
            O.reduced && O.kick();
          },
          on = () => {
            if (s === 4) {
              P.undo("Review saved. See you on Sunday.", null);
              return;
            }
            s++;
            draw();
          };
        draw();
        P.live(pg, 3200);
        $("[data-go]", pg).onclick = on;
        $("[data-bk]", pg).onclick = () => {
          s = Math.max(0, s - 1);
          draw();
        };
        addEventListener("keydown", (e) => {
          if (e.key === "Enter" && e.target === document.body) on();
        });
        return typeof draw === "function" ? draw : 0;
      },
    },
  ]);
})();

;
/* ===== pages/review ===== */
/* Review, round two. Numbers you can question, a Sunday that ends in a plan, and a wall of diagrams. All numbers are examples. */
(function () {
  const { ic, $, $$, clamp, mix, dur, to } = O,
    { esc, c, g } = P,
    E = X.E,
    { M, sum, val, DN } = P.RV,
    DATE = ["28 Dec", "29 Dec", "30 Dec", "31 Dec", "1 Jan", "2 Jan", "3 Jan"];
  /* next week: what already stands there, and where the chosen things go */
  const FIX = [
      [
        ["Lecture", 120],
        ["Gym", 60],
      ],
      [["Velvet call", 45]],
      [
        ["Lecture", 120],
        ["Seminar", 90],
      ],
      [["New Year's Eve", 240]],
      [["Day off", 300]],
      [["Long run", 90]],
      [["Weekly review", 30]],
    ],
    PLAN = new Map(),
    load = (d) => FIX[d].reduce((a, x) => a + x[1], 0) + [...PLAN].filter(([, x]) => x === d).reduce((a, [t]) => a + t.len, 0);
  E(
    "style",
    "",
    document.head,
    `.wk0{position:absolute;inset:0;display:flex;flex-direction:column;gap:12px;text-align:left} .tr0{display:flex;flex-wrap:wrap;gap:8px;align-items:center;min-height:52px} .tr0 .a-m{margin-right:4px} .pl0{min-height:48px;padding:7px 15px;border-radius:10px;background:var(--pp);color:#1b1a18;font-size:15.5px;line-height:1.2;cursor:grab;touch-action:none;box-shadow:0 8px 14px #0007;text-align:left} .pl0 small{opacity:.62;font-size:14px;display:block} .dy0{flex:1;min-height:0;display:grid;grid-template-columns:repeat(7,1fr);gap:8px} .dz0{position:relative;border-radius:12px;background:#121315;box-shadow:inset 2px 3px 10px #0008;padding:12px 8px 8px;display:flex;flex-direction:column;gap:6px;overflow:hidden;transition:box-shadow .2s,background .2s} .dz0>i{position:absolute;inset:0} .dz0.hot{box-shadow:inset 0 0 0 1.5px var(--pp);background:#1a1b1d} .dz0 header{position:relative;padding:0 6px 4px;color:#fff;font-size:17px;display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;z-index:2} .dz0 header small{color:var(--mu);font-size:14px} .dz0 p{position:relative;z-index:2;padding:7px 9px;border-radius:8px;background:rgba(40,41,45,.9);color:var(--tx);font-size:15px;line-height:1.2;text-align:left!important;margin:0!important} .dz0 .pl0{position:relative;z-index:2;width:100%;padding:7px 9px;font-size:15px}`,
  );
  P.RV.week = (host, get) => {
    const L0 = () => get(),
      draw = () => {
        const l = L0();
        [...PLAN.keys()].forEach((t) => l.includes(t) || PLAN.delete(t));
        const chip = (t) =>
            `<button class="pl0" data-t="${t.id}" aria-label="${esc(t.title)}, ${PLAN.has(t) ? DN[PLAN.get(t)] : "no day yet"}. Press for days">${esc(t.title)}<small>${dur(t.len)}</small></button>`,
          un = l.filter((t) => !PLAN.has(t));
        host.innerHTML = `<div class="wk0"><div class="tr0" data-drop="-1"><span class="a-m">${l.length ? (un.length ? "Without a day" : "Everything has a day") : "Nothing chosen, and that is allowed"}</span>${un.map(chip).join("")}<span class="a-g"></span>${un.length ? c("Find the empty days", "auto", "data-af") : PLAN.size ? c("Start over", "undo", "data-cl") : ""}</div><div class="dy0">${DN.map(
          (n, d) =>
            `<section class="dz0" data-drop="${d}">${g("vess", Math.min(0.96, load(d) / 420), { n: 0.9, b: 0.4 })}<header>${n}<small>${DATE[d]}</small></header>${FIX[d].map(([x, m]) => `<p>${x}<br><span class="a-m">${dur(m)}</span></p>`).join("")}${l
              .filter((t) => PLAN.get(t) === d)
              .map(chip)
              .join("")}</section>`,
        ).join("")}</div></div>`;
        const set = (t, d, quiet) => {
            const o = PLAN.get(t);
            d < 0 ? PLAN.delete(t) : PLAN.set(t, d);
            draw();
            if (!quiet)
              P.undo(d < 0 ? `${t.title} has no day` : `${t.title}: ${DN[d]}`, () => {
                o == null ? PLAN.delete(t) : PLAN.set(t, o);
                draw();
              });
          },
          tk = (e) => l.find((t) => t.id === +e.dataset.t);
        P.drag(host.firstChild, ".pl0", {
          over: (el, z) => $$(".dz0", host).forEach((q) => q.classList.toggle("hot", q === z)),
          drop: (e, z) => {
            $$(".dz0", host).forEach((q) => q.classList.remove("hot"));
            z && set(tk(e), +z.dataset.drop);
          },
          click: (e) =>
            P.menu(e, [...DN.map((n, d) => [n, "", load(d) ? dur(load(d)) : "free"]), ["No day", "x"]], (i) => set(tk(e), i > 6 ? -1 : i)),
        });
        const af = $("[data-af]", host),
          cl = $("[data-cl]", host);
        if (af)
          af.onclick = () => {
            const was = new Map(PLAN);
            un.forEach((t) => {
              const d = [0, 1, 2, 5, 6, 3, 4].sort((a, b) => load(a) + (a === 4 || a === 3 ? 200 : 0) - load(b) - (b === 4 || b === 3 ? 200 : 0))[0];
              PLAN.set(t, d);
            });
            draw();
            P.undo("Placed in the lightest days", () => {
              PLAN.clear();
              was.forEach((d, t) => PLAN.set(t, d));
              draw();
            });
          };
        if (cl)
          cl.onclick = () => {
            PLAN.clear();
            draw();
          };
        O.reduced && O.kick();
      };
    draw();
    return draw;
  };

  /* RV6 stats: both on one tab. The question waits below and rises when you want it */
  const stats = {
    n: "Stats",
    css: `.a6,.b6{position:absolute;left:0;right:0} @media(max-height:760px){.a6 .q3{padding:5px 18px} .a6 .q3 i{display:none} .a6 .ls3{gap:0}} .a6{top:0;bottom:92px;transition:opacity .3s,translate .5s cubic-bezier(.2,1,.3,1)} .b6{bottom:20px;height:72px;left:24px;right:24px;border-radius:15px;background:linear-gradient(165deg,#2a2b2f,#1c1d1f);box-shadow:0 -10px 34px #0007,inset 0 1px 0 rgba(var(--warm),.16);overflow:hidden;transition:height .6s cubic-bezier(.2,1,.3,1),left .5s,right .5s,bottom .5s;z-index:6} .b6>button{position:absolute;left:0;right:0;top:0;height:72px;padding:0 24px;display:flex;align-items:center;gap:14px;text-align:left;font-size:19px;color:var(--mu);z-index:9} .b6>button b{font-weight:300;font-size:22px;color:#fff} .b6>button svg:last-child{margin-left:auto;transition:rotate .4s} .b6>button:hover{color:#fff} .b6 .in6{position:absolute;left:0;right:0;top:62px;bottom:0;opacity:0;visibility:hidden;transition:opacity .3s} .up6 .b6{height:calc(100% - 24px)} .up6 .b6>button svg:last-child{rotate:180deg} .up6 .in6{opacity:1;visibility:visible;transition-delay:.15s} .up6 .a6{opacity:0;translate:0 -24px;visibility:hidden}`,
    html: `<div class="a6"></div><section class="b6"><button aria-expanded="false">${ic("search")}<b>Ask it</b><span>How does focus change by hour over four weeks?</span>${ic("up")}</button><div class="in6"></div></section>`,
    run(b, _, api) {
      P.mount($(".a6", b), P.V["Two weeks face to face"], api);
      const B = $(".b6>button", b);
      let on = 0,
        m = 0;
      const set = (v) => {
        on = v;
        b.classList.toggle("up6", !!v);
        B.setAttribute("aria-expanded", !!v);
        if (v && !m) {
          m = 1;
          P.mount($(".in6", b), { ...P.V["Ask it"], mid: "" }, api);
        }
        $("span", B).textContent = v ? "Change the underlined words" : "How does focus change by hour over four weeks?";
        O.reduced && O.kick();
      };
      B.onclick = () => set(on ^ 1);
      addEventListener("keydown", (e) => {
        if (e.key === "Escape" && on && !b.closest("[hidden]")) set(0);
      });
    },
  };
  const sunday = { ...P.V["Sunday in five steps"], n: "Sunday" },
    wall = { ...P.V.Wall, n: "Wall" };

  /* RV7 stats: one sentence holds the question and the comparison */

  /* RV7 Sunday: looking back on the left, the coming week on the right */

  /* RV7 wall: your own arrangement */

  P.set("review", [
    {
      name: "Stats, Sunday, wall",
      why: "Two weeks face to face, and the question waits underneath: press it and it rises over the whole page. Sunday keeps its five calm steps, the last one now plans the next week.",
      tip: "Press Ask it, Escape lowers it again. On Sunday go to the last step and drag the chosen things onto days.",
      run(pg, bar) {
        P.tabs(pg, bar, [stats, sunday, wall]);
      },
    },
  ]);
})();

;
/* ===== views/graph ===== */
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

;
/* ===== pages/graph ===== */
/* Knowledge graph, round two. The whole field first, then half map and half reading once a note is chosen. */
(function () {
  const { ic, $, $$, clamp, mix, to } = O,
    { esc, c, g } = P,
    N = D.notes,
    S = D.subjects,
    { map, labels, pan, near, why, rad, POS, CSS, SUG, LK } = P.G,
    TI = { Permanent: "notes", Literature: "file", Fleeting: "zap" },
    first = (n) => n.body.replace(/\[\[|\]\]/g, "").split("\n")[0],
    qn = RQ().get("note"),
    took = [],
    no = [];
  const link = (k, re) => {
      took.push(k);
      const [a, b] = SUG[k];
      N[a].links.push(b);
      LK.push([a, b]);
      re();
      P.undo(`Linked ${N[a].title} and ${N[b].title}`, () => {
        took.splice(took.indexOf(k), 1);
        N[a].links = N[a].links.filter((x) => x !== b);
        LK.splice(
          LK.findIndex((l) => l[0] === a && l[1] === b),
          1,
        );
        re();
      });
    },
    left = () => SUG.map((_, i) => i).filter((i) => !took.includes(i) && !no.includes(i));

  const field = {
    n: "Map",
    css: `${CSS} .gl0.hit{color:#1b1a18;background:var(--pp);border-radius:8px;text-shadow:none;opacity:1!important} .lf6{position:absolute;left:24px;top:4px;z-index:5;display:flex;flex-direction:column;gap:8px;transition:opacity .3s} .lf6 label{display:flex;align-items:center;gap:10px;width:270px;padding:0 14px} .lf6 input{flex:1;min-width:0;height:50px} .sj6{position:relative;display:grid;gap:2px;width:210px} .sj6 button{min-height:42px;display:flex;align-items:center;gap:12px;padding:0 12px;border-radius:9px;color:var(--mu);font-size:16px;text-align:left} .sj6 button:hover{color:#fff;background:rgba(var(--warm),.05)} .sj6 [aria-pressed=true]{color:#fff} .sj6 i{width:44px;height:18px} .zz6 .a-c{background:#2a2b2e} .zz6{position:absolute;left:24px;bottom:22px;display:flex;gap:6px;z-index:6} .rd6{position:absolute;right:24px;top:4px;bottom:20px;width:calc(46% - 24px);padding:26px clamp(26px,3.2vw,52px) 18px;display:flex;flex-direction:column;gap:6px;translate:calc(100% + 40px) 0;transition:translate .6s cubic-bezier(.2,1,.3,1),visibility .6s;visibility:hidden;z-index:5} .spl .rd6{translate:0;visibility:visible} .rd6 .tx6{flex:1;padding:18px 4px 20px 0} .rd6 .cr6{display:flex;gap:4px;align-items:center;min-height:44px} .rd6 .cr6 .a-m{flex:1;padding-left:8px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap} .nb6{position:relative;height:96px;overflow:auto;display:flex;gap:8px;flex:none;scrollbar-width:none} .nb6 button{flex:0 0 206px;border-radius:11px;padding:12px 14px;text-align:left;background:rgba(var(--warm),.06);font-size:16px;color:#fff;line-height:1.25;transition:background .2s,translate .3s cubic-bezier(.2,1,.3,1);display:flex;flex-direction:column;justify-content:space-between} .nb6 button:hover{background:rgba(var(--warm),.15);translate:0 -2px} .nb6 small{color:var(--mu);font-size:14px;line-height:1.3} .a-lk.at{background:var(--pp);color:#1b1a18;border-radius:3px} .st6{background:#17181ae0;border-radius:12px;padding:0 6px;position:absolute;left:calc(27% + 12px);bottom:22px;translate:-50%;z-index:6;opacity:0;pointer-events:none;transition:opacity .3s} .spl .st6{opacity:1;pointer-events:auto} .spl .sj6{opacity:0;pointer-events:none;visibility:hidden} .mp0{transition:none} .gl0{transition:opacity .25s,color .2s,background .2s} .sm6{position:absolute;right:24px;bottom:22px;z-index:4;transition:opacity .3s} .spl .sm6{opacity:0;pointer-events:none}`,
    html: `<div class="mp0"></div><div class="lf6"><label class="a-w">${ic("search")}<input placeholder="Light up a word" aria-label="Light up a word" /></label><div class="sj6" role="group" aria-label="Subjects">${["Everything", ...S].map((s, i) => `<button data-i="${i}">${g("dust", 1, { n: 0.3, b: i ? 0.75 : 0.45 })}<span>${s}</span></button>`).join("")}</div></div><div class="zz6">${c("", "minus", 'aria-label="Smaller" data-z=".8"')}${c("", "plus", 'aria-label="Larger" data-z="1.25"')}${c("", "expand", 'aria-label="Show everything" data-z="0"')}</div><div class="st6">${P.seg(["All", "Two steps", "One step"])}</div><div class="sm6"></div><article class="rd6 a-sl"></article>`,
    run(b, _, api) {
      const st = { x: 0, y: -8, z: 1, on: null, hot: null, lock: null, sug: 1, took },
        m = $(".mp0", b),
        rd = $(".rd6", b),
        H = [];
      let dp = 0,
        sj = 0,
        wd = "";
      const kick = () => O.reduced && O.kick();
      const vis = () => {
        const k = st.lock;
        if (k != null && dp) {
          const a = near(k),
            d = a.flatMap(near);
          st.on = new Set([k, ...a, ...(dp === 1 ? d : [])]);
        } else
          st.on = wd
            ? new Set(N.filter((n) => (n.title + n.body).toLowerCase().includes(wd)).map((n) => n.id))
            : sj
              ? new Set(N.filter((n) => n.subject === sj - 1).map((n) => n.id))
              : null;
        $$(".gl0", m).forEach((q) => q.classList.toggle("hit", !!wd && st.on.has(+q.dataset.note)));
        kick();
      };
      const cam = (k) => {
          const w = m.clientWidth,
            h = m.clientHeight;
          st.z = 1.25;
          st.x = -w * 0.23 - (POS[k][0] - 0.5) * w * st.z;
          st.y = -(POS[k][1] - 0.46) * h * st.z;
        },
        open = (k, bk) => {
          if (!bk && st.lock != null && st.lock !== k) H.push(st.lock);
          st.lock = st.hot = k;
          b.classList.add("spl");
          cam(k);
          vis();
          read(k);
        },
        shut = () => {
          if (st.lock == null) return;
          st.hot = st.lock = null;
          H.length = 0;
          b.classList.remove("spl");
          Object.assign(st, { x: 0, y: -8, z: 1 });
          vis();
        };
      const read = (k) => {
        const n = N[k],
          l = near(k);
        rd.innerHTML = `<div class="cr6">${c("", "left", `data-bk aria-label="Back" ${H.length ? "" : "disabled"}`)}<span class="a-m">${H.length ? `From ${esc(N[H.at(-1)].title)}` : `${n.type}, ${S[n.subject]}`}</span>${c("Write", "pen", "data-w")}${c("", "x", 'data-x aria-label="Back to the whole map"')}</div><h1 class="a-h">${esc(n.title)}</h1><div class="a-sc a-tx tx6">${P.md(n.body)}</div><p class="a-m">${l.length ? "Beside it, and why" : "Not connected to anything yet"}</p><div class="nb6">${l.map((j) => `<button data-note="${j}">${esc(N[j].title)}<small>${why(k, j)}</small></button>`).join("")}</div>`;
        rd.firstElementChild.parentNode.classList.remove("a-in2");
        void rd.offsetWidth;
        rd.classList.add("a-in2");
        $("[data-x]", rd).onclick = shut;
        $("[data-bk]", rd).onclick = () => H.length && open(H.pop(), 1);
        $("[data-w]", rd).onclick = () => (P.href = "notes.html");
        $$("[data-note]", rd).forEach((q) => {
          q.onclick = () => open(+q.dataset.note);
          q.onpointerenter = () => (st.hot = +q.dataset.note);
          q.onpointerleave = () => (st.hot = st.lock);
        });
      };
      map(m, st, 8200);
      labels(m, st, open);
      $$(".gl0", m).forEach((q) => {
        q.addEventListener("pointerenter", () => {
          if (st.lock == null) return;
          st.hot = +q.dataset.note;
          $$(".a-lk,.nb6 button", rd).forEach((l) => l.classList.toggle("at", l.dataset.note === q.dataset.note));
        });
        q.addEventListener("pointerleave", () => {
          if (st.lock == null) return;
          st.hot = st.lock;
          $$(".at", rd).forEach((l) => l.classList.remove("at"));
        });
      });
      pan(m, st, shut);
      $$("[data-z]", b).forEach(
        (q) =>
          (q.onclick = () => {
            const k = +q.dataset.z;
            if (!k) {
              shut();
              Object.assign(st, { x: 0, y: -8, z: 1 });
            } else {
              const f = clamp(st.z * k, 0.6, 3.2) / st.z;
              st.x *= f;
              st.y *= f;
              st.z *= f;
            }
            kick();
          }),
      );
      P.pick($(".sj6", b), (v) => {
        sj = v;
        vis();
      });
      const i = $(".lf6 input", b);
      i.oninput = () => {
        wd = i.value.trim().toLowerCase();
        vis();
      };
      i.onkeydown = (e) => {
        if (e.key === "Enter" && st.on?.size) {
          open([...st.on][0]);
          i.value = wd = "";
          vis();
        }
        if (e.key === "Escape") {
          i.value = wd = "";
          vis();
        }
      };
      P.sw($(".st6 .a-sw", b), (v) => {
        dp = v;
        vis();
      });
      const sm = () => {
        const n = left().length;
        $(".sm6", b).innerHTML = n ? c(`${n} links are missing`, "link", "data-gp") : "";
        const q = $("[data-gp]", b);
        if (q) q.onclick = () => api.go("Missing links");
      };
      sm();
      P.live($(".sj6", b), 500, { part: 0 });
      addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !b.closest("[hidden]") && e.target.tagName !== "INPUT") shut();
      });
      if (qn) open(+qn);
      return (a) => {
        sm();
        if (a != null) open(a);
        else vis();
      };
    },
  };

  const gaps = {
    n: "Missing links",
    css: `.pr6{position:absolute;left:24px;top:4px;bottom:20px;right:400px;display:flex;flex-direction:column;gap:10px} .pr6>p{padding:0 4px 4px} .cd6{position:relative;flex:1;max-height:230px;min-height:150px;display:grid;grid-template-columns:1fr 1.1fr 1fr;align-items:center;gap:20px;padding:20px 30px;transition:opacity .3s,translate .4s cubic-bezier(.2,1,.3,1)} .cd6 .nn6{text-align:left;display:grid;gap:4px;padding:10px 0;color:var(--mu);font-size:15.5px;line-height:1.35} .cd6 .nn6 b{font-weight:300;font-size:21px;color:#fff;line-height:1.2} .cd6 .nn6:hover b{text-decoration:underline;text-underline-offset:5px;text-decoration-thickness:1px} .cd6 .nn6:last-of-type{text-align:right} .cd6 .ce6{display:grid;justify-items:center;gap:12px;text-align:center;z-index:2} .cd6 .ce6 p{text-shadow:0 0 6px #1e1f22,0 0 6px #1e1f22,0 0 10px #1e1f22} .or6{position:absolute;right:24px;top:4px;bottom:20px;width:356px;padding:24px 14px;display:flex;flex-direction:column;gap:4px} .or6 h1,.or6>p{padding:0 14px} .or6 .a-r{min-height:60px} .or6 .a-r small{white-space:normal} .a-r span b{display:block;font-weight:400}`,
    html: `<section class="pr6"></section><aside class="or6 a-sl"></aside>`,
    run(b, _, api) {
      let hv = null;
      const dr = () => {
        const l = left();
        $(".pr6", b).innerHTML = `<p class="a-m">Pairs that may belong together. These are written examples, no model reads your notes.</p>${
          l
            .map((k) => {
              const [x, y, w] = SUG[k];
              return `<section class="cd6 a-sl" data-k="${k}"><button class="nn6" data-note="${x}"><b>${esc(N[x].title)}</b>${esc(first(N[x]))}</button><div class="ce6"><p class="a-l">${w}</p><div class="a-f">${c("Link them", "link", "data-y", "pr")}${c("No", "x", "data-n")}</div></div><button class="nn6" data-note="${y}"><b>${esc(N[y].title)}</b>${esc(first(N[y]))}</button></section>`;
            })
            .join("") || `<section class="cd6 a-sl" style="grid-template-columns:1fr"><p class="a-t">Nothing is missing right now.</p></section>`
        }`;
        const o = N.filter((n) => !near(n.id).length);
        $(".or6", b).innerHTML =
          `<h1 class="a-t">${o.length ? `${o.length} ${o.length > 1 ? "notes stand" : "note stands"} alone` : "No note stands alone"}</h1><p class="a-m">Link one, or leave it. A gift list does not need friends.</p><div class="a-g a-sc" style="margin-top:12px">${o.map((n) => `<button class="a-r" data-lk="${n.id}">${ic(TI[n.type])}<span><b>${esc(n.title)}</b><small>${esc(first(n))}</small></span></button>`).join("")}</div>`;
        $$("[data-note]", b).forEach((q) => (q.onclick = () => api.go("Map", +q.dataset.note)));
        $$(".cd6[data-k]", b).forEach((q) => {
          const k = +q.dataset.k;
          q.onpointerenter = () => (hv = k);
          q.onpointerleave = () => (hv = null);
          $("[data-y]", q).onclick = () => {
            hv = k;
            q.classList.add("pu0");
            setTimeout(() => link(k, dr), O.reduced ? 0 : 520);
          };
          $("[data-n]", q).onclick = () => {
            no.push(k);
            dr();
            P.undo("Not suggested again", () => {
              no.splice(no.indexOf(k), 1);
              dr();
            });
          };
        });
        $$("[data-lk]", b).forEach(
          (q) =>
            (q.onclick = () => {
              const n = N[+q.dataset.lk];
              P.menu(
                q,
                N.filter((x) => x !== n)
                  .slice(0, 9)
                  .map((x) => [esc(x.title), TI[x.type]]),
                (_, t) => {
                  const y = N.find((x) => esc(x.title) === t);
                  n.links.push(y.id);
                  LK.push([n.id, y.id]);
                  dr();
                  P.undo(`Linked ${n.title} and ${y.title}`, () => {
                    n.links.pop();
                    LK.pop();
                    dr();
                  });
                },
              );
            }),
        );
      };
      dr();
      P.live(b, 2600, {
        links: () =>
          $$(".cd6[data-k]", b).flatMap((q) => {
            const [x, y] = $$(".nn6", q),
              h = +q.dataset.k === hv;
            return [
              [x, $(".ce6 .a-f", q), h ? 6 : 3, h ? 1 : 0.4],
              [$(".ce6 .a-f", q), y, h ? 6 : 3, h ? 1 : 0.4],
            ];
          }),
      });
      return dr;
    },
  };

  P.set("graph", [
    {
      name: "Map, then map and page",
      why: "The whole field is the start. Choose a note and the map slides aside and moves to it, while the page opens on the right. The map keeps following what you read.",
      tip: "Click a note to split the screen, Escape brings the whole map back. Rest on a link to light its place. Search lights up words.",
      run(pg, bar) {
        P.tabs(pg, bar, [field, gaps]);
      },
    },
  ]);
})();
