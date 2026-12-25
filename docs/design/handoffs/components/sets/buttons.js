(function () {
  const { ic, $, $$ } = O,
    { W, P, INK, b, uf } = Z,
    I = [
      ["plus", "Write"],
      ["later", "Later"],
      ["search", "Find"],
      ["focus", "Clear"],
    ];
  const all = `<div class="sys"><div>${b("Write", "plus", "", "pp")}${b("Later")}${b("Save", "", 'data-work="Saved"')}<button class="gb sq" aria-label="Close">${ic("x")}</button></div><div>${uf(I)}</div><div>${b("Hold to delete", "trash", 'data-hold="Deleted"')}<button class="gb lp" data-lamp="Focus"><em></em><span>Start focus</span></button></div></div>`,
    go = (m) => (el) => Z.wire(el, m),
    S = `.sys{display:grid;gap:18px;justify-items:start} .sys>div{display:flex;gap:10px;align-items:center}`;
  X.set(
    {
      file: "buttons",
      cols: 2,
      h: 290,
      lead: "Five complete families. Each has every job you named: main and quiet actions, icons that unfold, hold to delete, a lamp for timers, and one that shows it is working. Press Save to see that last one.",
    },
    [
      [
        "Ink on paper",
        "One paper button with dark grains, everything else is almost not there.",
        `${S} .gb{background:${W}.075)} .gb:hover{background:${W}.11)} .pp{background:${P}} .pp:hover{background:#fff} .gb:active{transform:translateY(2px)} .uf{gap:0} .uf button{background:none}`,
        all,
        go("rise"),
      ],
    ],
  );
})();
