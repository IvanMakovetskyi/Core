(function () {
  const { $, $$, mix, to } = O,
    { W, P } = Z,
    R = K.R,
    G = X.G;
  const notes = (i, w, h) => {
    const c = i % 6,
      a = R(i, 1) * 6.283,
      r = Math.sqrt(R(i, 2)) * h * [0.17, 0.12, 0.15, 0.09, 0.11, 0.08][c];
    return [
      w * [0.2, 0.42, 0.63, 0.83, 0.34, 0.74][c] + Math.cos(a) * r,
      h * [0.6, 0.34, 0.68, 0.4, 0.82, 0.86][c] + Math.sin(a) * r,
      0.4 + 0.6 * R(i, 3),
    ];
  };
  const D = [
    ["Money", "€418", 0.36, "€46 a day", "left of €1,160", G.pace, ["€81 under plan", "€38 today", "9 days to go"]],
    ["Week", "Thu 10:30", 0.62, "53 minutes", "your best hour", G.ridge, ["12h of 20h focus", "Mornings win", "Sunday is weakest"]],
    ["Goals", "88%", 0.875, "3 books left", "Read 24 books", G.comets, ["Due 31 December", "core v2 at 62%", "Run needs 3 a week"]],
    ["Energy", "17:20", 0.58, "in 3 hours", "next peak", G.towers, ["Slept 7h 10m", "Dip until 15:30", "Read at the peak"]],
    ["Notes", "6", 0.3, "2 for core", "to sort", notes, ["Oldest: 4 days", "1 has a date", "3 are links"]],
  ];
  const tile = (f, c = "slab lit") =>
      `<div class="five">${D.map((d, i) => `<button class="ky ${c}" data-h="3" aria-pressed="false" aria-label="${d[0]}, ${d[1]} ${d[4]}. ${d[3]}">${f(d, i)}</button>`).join("")}</div>`,
    S = `.five{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;width:calc(100% - 44px);max-width:1160px} .ky{height:206px;padding:15px 17px;display:flex;flex-direction:column;align-items:flex-start;overflow:hidden;isolation:isolate} .ky .n{font-size:32px;margin-top:3px;white-space:nowrap} .z{position:absolute!important;left:10px;right:10px;bottom:12px;height:104px} `;
  const hov = (el, f) =>
    $$(".ky", el).forEach((b, i) => {
      const s = { on: 0, h: 0 },
        set = (v) => () => {
          s.on = v;
          s.go && s.go(v);
          O.reduced && O.kick();
        };
      b.addEventListener("pointerenter", set(1));
      b.addEventListener("pointerleave", set(0));
      b.addEventListener("focus", set(1));
      b.addEventListener("blur", set(0));
      b.onclick = () => {
        const v = b.getAttribute("aria-pressed") !== "true";
        $$(".ky", el).forEach((k) => k.setAttribute("aria-pressed", v && k === b));
      };
      f(b, D[i], s, i);
    });
  X.set(
    {
      file: "keys",
      cols: 1,
      h: 262,
      lead: "Five different stats, so five different pictures in every row. Hover or focus one: its grains leave the picture and write the next useful fact.",
    },
    [
      [
        "Sketch that speaks",
        "Number in type, a small diagram below. On hover the diagram turns into words.",
        S,
        tile((d) => `<span class="s">${d[0]}</span><span class="n">${d[1]}</span><span class="z"></span>`),
        (el) =>
          hov(el, (b, d, s) => {
            const g = Z.g($(".z", b), 1900, d[5], { k: 7, part: 0 }),
              w = X.text(d[3], 500, 0.42);
            s.go = (v) => g.show(v ? w : d[5]);
          }),
      ],
    ],
  );
})();
