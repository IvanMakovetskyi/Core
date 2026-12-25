(function () {
  const { ic, $, $$, mix } = O,
    { W, P, INK, uf } = Z,
    R = K.R,
    N = ["Day", "Week", "Month"],
    L = ["15m", "30m", "45m", "1h", "1h 30m"];
  const all = `<div class="sw4"><div class="tx1" role="group" aria-label="Range">${N.map((n, i) => `<button data-i="${i}">${n}</button>`).join("")}</div>${uf(
    [
      ["circle", "Circle"],
      ["column", "Column"],
      ["review", "Stats"],
      ["calendar", "Month"],
    ],
    0,
    "gl",
  )}<div class="sz" role="group" aria-label="Mode">${["Work", "Home", "Rest"].map((n, i) => `<button data-i="${i}">${n}</button>`).join("")}</div><div class="ro" role="spinbutton" tabindex="0" aria-label="Length"><button aria-label="Shorter" tabindex="-1">${ic("left")}</button><div class="wn"><div class="st">${L.map((n) => `<span>${n}</span>`).join("")}</div></div><button aria-label="Longer" tabindex="-1">${ic("right")}</button></div></div>`;
  const S = `.sw4{display:grid;grid-template-columns:300px auto;gap:40px 52px;align-items:center} .tx1{position:relative;display:flex;height:66px} .tx1 button{position:relative;flex:1;text-align:center;font-size:17px;color:var(--mu);transition:.25s} .tx1 button:hover,.tx1 [aria-pressed=true]{color:#fff} .gl button{min-width:48px;min-height:48px} .sz{display:flex;align-items:baseline;gap:4px;min-height:60px} .sz button{padding:0 9px;min-height:50px;font-size:17px;font-weight:300;color:var(--mu);letter-spacing:-.02em;transition:font-size .45s var(--e),color .3s} .sz [aria-pressed=true]{font-size:40px;font-weight:250;color:#fff} .sz button:hover{color:#fff} .ro{display:flex;align-items:center;height:56px;border-radius:9px;justify-self:start} .ro>button{width:46px;height:56px;display:grid;place-items:center;color:var(--mu)} .ro>button:hover{color:#fff} .wn{width:104px;height:56px;overflow:hidden;mask:linear-gradient(#0000,#000 30%,#000 70%,#0000)} .st{transform:translateY(calc(var(--i)*-56px));transition:transform .5s cubic-bezier(.3,1.3,.5,1)} .st span{height:56px;display:grid;place-items:center;font-size:24px;font-weight:300;color:#fff} `;
  const mark = {
    rails: (i, a, q, c, H) => (i % 3 ? [a * c, i % 3 === 1 ? 5 + q * 2 : H - 7 + q * 2, 0.95] : [a * c, 6 + q * (H - 13), 0.24]),
    pool: (i, a, q, c, H) => [a * c, H - 4 - q ** 2.4 * H * 0.74, 1 - q * 0.8],
    halo: (i, a, q, c, H) => {
      const an = a * 6.283,
        r = 0.74 + q * q * 0.3;
      return [c / 2 + Math.cos(an) * r * c * 0.48, H / 2 + Math.sin(an) * r * H * 0.44, 0.9 - q * 0.7];
    },
    block: (i, a, q, c, H) => [2 + a * (c - 4), 7 + q * (H - 14), 0.12 + 0.5 * R(i, 9)],
    line: (i, a, q, c, H) => [a * c, H - 9 + q * 3.4, 0.55 + 0.45 * q],
  };
  const go = (m) => (el) => {
    const t = $(".tx1", el);
    let v = 0;
    const g = Z.g(
      t,
      1500,
      (i, w, h) => {
        const c = w / 3,
          p = mark[m](i, R(i, 1), R(i, 2), c, h);
        return [v * c + p[0], p[1], p[2]];
      },
      { k: 8, drift: 0.4 },
    );
    X.sw(t, (n) => {
      v = n;
      g.show();
    });
    X.sw($(".gl", el));
    X.sw($(".sz", el));
    const r = $(".ro", el);
    let i = 1;
    const set = (k) => {
      i = O.clamp(k, 0, L.length - 1);
      r.style.setProperty("--i", i);
      r.setAttribute("aria-valuetext", L[i]);
      r.setAttribute("aria-valuenow", i);
    };
    set(1);
    $$("button", r).forEach((b, k) => (b.onclick = () => set(i + (k ? 1 : -1))));
    r.onkeydown = (e) => {
      const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (d) {
        e.preventDefault();
        set(i + d);
      }
    };
    let w0 = 0;
    r.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const n = performance.now();
        if (n - w0 > 130) {
          w0 = n;
          set(i + Math.sign(e.deltaY));
        }
      },
      { passive: false },
    );
  };
  X.set(
    {
      file: "switches",
      cols: 2,
      h: 290,
      lead: "Each cell holds four switches for four jobs. Few words: a grain mark. Many icons: glyphs that unfold. A state you must always see: size. One value from a list: the roller, which also scrolls.",
    },
    [
      [
        "Smoke",
        "Everything sits on glass, for use above the planner or a diagram.",
        `${S} .tx1,.ro,.gl{background:linear-gradient(140deg,rgba(96,94,96,.4),rgba(26,26,29,.6));backdrop-filter:blur(14px) brightness(.8);border-radius:16px;box-shadow:0 12px 24px #0009,inset 0 1px 0 ${W}.3)} .gl{padding:5px} .gl button{background:none;border-radius:12px} .gl [aria-pressed=true]{background:${W}.2);color:#fff}`,
        all,
        (el) => {
          el.classList.add("sky");
          go("block")(el);
        },
      ],
    ],
  );
})();
