(function () {
  const { clock, dur, clamp, mix, $, $$, ic, to } = O,
    { W } = Z,
    R = K.R,
    NOW = O.now,
    E = X.E;
  /* one engine: drag, resize, exact time, free gaps, energy edge, grains. opt changes only the drawing */
  const col = (el, o = {}) => {
    const from = 780,
      end = 1350,
      l = o.l ?? 104,
      r = o.r ?? 18,
      D = Z.day(),
      T = D.T,
      c = E("div", "co", el),
      y = (m) => 16 + ((m - from) / (end - from)) * (el.clientHeight - 32),
      un = (py) => from + ((py - 16) / (el.clientHeight - 32)) * (end - from),
      B = new Map();
    let dr = null,
      own = [],
      drag2 = null;
    for (let m = from; m < end; m += 60)
      c.insertAdjacentHTML("beforeend", `<span class="ch0" style="top:${y(m)}px;${o.hx || "left:36px"}">${clock(m)}</span>`);
    const gs = E("div", "gs", c),
      tg = E("div", "tg", c),
      te = E("div", "tg", c),
      nw = E("div", "nw0", c, `<b>${clock(NOW)}</b>`),
      live = E("span", "sr", c),
      en = E("div", "en", c);
    live.setAttribute("role", "status");
    nw.style.top = y(NOW) + "px";
    const vis = () => T.filter((t) => t.e > from),
      N = o.n || 3600,
      deal = () => {
        const v = vis(),
          s = v.reduce((a, t) => a + t.e - t.s, 0);
        own = [...Array(N)].map((_, i) => {
          let k = 0,
            q = R(i, 41) * s;
          while (k < v.length - 1 && (q -= v[k].e - v[k].s) > 0) k++;
          return v[k];
        });
      };
    const paint = () => {
      for (const t of vis()) {
        let b = B.get(t.id);
        if (!b) {
          b = E("button", "bk", c, "<b></b><i></i><u aria-hidden='true'></u>");
          b.dataset.id = t.id;
          B.set(t.id, b);
        }
        b.className = `bk ${t.now ? "now" : t.done ? "dn" : ""} ${t.e - t.s < 38 ? "sm" : ""} ${dr && dr.t === t ? "dg" : ""}`;
        b.firstChild.textContent = t.title;
        b.children[1].textContent = t.now ? `${dur(t.e - NOW)} left` : t.e - t.s < 38 ? clock(t.s) : `${clock(t.s)} to ${clock(t.e)}`;
        b.setAttribute(
          "aria-label",
          `${t.title}, ${clock(t.s)} to ${clock(t.e)}. Up and down move it, plus and minus change the length, shift for one minute.`,
        );
      }
      gs.innerHTML = D.gaps()
        .map(
          ([a, b]) =>
            `<button class="gp" data-a="${a}" data-b="${b}" style="top:${y(a) + 3}px;height:${y(b) - y(a) - 6}px;left:${l}px;right:${r}px" aria-label="Add a task in ${dur(b - a)} free from ${clock(a)}"><span>${ic("plus")}${dur(b - a)} free</span></button>`,
        )
        .join("");
    };
    const place = () => {
      for (const t of vis()) {
        const b = B.get(t.id),
          h = Math.max(16, y(t.b) - y(t.a) - 2);
        b.style.cssText = `left:${l}px;right:${r}px;top:${y(t.a)}px;height:${h}px`;
      }
    };
    paint();
    deal();
    if (o.energy !== 0) {
      const [ex, ew] = o.ex || [80, 14];
      Z.g(
        c,
        1500,
        (i, w, h) => {
          const m = from + R(i, 1) * (end - from),
            e = O.field.energy(1, m / 60),
            q = R(i, 2);
          return [ex + (o.flip ? -1 : 1) * q * (3 + e * ew * 2.2), y(m), (0.18 + e * 0.95) * (q > e ? 0.4 : 1), Math.abs(m - NOW) < 4];
        },
        { k: 6, part: 0, drift: 0.4 },
      );
    }
    const g = Z.g(c, N, (i) => [0, 0, 0.5], {
      k: 10,
      part: 22,
      drift: 0.4,
      pre: (t, dt, w) => {
        D.tick(dt);
        place();
      },
      mod: (i, q, t, w, h) => {
        const k = own[i];
        if (!k) return;
        const u = R(i, 1),
          v = R(i, 2),
          bw = w - l - r,
          a = y(k.a) + 2,
          b = Math.max(a + 12, y(k.b) - 4);
        const hot = dr && dr.t === k;
        if (o.gap && !(i % 2)) {
          const G = g.gaps || [];
          if (!G.length) {
            q.b = 0;
            return;
          }
          const z = G[i % G.length];
          q.x = l + 6 + u * (bw - 12);
          q.y = mix(y(z[0]) + 5, y(z[1]) - 5, v);
          q.b = 0.12 + 0.24 * R(i, 3);
          return;
        }
        o.fill(q, { i, u, v, l, bw, a, b, k, hot, w, y });
        if (hot) {
          q.y += Math.sin(t * 6 + u * 9) * 1.4;
          q.b = Math.min(1, q.b + 0.25);
        }
      },
    });
    g.gaps = D.gaps();
    const tags = () => {
      const t = dr && dr.t;
      el.classList.toggle("drg", !!t);
      if (!t) return;
      const f = dr.fine ? "1 min steps" : "5 min steps";
      tg.innerHTML = `<b>${clock(t.s)}</b>`;
      te.innerHTML = `<b>${clock(t.e)}</b><i>${dur(t.e - t.s)}, ${f}</i>`;
      tg.style.top = y(t.s) + "px";
      te.style.top = y(t.e) + "px";
      o.loupe && o.loupe(c, t, dr, y, l, r);
    };
    const redo = () => {
        paint();
        g.gaps = D.gaps();
        tags();
      },
      near = (t, e) => {
        const b = B.get(t.id).getBoundingClientRect();
        return e.clientY > b.bottom - Math.min(12, b.height * 0.4) && t.e - t.s > 12;
      };
    c.addEventListener("pointermove", (e) => {
      if (dr) {
        const d = ((e.clientY - dr.y) / (el.clientHeight - 32)) * (end - from),
          fine = e.shiftKey || Math.abs(e.clientX - dr.x) > 70;
        if (fine !== dr.fine) {
          dr.fine = fine;
          dr.y = e.clientY;
          dr.s = dr.t.s;
          dr.e = dr.t.e;
          return tags();
        }
        const k = dr.fine ? 0.25 : 1,
          st = dr.fine ? 1 : 5;
        dr.edge ? D.size(dr.t, dr.e + d * k, dr.S, st) : D.move(dr.t, dr.s + d * k, dr.S, st);
        redo();
        return;
      }
      const b = e.target.closest(".bk"),
        t = b && T.find((k) => k.id === b.dataset.id);
      if (b) b.style.cursor = t.done ? "default" : near(t, e) ? "ns-resize" : t.now ? "default" : "grab";
      if (drag2) {
        const m = clamp(Math.round(un(e.clientY - c.getBoundingClientRect().top) / 5) * 5, drag2.a + 5, drag2.b);
        D.back(drag2.S);
        drag2.t.e = Math.max(drag2.t.s + 5, m);
        redo();
      }
    });
    c.addEventListener("pointerdown", (e) => {
      const gp = e.target.closest(".gp");
      if (gp) {
        const a = +gp.dataset.a,
          b = +gp.dataset.b,
          m = clamp(Math.round(un(e.clientY - c.getBoundingClientRect().top) / 5) * 5, a, b - 15),
          t = D.add(m, Math.min(30, b - m));
        deal();
        drag2 = { t, a: m, b, S: D.snap() };
        c.setPointerCapture(e.pointerId);
        redo();
        g.burst(l + 40, y(m), 200, 80);
        return;
      }
      const b = e.target.closest(".bk"),
        t = b && T.find((k) => k.id === b.dataset.id);
      if (!t || t.done) return;
      const edge = near(t, e);
      if (t.now && !edge) return;
      dr = { t, edge, y: e.clientY, x: e.clientX, s: t.s, e: t.e, S: D.snap(), fine: false };
      D.ok = null;
      c.setPointerCapture(e.pointerId);
      redo();
    });
    const up = () => {
      if (drag2) {
        const t = drag2.t;
        drag2 = null;
        redo();
        B.get(t.id).focus({ preventScroll: true });
        live.textContent = `Added ${clock(t.s)} to ${clock(t.e)}`;
      }
      if (dr) {
        live.textContent = `${dr.t.title}, ${clock(dr.t.s)} to ${clock(dr.t.e)}`;
        dr = null;
        redo();
      }
    };
    c.addEventListener("pointerup", up);
    c.addEventListener("pointercancel", up);
    c.addEventListener("click", (e) => {
      const gp = e.target.closest(".gp");
      if (gp && e.detail === 0) {
        const t = D.add(+gp.dataset.a, Math.min(30, gp.dataset.b - gp.dataset.a));
        deal();
        redo();
        B.get(t.id).focus();
      }
    });
    c.addEventListener("keydown", (e) => {
      const b = e.target.closest(".bk"),
        t = b && T.find((k) => k.id === b.dataset.id);
      if (!t || t.done) return;
      const st = e.shiftKey ? 1 : 5,
        S = D.snap();
      D.ok = null;
      if (/ArrowUp|ArrowDown/.test(e.key) && !t.now) D.move(t, t.s + (e.key === "ArrowDown" ? st : -st), S, st);
      else if (/^[+=_-]$/.test(e.key)) D.size(t, t.e + (/[-_]/.test(e.key) ? -st : st), S, st);
      else return;
      e.preventDefault();
      redo();
      live.textContent = `${clock(t.s)} to ${clock(t.e)}`;
    });
    return { D, c };
  };
  const S = `.co{position:absolute;inset:0;touch-action:none;user-select:none} .ch0{position:absolute;translate:-50% -50%;font-size:13.5px;color:var(--mu);transition:opacity .2s} .bk{position:absolute;padding:7px 13px;border-radius:5px;overflow:hidden;color:var(--hi);display:block;transition:background .2s,box-shadow .2s} .bk b{display:block;font-weight:400;font-size:15.5px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis} .bk i{display:block;font-style:normal;font-size:14px;color:var(--tx)} .bk u{position:absolute;left:50%;bottom:3px;width:26px;height:2px;margin-left:-13px;border-radius:2px;background:${W}.5);opacity:0;transition:.2s} .bk:hover u,.dg u{opacity:1} .dn u{display:none} .sm{padding:0 13px;display:flex;align-items:center;gap:10px} .sm b{flex:1} .dn{color:var(--mu)} .bk b,.bk i{text-shadow:0 0 5px #17181a,0 0 3px #17181a} .dg{z-index:3} .gp{position:absolute;border-radius:5px;display:grid;place-items:center;color:var(--hi);font-size:14.5px;transition:.2s} .gp span{display:flex;align-items:center;gap:7px;opacity:0;transition:.2s} .gp:hover,.gp:focus-visible{background:${W}.06);box-shadow:inset 0 0 0 1px ${W}.2)} .gp:hover span,.gp:focus-visible span{opacity:1} .nw0{position:absolute;left:62px;right:12px;height:0;border-top:1.5px solid var(--now);pointer-events:none;z-index:2} .nw0 b{position:absolute;left:-50px;top:-11px;font-weight:400;font-size:14px;color:var(--now);background:#1d1e20;padding:0 3px} .tg{position:absolute;left:8px;translate:0 -50%;z-index:6;opacity:0;background:#ece6db;color:#1b1a18;border-radius:7px;padding:3px 9px;pointer-events:none;white-space:nowrap;box-shadow:0 6px 14px #000a} .tg b{font-weight:400;font-size:17px} .tg i{font-style:normal;font-size:13.5px;margin-left:8px} &.drg .tg{opacity:1} &.drg .ch0{opacity:.25} `;

  const I = (n, w, css, o) => [n, w, S + css, "", (el) => col(el, o)];
  X.set(
    {
      file: "column",
      cols: 3,
      h: 640,
      lead: "Drag a task to move it, or its lower edge to change the length. Two labels show the exact start and end while you do. Pull sideways, or hold Shift, and the steps go from five minutes to one. Point at free time to add there, and drag down to set how long.",
    },
    [
      I(
        "Energy behind",
        "The whole column is an energy landscape made of grain. Tasks are smoke on top, so a bad fit is visible.",
        `.bk{background:linear-gradient(120deg,rgba(120,117,116,.34),rgba(40,40,44,.5));backdrop-filter:blur(9px) brightness(.72);border-radius:12px;box-shadow:0 12px 22px #0009,inset 0 1px 0 ${W}.32)} .now{box-shadow:0 12px 22px #0009,inset 3px 0 0 var(--now),inset 0 1px 0 ${W}.32)} .dn{opacity:.55} .bk b,.bk i{text-shadow:none}`,
        {
          energy: 0,
          n: 5200,
          l: 104,
          fill: (q, z) => {
            const m = 780 + z.u * 570,
              e = O.field.energy(1, m / 60),
              top = z.i % 4 === 0;
            q.x = 66 + (z.w - 90) * e * (top ? 1 : z.v);
            q.y = z.y(m);
            q.b = top ? 0.95 : 0.2 + 0.25 * z.v;
            q.e = Math.abs(m - NOW) < 4;
          },
        },
      ),
    ],
  );
})();
