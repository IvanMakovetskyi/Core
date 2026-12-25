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
