(function () {
  const { ic, $, $$, clock, dur } = O,
    { W, P, INK } = Z,
    R = K.R,
    E = X.E,
    D = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    F = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    load = U.days.map((d) => d.reduce((a, t) => a + t.e - t.s, 0)),
    mx = Math.max(...load),
    NV = O.nav.slice(0, 9);
  const days = `<div class="dd" role="group" aria-label="Day">${D.map((n, i) => `<button data-i="${i}" aria-label="${F[i]} ${21 + i} December, ${dur(load[i])} planned"><span>${i === 1 ? "Today" : n}</span></button>`).join("")}</div>`,
    nav = `<nav class="nn" aria-label="Pages">${NV.map((n, i) => `<button data-i="${i}" aria-label="${n[1]}">${ic(n[0])}<span><b>${n[1]}</b></span></button>`).join("")}</nav>`,
    act = `<div class="aa"><button class="wr" aria-label="Write">${ic("plus")}Write</button><button data-a="side" aria-label="Hide the side" aria-pressed="false">${ic("hide")}</button><button data-a="clear" aria-label="Clear the screen" aria-pressed="false">${ic("focus")}</button></div>`;
  const scr = (h) =>
    `<div class="sc0"><div class="mk0"></div><div class="sd0">${["Money", "Week", "Goals"].map((n) => `<div>${n}</div>`).join("")}</div><p class="wt" role="status"></p><label class="wl0"><input placeholder="Write anything" aria-label="Write anything" /><button aria-label="Close">${ic("x")}</button></label>${h}</div>`;
  const S = `.sc0{position:absolute;inset:0;container-type:inline-size} .wt small{display:block;font-size:16px;color:var(--mu);letter-spacing:0;font-weight:400;margin-top:3px} @container(max-width:1080px){.tb1.tight .wr{font-size:0;gap:0;min-width:48px;justify-content:center} .tb1.tight .wr svg{width:20px;height:20px;margin:0}} @container(max-width:1180px){.tight .nn [aria-pressed=true]>span{grid-template-columns:0fr;margin-left:0}} .mk0{position:absolute;left:0;right:220px;top:70px;bottom:20px;transition:right .6s var(--e),opacity .4s} .sd0{position:absolute;right:24px;top:84px;bottom:28px;width:180px;display:grid;gap:8px;transition:.55s var(--e)} .sd0 div{border-radius:4px;background:#232427;padding:12px 14px;color:var(--mu);font-size:14px;box-shadow:0 10px 16px #0007,inset 0 1px 0 ${W}.12)} .noside .sd0{transform:translateX(220px);opacity:0} .noside .mk0{right:0} .clear :is(.sd0,.mk0,.nn,.dd,.wr){opacity:.0;pointer-events:none} .clear .sd0{transform:translateX(220px)} .sc0 :is(.nn,.dd,.wr){transition:opacity .4s} .wt{position:absolute;left:0;right:220px;top:50%;translate:0 -50%;text-align:center;font-size:27px;font-weight:250;color:#fff;letter-spacing:-.025em;pointer-events:none;transition:right .6s var(--e)} .noside .wt,.clear .wt{right:0} .tb1{position:absolute;left:20px;right:20px;top:12px;display:flex;align-items:center;gap:18px;min-height:56px} .dd{position:relative;display:flex;align-items:center;height:58px} .dd button{position:relative;min-width:54px;height:58px;padding:0 9px;display:grid;place-items:center;font-size:16px;color:var(--mu)} .dd span{transition:font-size .4s var(--e),color .2s;font-weight:300;letter-spacing:-.02em} .dd button:hover span{color:#fff} .dd [aria-pressed=true] span{font-size:28px;font-weight:250;color:#fff} .nn{display:flex;gap:2px} .nn button{min-width:46px;height:48px;padding:0 12px;border-radius:9px;display:flex;align-items:center;color:var(--mu);transition:background .2s,color .2s} .nn button>span{display:grid;grid-template-columns:0fr;transition:.42s var(--e)} .nn b{min-width:0;overflow:hidden;white-space:nowrap;font-weight:400;font-size:16px} .nn button:hover{color:#fff;background:${W}.08)} .nn [aria-pressed=true]{color:#fff;background:${W}.13)} .nn [aria-pressed=true]>span{grid-template-columns:1fr;margin-left:10px} .aa{display:flex;gap:5px;margin-left:auto} .aa button{min-width:48px;height:48px;border-radius:9px;display:flex;align-items:center;justify-content:center;gap:9px;color:var(--hi);background:${W}.08);font-size:16px;transition:background .2s,opacity .4s} .aa button:hover{background:${W}.18)} .aa .wr{background:${P};color:${INK};padding:0 18px 0 14px} .aa .wr:hover{background:#fff} .aa [aria-pressed=true]{background:${W}.24)} .ck0{color:var(--hi);font-size:19px;font-weight:300} .wl0{position:absolute;left:50%;top:50%;translate:-50% -50%;z-index:9;width:min(620px,80%);display:flex;align-items:center;border-radius:16px;padding:8px 8px 8px 24px;background:#0b0b0cf5;box-shadow:0 26px 50px #000d,inset 0 0 0 1px ${W}.18);opacity:0;pointer-events:none;visibility:hidden;scale:.96;transition:.35s var(--e)} .wrt .wl0{opacity:1;pointer-events:auto;visibility:visible;scale:1;transition:.35s var(--e),visibility 0s} .wl0 input{flex:1;font-size:24px;font-weight:300;height:56px} .wl0 button{width:48px;height:48px;display:grid;place-items:center} `;

  const go = (el, { day = 1, dots = 1 } = {}) => {
    const s = $(".sc0", el),
      wt = $(".wt", el),
      dd = $(".dd", el),
      nn = $(".nn", el);
    let d = 1,
      pg = 0;
    const rg = Z.g(
      $(".mk0", el),
      2600,
      (i, w, h) => {
        const l = U.days[d],
          r = Math.min(w, h) * 0.42,
          k = l[i % l.length],
          f = i % 3 === 0,
          m = f ? R(i, 1) * 1440 : O.mix(k.s, k.e, R(i, 1)),
          a = (m / 1440) * Z.TAU - Z.TAU / 4,
          q = f ? r : r * (0.82 + R(i, 2) * 0.13);
        return [w / 2 + Math.cos(a) * q, h / 2 + Math.sin(a) * q, f ? 0.3 : 0.6];
      },
      { k: 5 },
    );
    const say = () => {
      wt.innerHTML = pg ? NV[pg][1] : `${d === 1 ? "Today" : F[d]}<small>${dur(load[d])} planned</small>`;
    };
    if (dd) {
      const g = Z.g(dd, 1300, () => [0, 0, 0], {
        k: 9,
        drift: 0.35,
        mod: (i, q, t, w, h) => {
          const b = $$("button", dd),
            k = i % 3 ? i % 7 : d,
            c = b[k];
          if (!c) return;
          const x = c.offsetLeft,
            bw = c.offsetWidth,
            u = R(i, 1),
            v = R(i, 2),
            n = k === d;
          if (n && i % 3 === 0) {
            q.x = x + 6 + u * (bw - 12);
            q.y = h - 4 + v * 2.4;
            q.b = 0.95;
            return;
          }
          q.x = x + bw / 2 + (u - 0.5) * (load[k] / mx) * (bw - 20);
          q.y = h - 9 - v ** 2 * 4;
          q.b = dots && !n ? 0.5 : 0;
        },
      });
      X.sw(
        dd,
        (v) => {
          d = v;
          pg = 0;
          say();
          rg.show();
        },
        day,
      );
    }
    if (nn)
      X.sw(nn, (v) => {
        pg = v;
        say();
      });
    d = day;
    say();
    $$("[data-a]", el).forEach(
      (b) =>
        (b.onclick = () => {
          const c = b.dataset.a === "side" ? "noside" : "clear",
            on = s.classList.toggle(c);
          b.setAttribute("aria-pressed", on);
          b.innerHTML = ic(on ? (c === "clear" ? "expand" : "showr") : c === "clear" ? "focus" : "hide");
          b.setAttribute("aria-label", c === "clear" ? (on ? "Bring everything back" : "Clear the screen") : on ? "Show the side" : "Hide the side");
        }),
    );
    const w = $(".wr", el),
      inp = $(".wl0 input", el),
      off = () => {
        s.classList.remove("wrt");
        w && w.focus({ preventScroll: true });
      };
    if (w)
      w.onclick = () => {
        s.classList.add("wrt");
        setTimeout(() => inp.focus({ preventScroll: true }), 30);
      };
    $(".wl0 button", el).onclick = off;
    inp.onkeydown = (e) => {
      if (e.key === "Escape") off();
      if (e.key === "Enter" && inp.value.trim()) {
        O.toast(`Would save: ${inp.value}`);
        inp.value = "";
        off();
      }
    };
  };
  X.set(
    {
      file: "bar",
      cols: 1,
      h: 400,
      lead: "Pages, days and actions in one place, tried in five layouts. The chosen day is large and grain marks it. The dust under each other day shows how full it is. All actions work here: Write, hide the side, clear the screen.",
    },
    [
      [
        "One line",
        "Pages as icons, days in the middle, actions on the right. Nothing at the bottom.",
        `${S} .tb1{display:grid;grid-template-columns:auto 1fr auto} .dd{justify-self:center} .nn{gap:0} .nn button{min-width:42px;padding:0 10px}`,
        scr(`<header class="tb1 tight">${nav}${days}${act}</header>`),
        (el) => go(el),
        { wide: 1 },
      ],
    ],
  );
})();
