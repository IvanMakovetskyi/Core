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
