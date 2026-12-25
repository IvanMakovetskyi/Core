/* Overview: the approved Fold layout, rebuilt from the approved shared components. Every control here comes from the library. */
(function () {
  const { ic, $, $$, clamp, mix, clock, dur } = O,
    { esc, c, g } = P,
    E = X.E,
    R = K.R,
    NOW = O.now,
    WD = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  /* ring, column, list and capture all read this one day */
  const make = Z.day,
    DAY = make();
  const T = DAY.T;
  /* each mounted planner keeps its own list of the same tasks, so one that is leaving never meets a new task */ Z.day = () => {
    const own = [...T],
      q = Object.create(DAY, { T: { value: own }, ok: { get: () => DAY.ok, set: (v) => (DAY.ok = v) } });
    q.add = (...a) => {
      const t = DAY.add(...a);
      own.push(t);
      return t;
    };
    return q;
  };
  const ORG = O.tasks;
  const TITLE = Object.fromEntries(ORG.map((t) => [t.id, t]));
  /* the money texts of the approved examples follow the numbers of the Money page */
  const swap = (s) => Object.entries(window.OVT).reduce((a, [k, v]) => a.replaceAll(k, v), s),
    fix = (el) => {
      const w = document.createTreeWalker(el, 4);
      let n;
      while ((n = w.nextNode())) {
        const v = swap(n.data);
        if (v !== n.data) n.data = v;
      }
      $$("[aria-label]", el).forEach((e) => {
        const a = e.getAttribute("aria-label"),
          v = swap(a);
        if (a !== v) e.setAttribute("aria-label", v);
      });
    },
    watch = (el) => {
      fix(el);
      new MutationObserver(() => fix(el)).observe(el, { childList: true, subtree: true, characterData: true });
    };
  /* what a key opens. Several pictures answer different questions about the same thing */
  const KEYS = [
    [
      "Money",
      [
        ["Day by day", "W21"],
        ["The pace", "D21"],
        ["One limit", "D41"],
      ],
      "money",
      "Open Money",
    ],
    [
      "Week",
      [
        ["Best hours", "W22"],
        ["Focus timer", "W26"],
        ["Habits", "W27"],
      ],
      "review",
      "Open Review",
    ],
    [
      "Goals",
      [
        ["How far", "D24"],
        ["Balance", "D27"],
        ["The year", "D30"],
      ],
      "projects",
      "Open Projects",
    ],
    [
      "Energy",
      [
        ["Today", "D25"],
        ["Sleep", "W28"],
        ["Ahead or behind", "D39"],
      ],
      "review",
      "Open Review",
    ],
    [
      "Notes",
      [
        ["To sort", "W25"],
        ["Subjects", "D40"],
      ],
      "quicknote",
      "Open Quicknote",
    ],
  ];
  const css = `--gp:14px; .o-s{position:absolute;top:4px;bottom:20px;transition:left var(--mv),width var(--mv)} --mv:.56s cubic-bezier(.4,0,.1,1); &.dg .o-s,&.dg .o-s *{transition:none} &.dg{cursor:col-resize;user-select:none} .o-p{border-radius:16px;overflow:hidden;background:linear-gradient(160deg,#26272a,#1a1b1d);box-shadow:0 16px 30px #0007,inset 0 1px 0 rgba(var(--warm),.12)} .o-h{position:absolute;top:0;bottom:0;left:0} .o-h>.hs{position:absolute;inset:0;transition:opacity .35s} .o-h>.hs.out{opacity:0} .o-h>.R22{inset:auto;top:calc(50% - 5px);left:var(--cx);width:var(--rq);height:var(--rq)!important;margin:calc(var(--rq)/-2) 0 0 calc(var(--rq)/-2);transition:left var(--mv),opacity .35s} .o-h>.C23{inset:66px 6px 74px;height:auto!important} .o-v{position:absolute;left:14px;top:8px;z-index:8} .o-v .a-sw button{display:flex;align-items:center;gap:8px;min-height:46px} .o-v svg{width:18px} .o-l{position:absolute;left:16px;bottom:14px;z-index:8} .o-l small{color:var(--mu);font-size:15px} .o-n{position:absolute;top:50%;translate:0 -50%;max-height:calc(100% - 40px);overflow:auto;scrollbar-width:none;transition:opacity .3s .3s,visibility 0s .3s} .o-n.off{opacity:0;visibility:hidden;transition:opacity .14s,visibility 0s .14s} .o-n>h2{padding:0 14px 12px} .o-n .T21{position:static;height:auto;min-height:0;display:block;overflow:visible} .o-n .tk{width:100%} @media(max-width:1240px){.o-n .tk{--c:minmax(0,1fr) 0 52px 82px} .o-n .td{white-space:nowrap} .o-k .five .ky .n{font-size:19px} .o-k .five .ky{padding:10px 11px} .o-n .tk>canvas{opacity:0} .o-n .tk:active>canvas{opacity:1}} .o-n .tr{height:56px;--on:0;transition:background .18s,opacity .4s,max-height .5s var(--e)} .o-n .tr.go{height:auto} .o-n .tt{transition:translate .24s var(--e)} .o-n .tm0{position:absolute;left:50px;right:150px;bottom:8px;display:block;pointer-events:none} .o-n .tm0 dl{display:block;height:19px;padding:0!important;opacity:0;translate:0 5px;white-space:nowrap;text-overflow:ellipsis;transition:opacity .18s,translate .24s var(--e)} .o-n .tm0 dt,.o-n .tm0 dl>div:nth-child(-n+2){display:none} .o-n .tm0 dl>div,.o-n .tm0 dd{display:inline;font-size:14.5px;color:var(--mu)} .o-n .tm0 dl>div:last-child::before{content:"";display:inline-block;width:3px;height:3px;border-radius:50%;background:var(--mu);margin:0 8px 4px} .o-n .tr:is(:hover,:has(:focus-visible)){background:rgba(var(--warm),.06)} .o-n .tr:is(:hover,:has(:focus-visible)) .tt{translate:0 -9px} .o-n .tr:is(:hover,:has(:focus-visible)) dl{opacity:1;translate:0} .o-n .ta{transition:opacity .18s,transform .24s var(--e)} .o-n .tr:focus-within:not(:hover,:has(:focus-visible)) :is(.tw,.td){opacity:1} .o-n .tr:focus-within:not(:hover,:has(:focus-visible)) :is(.ta,dl){opacity:0;pointer-events:none} .o-k .K21{position:absolute;inset:0;height:auto;display:block} .o-k .five{width:100%;height:100%;max-width:none;grid-template-columns:1fr;grid-template-rows:repeat(5,minmax(0,1fr));gap:10px} .o-k .ky{height:auto;min-height:0;padding:12px 14px;border-radius:13px;background:linear-gradient(160deg,#26272a,#1c1d20);box-shadow:0 10px 20px #0006,inset 0 1px 0 rgba(var(--warm),.1);transition:background .2s,color .2s} .o-k .ky:hover{background:#2b2c30} .o-k .ky .s,.o-k .ky .n{transform-origin:0 0;transition:translate var(--mv),scale var(--mv)} .o-k .ky .n{font-size:25px;margin-top:0} .o-k .ky .z{top:64px;bottom:10px;height:auto;right:auto;width:var(--zw);transition:opacity .3s .26s} .o-k.sm .z{opacity:0;transition:opacity .12s} .o-k.sm .ky .s{translate:0 var(--dy)} .o-k.sm .ky .n{translate:0 var(--dy);scale:var(--ns)} .o-k .ky::after{content:"";position:absolute;left:0;top:50%;width:3px;height:0;translate:0 -50%;border-radius:3px;background:var(--pp);transition:height var(--mv)} .o-k .ky[aria-pressed=true]{background:#303135} .o-k .ky[aria-pressed=true]::after{height:34px} .o-w .iw{position:absolute;top:0;bottom:0;right:0} .o-w header{position:absolute;left:22px;right:12px;top:10px;height:52px;display:flex;align-items:center;gap:6px;z-index:8} .o-w header .ic{flex:none} .o-w header h2{margin-right:8px} .o-w header .a-sw button{padding:0 11px} .o-w .hw{position:absolute;inset:68px 0 0} .o-w .hw>div{position:absolute;inset:0;height:auto!important;animation:o-f .34s both} .o-w .iw{opacity:0;transition:opacity .2s} .o-w.on .iw{opacity:1;transition:opacity .3s .14s} .o-w .wg::before{display:none} .o-w .wg{left:4px;right:4px;top:0;height:calc(100% - 16px)} .o-w .wg.one{height:68px} @keyframes o-f{from{opacity:0}} .o-d{position:absolute;top:4px;bottom:20px;width:14px;z-index:9;cursor:col-resize;touch-action:none;transition:left var(--mv),opacity .3s} &.dg .o-d{transition:none} .o-d::after{content:"";position:absolute;left:5px;top:50%;width:4px;height:54px;margin-top:-27px;border-radius:4px;background:rgba(var(--warm),.24);transition:.25s} .o-d:is(:hover,:focus-visible)::after,&.dg .o-d::after{height:112px;margin-top:-56px;background:var(--pp)} .o-d:focus-visible{outline:none}`;
  E(
    "style",
    "",
    document.head,
    `.dy9{position:relative;display:flex} .dy9 button{position:relative;width:46px;height:54px;display:grid;place-content:center;text-align:center;color:var(--mu);font-size:14px;line-height:1.15;border-radius:9px;transition:background .2s,color .2s} .dy9 button b{font-weight:400;font-size:17px;color:var(--hi)} .dy9 button:hover{background:rgba(var(--warm),.07);color:#fff} .dy9 [aria-current]{color:#fff} .dy9 [aria-current] b{color:var(--now)} @media(max-width:1240px){.dy9 button{width:38px}} .clear .o-k,.clear .o-w,.clear .o-d{opacity:0!important;pointer-events:none;visibility:hidden}`,
  );
  const days = `<div class="dy9" role="group" aria-label="Days">${D.days.map((d, i) => `<button data-i="${i}" ${i === 1 ? 'aria-current="date"' : ""} aria-label="${WD[i]} ${21 + i} December">${d}<b>${21 + i}</b></button>`).join("")}</div>`;
  P.set("overview", [
    {
      name: "Fold on the shared library",
      why: "",
      tip: "Press a stat, hold it to peek. Pull the divider. Type any letter to write. Space clears the screen, Alt 1 to 5 opens a stat.",
      mid: days,
      css,
      html: `<section class="o-s o-p o-day" aria-label="Day planner"><div class="o-h"></div><div class="o-v">${P.seg(["Circle", "Column"])}</div><div class="o-l"></div><div class="o-n"></div></section><section class="o-s o-p o-w" aria-label="Open stat"><div class="iw"><header></header><div class="hw"></div></div></section><div class="o-d" role="separator" aria-orientation="vertical" tabindex="0" aria-label="Share the space" aria-valuemin="0" aria-valuemax="100"></div><div class="o-s o-k"><div></div></div>`,
      run(pg, bar) {
        const day = $(".o-day", pg),
          host = $(".o-h", pg),
          nx = $(".o-n", pg),
          wd = $(".o-w", pg),
          kb = $(".o-k", pg),
          dv = $(".o-d", pg),
          iw = $(".iw", pg),
          app = pg.parentNode;
        let rq = 400,
          view = 0,
          open = null,
          sub = [0, 0, 0, 0, 0],
          ratio = 0.47,
          slim = 0,
          rail = 1,
          shown = null;
        /* places */
        const lay = () => {
          const W = pg.clientWidth,
            pad = 24,
            clr = app.classList.contains("clear"),
            on = open != null && !clr,
            rw = !rail || clr ? 0 : on ? 98 : W < 1300 ? 120 : 164,
            rx = W - pad - rw,
            tot = (rw ? rx - 12 : W - pad) - pad,
            pw = !on ? tot : slim ? 310 : clamp(tot * ratio, 310, tot - 414),
            wide = !on && tot > 860,
            st = (e, x, w) => {
              e.style.left = x + "px";
              e.style.width = Math.max(0, w) + "px";
            };
          st(day, pad, pw);
          st(kb, rw ? rx : W + 12, rw || 120);
          kb.style.opacity = rw ? 1 : 0;
          kb.inert = !rw;
          kb.classList.toggle("sm", on);
          kb.style.setProperty("--dy", (pg.clientHeight - 64) / 10 - 36 + "px");
          kb.style.setProperty("--ns", W < 1300 ? 0.86 : 0.66);
          kb.style.setProperty("--zw", (W < 1300 ? 120 : 164) - 20 + "px");
          /* the panel is a door: its frame slides with the planner's edge, what is inside already has its final size */
          st(wd, pad + pw + (on ? 14 : 0), on ? tot - pw - 14 : 0);
          if (on) iw.style.width = tot - pw - 14 + "px";
          wd.classList.toggle("on", on);
          wd.inert = !on;
          dv.style.left = pad + pw + "px";
          dv.style.opacity = on ? 1 : 0;
          dv.style.pointerEvents = on ? "" : "none";
          dv.tabIndex = on ? 0 : -1;
          dv.setAttribute("aria-valuenow", Math.round((pw / tot) * 100));
          const hw = wide ? pw * 0.475 : pw,
            full = W - 2 * pad - 176;
          rq = Math.max(120, Math.min(hw - 40, pg.clientHeight - 74, full * 0.475 - 40));
          host.style.width = hw + "px";
          host.style.setProperty("--cx", hw / 2 + "px");
          host.style.setProperty("--rq", rq + "px");
          nx.classList.toggle("off", !wide);
          if (wide) Object.assign(nx.style, { left: hw + 8 + "px", width: pw * 0.525 - 34 + "px" });
          const v = on && slim ? 1 : view;
          if (v !== shown) plan(v);
          return { pw, tot };
        };
        /* the approved ring and column. Switching unrolls the same blocks as grain */
        const plan = (v, quiet) => {
          const was = shown;
          shown = v;
          $$(".hs", host).forEach((e) => {
            e.classList.add("out");
            setTimeout(() => e.remove(), quiet ? 0 : 340);
          });
          const e = E("div", "hs out", host);
          P.use(v ? "C23" : "R22", e);
          requestAnimationFrame(() => setTimeout(() => e.classList.remove("out"), quiet || was == null ? 0 : 420));
          if (was != null && !quiet && !O.reduced) roll = [performance.now(), v];
          O.reduced && O.kick();
        };
        let roll = null;
        X.cv(host, (x, w, h) => {
          if (!roll) return;
          const s = (performance.now() - roll[0]) / 950;
          if (s > 1) return (roll = null);
          const S = rq / 2 - 16,
            L = T.filter((t) => t.e > 780),
            A = (m) => (m / 1440) * Z.TAU - Z.TAU / 4,
            y0 = 82,
            H = h - 172;
          for (let i = 0; i < 3400; i++) {
            const t = L[i % L.length],
              m = mix(t.s, t.e, R(i, 1)),
              a = A(m),
              r = S * (0.84 + 0.11 * R(i, 2)),
              rx = w / 2 + Math.cos(a) * r,
              ry = h / 2 - 5 + Math.sin(a) * r,
              cx = 110 + R(i, 2) * (w - 134),
              cy = y0 + ((m - 780) / 570) * H,
              q = clamp((s - ((m - 780) / 660) * 0.28) / 0.66, 0, 1),
              e = q * q * (3 - 2 * q),
              k = roll[1] ? e : 1 - e;
            const now = t.now && m < NOW;
            x.fillStyle = `rgba(${now ? "255,122,60" : "255,246,232"},${((t.done ? 0.25 : 0.75) * Math.min(1, s * 7, (1 - s) * 7)).toFixed(2)})`;
            x.fillRect(mix(rx, cx, k), mix(ry, cy, k), 1.5, 1.5);
          }
        });
        /* undo for every change made on the planner */
        const snap = () => T.map((t) => ({ t, s: t.s, e: t.e, done: t.done, title: t.title })),
          back = (S) => {
            T.splice(0, T.length, ...S.map((q) => Object.assign(q.t, { s: q.s, e: q.e, done: q.done, title: q.title })));
            plan(shown, 1);
            list();
          },
          act = (fn, text) => {
            const S = snap();
            fn();
            DAY.ok = null;
            plan(shown, 1);
            list();
            P.undo(text, () => back(S));
          };
        let S0;
        const begin = () => (S0 = snap()),
          end = () =>
            setTimeout(() => {
              if (!S0) return;
              const old = S0,
                map = new Map(old.map((q) => [q.t, q])),
                ch = T.filter((t) => {
                  const q = map.get(t);
                  return !q || q.s !== t.s || q.e !== t.e;
                });
              S0 = null;
              if (!ch.length) return;
              const a = ch.find((t) => !map.has(t)) || ch[0],
                n = ch.length - 1;
              list();
              P.undo(
                `${map.has(a) ? a.title : "New task"}, ${clock(a.s)} to ${clock(a.e)}${n ? `. ${n} other${n > 1 ? "s" : ""} made room` : ""}`,
                () => back(old),
              );
            });
        host.addEventListener("pointerdown", begin, true);
        addEventListener("pointerup", end);
        host.addEventListener("keydown", (e) => /Arrow(Left|Right|Up|Down)|[+=-]/.test(e.key) && !S0 && begin(), true);
        host.addEventListener("keyup", end);
        /* the list beside it: approved rows, with the times of the planner */
        const nextFree = (len) => DAY.gaps(15).find(([a, b]) => b - a >= Math.min(len, 30)) || [O.bed, 1440],
          list = () => {
            const L = T.filter((t) => !t.done).sort((a, b) => a.s - b.s),
              known = L.filter((t) => TITLE[t.id]).slice(0, 5),
              extra = L.filter((t) => !TITLE[t.id]).slice(0, 4),
              free = DAY.gaps(1).reduce((a, [s, e]) => a + e - s, 0);
            O.tasks = known.map((t) => ({ ...TITLE[t.id], title: t.title, s: t.s, e: t.e, done: false }));
            nx.innerHTML = `<h2 class="a-t">Next <span class="a-m">${dur(free)} still open</span></h2><div class="hl"></div>${extra.map((t) => `<button class="a-r" data-x="${t.id}">${ic("circle")}<span>${esc(t.title)}</span><small>${clock(t.s)}, ${dur(t.e - t.s)}</small></button>`).join("")}`;
            if (known.length) {
              const h = $(".hl", nx);
              P.use("T21", h);
              $$(".tr", h).forEach((r) => {
                const t = known.find((q) => q.id === r.dataset.id);
                $$(".ta button", r).forEach((b) => (b.onclick = () => (b.dataset.n === "Change time" ? card(t) : away(t, b.dataset.n === "Later"))));
                r.oncontextmenu = (e) => {
                  e.preventDefault();
                  menu({ x: e.clientX, y: e.clientY }, t);
                };
                new MutationObserver(() => {
                  const ok = r.classList.contains("ok");
                  if (t.done !== ok) {
                    t.done = ok;
                    O.reduced && O.kick();
                  }
                }).observe(r, { attributes: true, attributeFilter: ["class"] });
              });
            }
            $$("[data-x]", nx).forEach((b) => (b.onclick = () => card(T.find((t) => t.id === b.dataset.x))));
            later();
            O.tasks = ORG;
            O.reduced && O.kick();
          };
        const away = (t, keep) =>
            act(
              () => {
                T.splice(T.indexOf(t), 1);
                if (keep) LT.push([t.title, t.e - t.s]);
              },
              keep ? `${t.title} waits under Later` : `${t.title} deleted`,
            ),
          menu = (at, t) =>
            P.menu(
              at,
              [
                ["Open", "expand"],
                ["Ten minutes later", "clock"],
                ["To Later", "later"],
                ["Delete", "trash"],
              ],
              (i) => (i === 0 ? card(t) : i === 1 ? act(() => DAY.move(t, t.s + 10, DAY.snap()), `${t.title} moved`) : away(t, i === 2)),
            );
        host.addEventListener("contextmenu", (e) => {
          const b = e.target.closest(".bk"),
            t = b && T.find((q) => q.id === b.dataset.id);
          if (t && !t.done) {
            e.preventDefault();
            S0 = null;
            menu({ x: e.clientX, y: e.clientY }, t);
          }
        });
        const card = (t) => {
          let B;
          const put = (fn, text) => {
              act(fn, text);
              dr();
            },
            dr = () => {
              B.innerHTML = `<p class="a-m">${t.now ? "Running now" : `Starts in ${dur(Math.max(0, t.s - NOW))}`}</p><input class="a-t" aria-label="Title" value="${esc(t.title)}" style="font-size:26px;width:calc(100% - 40px)" /><div class="lns">${P.line("Start", clock(t.s), "s", "clock")}${P.line("Length", dur(t.e - t.s), "l", "rings")}</div><span class="a-g"></span><div class="a-f">${P.b("Done", "check", "data-ok", "pp")}${c("Later", "later", "data-la")}${c("", "trash", 'data-de aria-label="Delete"')}</div>`;
              Z.wire(B);
              $("input", B).onchange = (e) => {
                const v = e.target.value.trim();
                v && act(() => (t.title = v), "Renamed");
              };
              const st = [-30, -15, 15, 30, 60].filter((d) => t.s + d > NOW),
                ls = [15, 30, 45, 60, 90, 120];
              P.lines(B, {
                s: [st.map((d) => clock(t.s + d)), (i) => put(() => DAY.move(t, t.s + st[i], DAY.snap()), `${t.title} moved`)],
                l: [ls.map(dur), (i) => put(() => DAY.size(t, t.s + ls[i], DAY.snap()), `${t.title}, ${dur(ls[i])}`)],
              });
              $("[data-ok]", B).onclick = () => {
                P.unsheet();
                act(() => (t.done = true), `${t.title} is done`);
              };
              $("[data-la]", B).onclick = () => {
                P.unsheet();
                away(t, 1);
              };
              $("[data-de]", B).onclick = () => {
                P.unsheet();
                away(t);
              };
            };
          P.sheet("", {
            on: (b) => {
              B = b;
              dr();
            },
          });
        };
        /* tasks without a time */
        const LT = D.tasks
            .filter((t) => t.day == null && t.col !== "Done")
            .slice(0, 3)
            .map((t) => [t.title, t.len]),
          later = () => {
            const l = $(".o-l", pg);
            l.innerHTML = LT.length ? c(`Later <small>${LT.length}</small>`, "later", "data-lt") : "";
            const b = $("button", l);
            if (b)
              b.onclick = () =>
                P.menu(
                  b,
                  LT.map(([n, m]) => [esc(n), "", dur(m)]),
                  (i) => {
                    const [n, m] = LT[i],
                      [a] = nextFree(m),
                      old = [...LT];
                    const S = snap();
                    LT.splice(i, 1);
                    DAY.add(Math.ceil(a / 5) * 5, m, n);
                    plan(shown, 1);
                    list();
                    P.undo(`${n}, ${clock(Math.ceil(a / 5) * 5)}`, () => {
                      LT.splice(0, LT.length, ...old);
                      back(S);
                    });
                  },
                );
          };
        /* keys and what they open */
        P.use("K21", kb.firstChild);
        watch(kb);
        const ky = $$(".ky", kb),
          press = () => ky.forEach((b, i) => b.setAttribute("aria-pressed", i === open)),
          fill = () => {
            const [n, l, to, tt] = KEYS[open],
              hd = $("header", wd);
            hd.innerHTML = `<h2 class="a-t">${n}</h2>${P.seg(l.map((q) => q[0]))}<span class="a-g"></span><a class="a-c ic" href="${to}.html" aria-label="${tt}" title="${tt}">${ic("arrow")}</a>${c("", slim ? "shrink" : "expand", `data-ex aria-label="${slim ? "Share the space" : "Give this the space"}"`)}${c("", "x", 'data-cx aria-label="Close"')}`;
            const put = (i) => {
              sub[open] = i;
              const h = $(".hw", wd);
              h.innerHTML = "";
              const e = E("div", "", h);
              P.use(l[i][1], e);
              fix(e);
              O.reduced && O.kick();
            };
            P.sw($(".a-sw", hd), put, sub[open]);
            put(sub[open]);
            $("[data-cx]", hd).onclick = () => set(null);
            $("[data-ex]", hd).onclick = () => {
              slim ^= 1;
              fill();
              lay();
            };
          },
          set = (i) => {
            const was = open;
            open = i;
            if (i == null) {
              slim = 0;
              was != null && ky[was].focus({ preventScroll: true });
            }
            press();
            if (i != null) fill();
            lay();
          };
        watch($(".hw", wd));
        ky.forEach((b, i) => {
          let tm,
            pk = 0;
          b.onclick = () => {
            if (pk) return (pk = 0);
            set(open === i ? null : i);
          };
          b.onpointerdown = () => {
            pk = 0;
            if (open !== i)
              tm = setTimeout(() => {
                pk = 1;
                set(i);
                addEventListener(
                  "pointerup",
                  () => {
                    set(null);
                    setTimeout(() => (pk = 0), 50);
                  },
                  { once: true },
                );
              }, 420);
          };
          b.onpointerup = b.onpointerleave = () => clearTimeout(tm);
        });
        /* divider */
        let dg = null;
        dv.onpointerdown = (e) => {
          dv.setPointerCapture(e.pointerId);
          const q = lay();
          dg = { x: e.clientX, ...q };
          pg.classList.add("dg");
        };
        dv.onpointermove = (e) => {
          if (!dg) return;
          const w = dg.pw + e.clientX - dg.x;
          slim = w < 330 ? 1 : 0;
          ratio = clamp(w / dg.tot, 0.2, 0.9);
          dg.w = w;
          lay();
        };
        dv.onpointerup = dv.onpointercancel = () => {
          if (!dg) return;
          const close = dg.w > dg.tot - 260;
          dg = null;
          pg.classList.remove("dg");
          if (close) {
            ratio = 0.47;
            set(null);
          } else if (open != null) fill();
        };
        dv.ondblclick = () => {
          ratio = 0.47;
          slim = 0;
          fill();
          lay();
        };
        dv.onkeydown = (e) => {
          const d = { ArrowLeft: -0.05, ArrowRight: 0.05 }[e.key];
          if (!d) return;
          e.preventDefault();
          ratio = clamp(ratio + d, 0.2, 0.8);
          slim = ratio < 0.27 ? 1 : 0;
          if (ratio > 0.74) {
            ratio = 0.47;
            return set(null);
          }
          lay();
        };
        /* bar: days, hide the stats */
        const db = $(".dy9", bar),
          LD = [0.55, 0.8, 0.62, 0.5, 0.3, 0.2, 0.35];
        Z.g(db, 900, () => [0, 0, 0], {
          k: 8,
          part: 14,
          mod: (i, o, t, w, h) => {
            const k = i % 7,
              on = R(i, 3) < LD[k],
              bw = w / 7;
            o.x = k * bw + 6 + R(i, 1) * (bw - 12);
            o.y = h - 1 - R(i, 2) ** 2 * 7 * LD[k];
            o.b = on ? 0.75 : 0;
            o.e = k === 1 ? 1 : 0;
          },
        });
        $$("button", db).forEach(
          (b, i) =>
            (b.onclick = () => {
              if (i === 1) {
                open != null && set(null);
                return;
              }
              const l = D.tasks.filter((t) => t.day === i && t.col !== "Gone");
              P.sheet(
                `<p class="a-m">${21 + i} December</p><h1 class="a-h">${WD[i]}</h1><p>${l.length ? `${l.length} task${l.length > 1 ? "s" : ""}, ${dur(l.reduce((a, t) => a + t.len, 0))}` : "Nothing planned yet"}</p>${g("vess", LD[i], { n: 3, st: "height:120px" })}<div>${l.map((t) => `<div class="a-r">${ic(t.col === "Done" ? "check" : "circle")}<span>${esc(t.title)}</span><small>${dur(t.len)}</small></div>`).join("")}</div><span class="a-g"></span><div class="a-f"><a class="a-c" href="calendar.html" style="text-decoration:none">${ic("calendar")}Open in Calendar</a></div>`,
              );
            }),
        );
        const cl = $(".cl", bar),
          hd = E("button", "hs9");
        hd.innerHTML = ic("hide");
        hd.setAttribute("aria-label", "Hide the stats");
        cl.before(hd);
        hd.onclick = () => {
          rail ^= 1;
          hd.innerHTML = ic(rail ? "hide" : "showr");
          hd.setAttribute("aria-label", rail ? "Hide the stats" : "Show the stats");
          if (!rail && open != null) set(null);
          else lay();
        };
        cl.addEventListener("click", () => setTimeout(lay));
        P.sw($(".o-v .a-sw", pg), (i) => {
          view = i;
          slim = 0;
          lay();
        });
        /* write from anywhere. A saved task with a time lands on the planner */
        const seen = new WeakSet(),
          hook = () => {
            const r = $(".a-ov .cap0", app);
            if (!r || seen.has(r)) return;
            seen.add(r);
            r.addEventListener("transitionend", () => {
              const t = $("textarea", r);
              t.style.height = "auto";
              t.style.height = t.scrollHeight + "px";
            });
            new MutationObserver(() => {
              if (!r.classList.contains("snt")) return (r.took = 0);
              if (r.took) return;
              r.took = 1;
              const p = U.parse($("textarea", r).value);
              if (r.dataset.t !== "task") return;
              const len = p.d || 30,
                s = p.s != null ? p.s : Math.ceil(nextFree(len)[0] / 5) * 5;
              if (p.day != null && p.day !== 1) return;
              if (s < NOW || s + len > 1440)
                return P.undo(
                  "That time has passed, so it waits under Later",
                  (LT.push([p.title || "Task", len]),
                  later(),
                  () => {
                    LT.pop();
                    later();
                  }),
                );
              const S = snap();
              DAY.add(s, len, p.title || "Task");
              setTimeout(() => {
                plan(shown, 1);
                list();
                P.undo(`${p.title || "Task"}, ${clock(s)} to ${clock(s + len)}`, () => back(S));
              }, 700);
            }).observe(r, { attributes: true, attributeFilter: ["class"] });
          };
        new MutationObserver(hook).observe(app, { childList: true, subtree: true });
        let buf = null;
        addEventListener("keydown", (e) => {
          if (buf != null && !/INPUT|TEXTAREA/.test(e.target.tagName) && e.key.length === 1) {
            e.preventDefault();
            buf += e.key;
            return;
          }
          if (/INPUT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey || P.shut || $(".a-ov.on", app)) return;
          if (e.altKey && /^Digit[1-5]$/.test(e.code)) {
            e.preventDefault();
            const i = +e.code[5] - 1;
            return set(open === i ? null : i);
          }
          if (e.altKey) return;
          if (e.key === "Escape" && open != null && !P.unsheet) return set(null);
          if (e.key === " " && e.target === document.body) {
            e.preventDefault();
            return cl.click();
          }
          if (P.unsheet) return;
          if (/^[a-z0-9€]$/i.test(e.key) && e.key.toLowerCase() !== "n") {
            e.preventDefault();
            buf = e.key;
            $(".wr", bar).click();
            setTimeout(() => {
              const t = $(".a-ov .ci", app);
              t.value = buf + t.value;
              buf = null;
              t.focus({ preventScroll: true });
              t.setSelectionRange(t.value.length, t.value.length);
              t.dispatchEvent(new Event("input"));
            }, 70);
          }
        });
        list();
        lay();
        P.nokeys(kb);
        let rs;
        new ResizeObserver(() => {
          lay();
          clearTimeout(rs);
          rs = setTimeout(() => shown && plan(1, 1), 200);
        }).observe(pg);
        const q = +new URLSearchParams(location.search).get("open");
        if (q) {
          set(q - 1);
          if (/wide/.test(location.search)) setTimeout(() => $("[data-ex]", wd).click(), 150);
        }
        if (/view=column/.test(location.search)) $(".o-v [data-i='1']", pg).click();
      },
    },
  ]);
})();
