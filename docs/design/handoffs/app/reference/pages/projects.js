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
      const q = new URLSearchParams(location.search).get("p");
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
