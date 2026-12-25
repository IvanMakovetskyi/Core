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
