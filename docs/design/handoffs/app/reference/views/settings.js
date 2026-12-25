/* Settings: few, plain and reversible. Keys and passwords never appear here, they stay on the server side. */
(function () {
  const { ic, $, $$, clamp } = O,
    { esc, c, g } = P,
    E = X.E;
  /* section, name, what it does, kind, value, options */
  const L = [
      ["Look", "Grain", "How much of it moves on the screen", "sl", 0.7],
      ["Look", "Shade", "From graphite to almost black", "sl", 0.4],
      ["Look", "Motion", "Calm keeps only what helps", "ch", 0, ["Full", "Calm", "Off"]],
      ["Look", "Text size", "Everywhere in the app", "ch", 1, ["Small", "Normal", "Large"]],
      ["Look", "Colour of now", "Used only for this moment", "ch", 0, ["Ember", "Steel", "Moss"]],
      ["Time", "Week starts on", "", "ch", 0, ["Monday", "Sunday"]],
      ["Time", "Clock", "", "ch", 0, ["24 hours", "12 hours"]],
      ["Time", "Best hours", "Protected when you plan", "ch", 1, ["9 to 11", "10 to 12", "16 to 18"]],
      ["Notices", "In the browser", "Reminders while the app is open", "tg", 1],
      ["Notices", "In Telegram", "Needs the reminder worker", "tg", 1],
      ["Notices", "Quiet time", "22:30 to 07:00", "tg", 1],
      ["Notices", "Sound", "A soft one", "tg", 0],
      ["Agent", "May suggest", "It never acts without asking", "tg", 1],
      ["Agent", "Remember what I say", "You can read and erase all of it", "tg", 1],
      ["Agent", "Model", "Not connected yet", "no", "Not connected"],
      ["Data", "Copy every night", "Kept on this computer", "tg", 1],
      ["Data", "Take everything out", "One file with all your records", "bt", "Export"],
      ["Data", "Bring data in", "Shows what changes first", "bt", "Choose a file"],
      ["Data", "Notes vault", "Obsidian, both directions", "tg", 1],
      ["Keys", "Write something", "", "ky", "N"],
      ["Keys", "Find anything", "", "ky", "Ctrl K"],
      ["Keys", "Clear the view", "", "ky", "Space"],
      ["Keys", "Undo", "", "ky", "Ctrl Z"],
    ].map(([sec, n, d, k, v, o], id) => ({ id, sec, n, d, k, v, o, v0: v })),
    SEC = [
      ["Look", "palette"],
      ["Time", "clock"],
      ["Notices", "bell"],
      ["Agent", "ai"],
      ["Data", "data"],
      ["Keys", "keys"],
    ];
  const CSS = `.st0{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:20px;align-items:center;min-height:72px;padding:8px 14px;border-radius:11px;transition:background .2s} .st0:hover{background:rgba(var(--warm),.035)} .st0>span:first-child{color:#fff;font-size:17.5px} .st0>span:first-child small{display:block;color:var(--mu);font-size:15px;margin-top:2px} .st0 .a-tg{width:auto;padding:0;min-height:44px} .op0{display:flex;gap:4px} .sl0b{width:240px} .ky0{font:inherit;min-width:52px;min-height:44px;padding:0 14px;border-radius:9px;background:linear-gradient(#34353a,#232427);box-shadow:0 4px 0 #0f1011,inset 0 1px 0 rgba(var(--warm),.2);color:#fff;font-size:16px} .ky0.ls{background:var(--pp);color:#1b1a18} `;
  const row = (q) =>
    `<div class="st0" data-s="${q.id}"><span>${q.n}${q.d ? `<small>${q.d}</small>` : ""}</span>${q.k === "tg" ? P.tog("", "", q.v, `aria-label="${q.n}"`) : q.k === "ch" ? `<span class="op0" role="group" aria-label="${q.n}">${q.o.map((x, i) => `<button class="a-c" data-o="${i}" aria-pressed="${i === q.v}">${x}</button>`).join("")}</span>` : q.k === "sl" ? `<div class="sl0b"></div>` : q.k === "ky" ? `<button class="ky0" title="Click, then press the new keys">${q.v}</button>` : q.k === "bt" ? c(q.v, "", "data-bt") : `<span class="a-m">${q.v}</span>`}</div>`;
  const wire = (root, on) => {
    $$(".st0", root).forEach((e) => {
      const q = L[+e.dataset.s],
        ch = (v, w) => {
          const o = q.v;
          q.v = v;
          on && on(q);
          P.S.on && P.S.on(q);
          w &&
            P.undo(`${q.n}: ${w}`, () => {
              q.v = o;
              const n = E("div", "", null, row(q)).firstChild;
              e.replaceWith(n);
              wire(n.parentNode, on);
              on && on(q);
            });
        };
      if (e.wired) return;
      e.wired = 1;
      const t = $(".a-tg", e);
      if (t) P.togs(e, (_, v) => ch(+v, v ? "on" : "off"));
      $$("[data-o]", e).forEach(
        (b) =>
          (b.onclick = () => {
            $$("[data-o]", e).forEach((x) => x.setAttribute("aria-pressed", x === b));
            ch(+b.dataset.o, q.o[+b.dataset.o]);
          }),
      );
      const s = $(".sl0b", e);
      if (s) P.sli(s, { v: q.v, label: q.n, say: (v) => Math.round(v * 100) + "%", on: (v) => ch(v) });
      const k = $(".ky0", e);
      if (k)
        k.onclick = () => {
          k.classList.add("ls");
          k.textContent = "Press keys";
          const f = (v) => {
            v.preventDefault();
            v.stopPropagation();
            if (/^(Control|Shift|Alt|Meta)$/.test(v.key)) return;
            removeEventListener("keydown", f, true);
            k.classList.remove("ls");
            if (v.key !== "Escape") {
              const w = [v.ctrlKey && "Ctrl", v.altKey && "Alt", v.shiftKey && "Shift", v.key.length < 2 ? v.key.toUpperCase() : v.key]
                  .filter(Boolean)
                  .join(" "),
                dbl = L.find((z) => z.k === "ky" && z !== q && z.v === w);
              if (dbl) O.toast(`${w} already means ${dbl.n.toLowerCase()}`);
              else ch(w, w);
            }
            k.textContent = q.v;
          };
          addEventListener("keydown", f, true);
        };
      const b = $("[data-bt]", e);
      if (b) b.onclick = () => O.toast(`${q.n}: demo only`);
    });
  };
  P.S = {
    L,
    SEC,
    CSS,
    row,
    wire,
    map: [],
    W: [
      ["plenty of", "a little", "no"],
      ["dark graphite", "almost black", "warm stone"],
      ["full", "calm", "no"],
      ["normal", "large", "small"],
      ["Monday", "Sunday"],
      ["14:20", "2:20 pm"],
      ["10 to 12", "9 to 11", "16 to 18"],
      ["in the browser and in Telegram", "only in the browser", "only in Telegram", "nowhere"],
      ["22:30 and 07:00", "21:00 and 08:00", "midnight and 06:00"],
      ["stay silent", "let only important ones through", "act as usual"],
      ["suggest, and act after I agree", "only answer when I ask", "do small things by itself"],
      ["remembers", "forgets"],
      ["every night", "every week", "only when I say so"],
      ["stay in step", "are not shared"],
    ],
  };
  P.keep("settings", []);
})();
