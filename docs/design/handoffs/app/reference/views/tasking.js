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
