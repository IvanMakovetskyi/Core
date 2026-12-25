/* Round two of the pages: several views on one page that share the same data, a side sheet, and the small reactions used everywhere. */
(function () {
  const { $, $$, ic, clamp, clock } = O,
    { esc, c, g } = P,
    E = X.E,
    R = K.R;
  /* the picked layouts of round one, now with shared data. A page takes them by name */
  P.V = {};
  P.keep = (_, l) => l.forEach((v) => (P.V[v.name] = v));
  /* a button gets its grains only once, however often its surroundings are drawn */
  Z.wire = (el, mode) =>
    $$(".gb", el).forEach((b) => {
      if (b.wired) return;
      b.wired = 1;
      Z.btn(b, b.dataset.m || mode || "rise");
      if (b.dataset.work) Z.work(b);
      if (b.dataset.lamp) Z.lamp(b, b.dataset.lamp);
      if (b.dataset.hold) Z.hold(b, null, { word: b.dataset.hold });
    });
  let n = 0;
  /* v: {css, html, run(body, bar, api), left, mid, right}. run returns a function that draws it again */
  P.mount = (host, v, api) => {
    v.cls ||= "vx" + ++n;
    if (v.css && !v.sty) {
      v.sty = 1;
      E("style", "", document.head, `.${v.cls} { ${v.css} }`);
    }
    const w = E("section", `vw ${v.cls}`, host),
      has = v.left || v.mid || v.right,
      s = has
        ? E(
            "div",
            "vs",
            w,
            `<div class="vl a-f">${v.left || ""}</div><div class="mid">${v.mid || ""}</div><div class="vr a-f">${v.right || ""}</div>`,
          )
        : w,
      b = E("div", "vb", w, typeof v.html === "function" ? v.html() : v.html || "");
    has && w.classList.add("hs");
    let draw;
    try {
      draw = v.run && v.run(b, s, api);
    } catch (e) {
      console.error(`${v.name || v.n}: ${e.stack}`);
    }
    Z.wire(w);
    return { w, b, s, draw: typeof draw === "function" ? draw : null };
  };
  /* a view that is built again when the data it reads has changed in another tab */
  P.fresh = (v, sig) => ({
    n: v.n || v.name,
    run(b, s, api) {
      const h = E("div", "", b);
      h.style.cssText = "position:absolute;inset:0";
      let k = sig();
      const put = () => {
        h.innerHTML = "";
        P.mount(h, { ...v }, api);
      };
      put();
      return () => {
        const q = sig();
        if (q !== k) {
          k = q;
          put();
        }
      };
    },
  });
  /* tabs in the top bar. Views stay alive, and are drawn again when you come back, because another tab may have changed the data */
  P.tabs = (pg, bar, T, { on, start } = {}) => {
    const mid = $(".mid", bar),
      q = +new URLSearchParams(location.search).get("tab"),
      B = [];
    let cur = -1;
    mid.innerHTML = P.seg(
      T.map((t) => t.n),
      'aria-label="Views"',
    );
    const sw = $(".a-sw", mid),
      bt = $$("button", sw);
    bt.forEach((b, i) => (b.title = `${T[i].n}, ${i + 1}`));
    const show = (i) => {
      const old = B[cur],
        dir = i > cur ? 1 : -1;
      const first = cur < 0;
      P.unsheet && P.unsheet();
      if (i === cur) return;
      cur = i;
      pg.dataset.tab = i;
      if (!B[i]) {
        const t = T[i],
          v = t.v ? { ...P.V[t.v], ...t.with } : t;
        B[i] = P.mount(pg, v, api);
        /* a view opened for the first time still gets what it was opened with, such as a day */
        api.arg != null && B[i].draw && B[i].draw(api.arg);
        P.state && P.cover(B[i].b, P.page, t.n);
      } else {
        B[i].w.hidden = false;
        B[i].draw && B[i].draw(api.arg);
      }
      if (old) {
        old.w.classList.add("go");
        old.w.style.setProperty("--d", -dir);
        setTimeout(
          () => {
            old.w.classList.remove("go");
            if (B[cur] !== old) old.w.hidden = true;
          },
          O.reduced ? 0 : 200,
        );
      }
      B[i].w.style.setProperty("--d", dir);
      if (!first) {
        B[i].w.classList.remove("in");
        void B[i].w.offsetWidth;
        B[i].w.classList.add("in");
      }
      api.cur = i;
      on && on(i, B[i]);
      api.arg = null;
      O.reduced && O.kick();
    };
    const api = {
      cur: 0,
      arg: null,
      B,
      go: (i, arg) => {
        api.arg = arg;
        const k = typeof i === "string" ? T.findIndex((t) => t.n === i) : i;
        if (k === cur) {
          B[k].draw && B[k].draw(arg);
          api.arg = null;
        } else bt[k].click();
      },
      redraw: () => B[cur]?.draw?.(),
    };
    P.sw(sw, show, clamp((q || (start || 0) + 1) - 1, 0, T.length - 1));
    if (cur < 0) show(clamp((q || (start || 0) + 1) - 1, 0, T.length - 1));
    addEventListener("keydown", (e) => {
      if (/INPUT|TEXTAREA/.test(e.target.tagName) || e.target.isContentEditable || e.ctrlKey || e.metaKey || e.altKey) return;
      const i = +e.key - 1;
      if (i >= 0 && i < T.length && i !== cur) bt[i].click();
    });
    return api;
  };
  /* one side sheet per page. It rises from the right, Escape or a press outside closes it */
  P.sheet = (html, { wide, on, shut } = {}) => {
    P.unsheet && P.unsheet(1);
    const back = document.activeElement,
      s = E(
        "aside",
        `sh0 a-sm ${wide ? "wd" : ""}`,
        $(".app"),
        `<button class="sx0" aria-label="Close">${ic("x")}</button><div class="sb0 a-sc">${html}</div>`,
      ),
      out = (e) => {
        if (!s.contains(e.target) && !e.target.closest(".a-mn,.a-un,.a-gh,[data-keep]")) P.unsheet();
      };
    const esc0 = (e) => {
      if (e.key === "Escape" && !$(".a-mn") && !$(".a-ov.on")) {
        e.stopPropagation();
        P.unsheet();
      }
    };
    P.unsheet = (now) => {
      P.unsheet = null;
      removeEventListener("pointerdown", out, true);
      removeEventListener("keydown", esc0, true);
      s.classList.add("of");
      setTimeout(() => s.remove(), now || O.reduced ? 0 : 260);
      shut && shut();
      back && back.isConnected && back.focus({ preventScroll: true });
    };
    $(".sx0", s).onclick = () => P.unsheet();
    setTimeout(() => addEventListener("pointerdown", out, true));
    addEventListener("keydown", esc0, true);
    const b = $(".sb0", s);
    Z.wire(s);
    P.live(s, 900, { part: 0 });
    on && on(b, s);
    return { el: s, body: b };
  };
  /* numbers run to their new value */
  P.num = (el, v, f = (x) => Math.round(x)) => {
    const a = el.num ?? v;
    el.num = v;
    if (O.reduced || a === v) return (el.textContent = f(v));
    const t0 = performance.now(),
      k = (t) => {
        if (el.num !== v) return;
        const u = Math.min(1, (t - t0) / 420);
        el.textContent = f(a + (v - a) * (1 - (1 - u) ** 3));
        u < 1 && requestAnimationFrame(k);
      };
    requestAnimationFrame(k);
  };
  /* things that change place glide there: P.flip(root, "[data-id]", () => redraw) */
  P.flip = (root, sel, fn, key = "id") => {
    const a = new Map(
      $$(sel, root)
        .filter((e) => e.offsetParent)
        .map((e) => [e.dataset[key], e.getBoundingClientRect()]),
    );
    fn();
    if (O.reduced) return;
    $$(sel, root).forEach((e) => {
      const o = a.get(e.dataset[key]);
      if (!o) {
        e.animate(
          [
            { opacity: 0, scale: 0.94 },
            { opacity: 1, scale: 1 },
          ],
          { duration: 320, easing: "cubic-bezier(.2,1,.3,1)" },
        );
        return;
      }
      const r = e.getBoundingClientRect(),
        x = o.left - r.left,
        y = o.top - r.top;
      if (Math.abs(x) + Math.abs(y) > 2)
        e.animate(
          [
            { translate: `${x}px ${y}px`, zIndex: 8 },
            { translate: "0 0", zIndex: 8 },
          ],
          { duration: 480, easing: "cubic-bezier(.2,1,.3,1)" },
        );
    });
  };
  /* hold a row to finish it: the bar runs across and breaks into a tick. Enter does it at once */
  P.holdrow = (el, done) => {
    const bar = E("i", "hr0", el);
    let t0 = 0,
      raf = 0;
    const stop = () => {
        cancelAnimationFrame(raf);
        if (t0) {
          t0 = 0;
          bar.style.width = "0";
          el.classList.remove("hg0");
        }
      },
      k = (t) => {
        const u = clamp((t - t0) / 720, 0, 1);
        bar.style.width = u * 100 + "%";
        if (u < 1) return (raf = requestAnimationFrame(k));
        t0 = 0;
        el.classList.remove("hg0");
        el.classList.add("dn0");
        el.held = 1;
        setTimeout(() => done(el), O.reduced ? 0 : 280);
      };
    el.addEventListener("pointerdown", (e) => {
      if (e.button || (e.target.closest("[data-no],button:not(.hk0)") && e.target.closest("[data-no],button:not(.hk0)") !== el)) return;
      el.held = 0;
      clearTimeout(el.wt);
      el.wt = setTimeout(() => {
        t0 = performance.now();
        el.classList.add("hg0");
        raf = requestAnimationFrame(k);
      }, 140);
    });
    ["pointerup", "pointerleave", "pointercancel"].forEach((n) =>
      el.addEventListener(n, () => {
        clearTimeout(el.wt);
        stop();
      }),
    );
  };
  /* a labelled line in a sheet, its value opens a menu */
  P.line = (label, value, key, icon) => `<button class="ln0" data-f="${key}">${icon ? ic(icon) : ""}<span>${label}</span><b>${value}</b></button>`;
  P.lines = (root, F) =>
    $$("[data-f]", root).forEach(
      (b) =>
        (b.onclick = () => {
          const [opts, fn] = F[b.dataset.f];
          P.menu(
            b,
            opts.map((o) => (Array.isArray(o) ? o : [o])),
            (i, x) => fn(i, x, b),
          );
        }),
    );
  P.date = (d) => {
    const t = new Date(Date.UTC(2026, 11, 22 + d));
    return t.toLocaleString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  };
})();
