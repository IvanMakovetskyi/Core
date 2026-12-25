/* One app instead of many pages. Scripts of approved and picked pages register here; a view is mounted when you go there,
   sleeps while you are elsewhere and is taken away when five others were used since. */
(function () {
  const { $, $$, ic, clamp } = O, E = X.E, A = (window.APP = { base: {}, set: {}, alive: new Map(), now: null });

  /* ---------- a mounted view owns its listeners and clocks. They rest when it is hidden and go when it goes ---------- */
  let sc = null;
  const win = window, add = win.addEventListener.bind(win), rem = win.removeEventListener.bind(win), si = win.setInterval.bind(win), so = win.setTimeout.bind(win), ci = win.clearInterval.bind(win), wr = new WeakMap();
  const within = (S, f) => { const o = sc; sc = S; try { return f(); } finally { sc = o; } };
  A.free = (f) => within(null, f);
  win.addEventListener = (n, f, o) => {
    if (!sc) return add(n, f, o);
    const S = sc; let w = wr.get(f);
    if (!w || w.S !== S) { w = function (e) { if (S.on) return typeof f === "function" ? f.call(this, e) : f.handleEvent(e); }; w.S = S; wr.set(f, w); } S.off.push(() => rem(n, w, o)); add(n, w, o);
  };
  win.removeEventListener = (n, f, o) => { rem(n, f, o); const w = f && wr.get(f); w && rem(n, w, o); };
  win.setInterval = (f, ms, ...a) => { if (!sc) return si(f, ms, ...a); const S = sc, id = si(() => S.on && f(...a), ms); S.off.push(() => ci(id)); return id; };
  win.setTimeout = (f, ms, ...a) => { if (!sc || typeof f !== "function") return so(f, ms, ...a); const S = sc; return so(() => S.dead || within(S, () => f(...a)), ms); };
  /* a page that is put away has no size. Pages that measure themselves drew themselves for a size of nothing then, and once more a frame after they were shown.
     They are told about a change only while they are shown, and only when their size really is another one */
  const RO = win.ResizeObserver;
  win.ResizeObserver = class extends RO {
    constructor(f) {
      const S = sc, was = new WeakMap(), news = (e) => { const w = e.target.clientWidth, h = e.target.clientHeight, p = was.get(e.target); if (e.target.tagName === "CANVAS") return true; if (!S.on || !w || !h || (p && p[0] === w && p[1] === h)) return false; was.set(e.target, [w, h]); return true; };
      super(!S ? f : (l, o) => { const k = l.filter(news); k.length && within(S, () => f(k, o)); });
      this.first = (t) => { if (S && t.tagName !== "CANVAS") (S.ro ||= []).push(() => news({ target: t }) && f([{ target: t, contentRect: t.getBoundingClientRect() }], this)); };
    }
    observe(t, o) { super.observe(t, o); this.first(t); }
  };
  /* parts that belong to the whole app are never owned by a view */
  ["undo", "fly", "menu", "sheet", "pop", "ask"].forEach((k) => { const f = P[k]; P[k] = (...a) => A.free(() => f(...a)); });

  /* ---------- styles once, however often a view comes back ---------- */
  const sty = new Map();
  A.css = (cls, css) => { const k = cls + "|" + css; if (!css || sty.has(k)) return; sty.set(k, 1); E("style", "", document.head, `.${cls} { ${css} }`); };
  const vx = new Map();
  let nv = 0;
  P.mount = (host, v, api) => {
    const css = v.css || "";
    if (!vx.has(css)) { vx.set(css, "vx" + ++nv); css && E("style", "", document.head, `.vx${nv} { ${css} }`); }
    const w = E("section", `vw ${vx.get(css)}`, host), has = v.left || v.mid || v.right,
      s = has ? E("div", "vs", w, `<div class="vl a-f">${v.left || ""}</div><div class="mid">${v.mid || ""}</div><div class="vr a-f">${v.right || ""}</div>`) : w,
      b = E("div", "vb", w, typeof v.html === "function" ? v.html() : v.html || "");
    has && w.classList.add("hs");
    let draw;
    try { draw = v.run && v.run(b, s, api); } catch (e) { console.error(`${v.name || v.n}: ${e.stack}`); }
    Z.wire(w);
    return { w, b, s, draw: typeof draw === "function" ? draw : null };
  };

  /* ---------- registration ---------- */
  P.set = (name, [it]) => (A.base[name] = it);
  P.refs = (meta, list) => { const it = list[0]; A.set[meta.file] = { meta, it }; };

  /* ---------- the map: areas, pages, tabs, views. See map.js ---------- */
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  A.map = (areas) => {
    A.areas = areas; A.pages = []; A.routes = [];
    areas.forEach(([an, pages]) => pages.forEach((p) => {
      const pg = { area: an, ar: slug(an).split("-")[0] === "look" ? "back" : slug(an).split("-")[0], slug: slug(p.slug || p.n), n: p.n, ic: p.ic, i: A.pages.length };
      pg.tabs = p.tabs.map(([n, v], i) => {
        const t = { n, slug: slug(n), i, pg };
        t.views = (Array.isArray(v) ? v : [[null, v]]).map(([vn, src], j) => { const r = { page: pg, tab: t, n: vn, slug: vn ? slug(vn) : "", i: j, src }; r.key = [pg.slug, t.slug, r.slug].filter(Boolean).join("/"); A.routes.push(r); return r; });
        return t;
      });
      A.pages.push(pg);
    }));
  };
  A.find = (path) => {
    const [p, t, v] = path.replace(/^#?\/?/, "").split("/"), pg = A.pages.find((x) => x.slug === p) || A.pages[0], tb = pg.tabs.find((x) => x.slug === t) || pg.tabs[0];
    return tb.views.find((x) => x.slug === v) || tb.views[tb.last || 0];
  };
  /* "tasking!Week" is a tab of an approved page, "tasking:Line" one of a picked page. MOVED says where a tab without its own place went */
  A.where = (file, tab) => { const k = `${file}/${tab}`; if (A.MOVED[k]) return A.find(A.MOVED[k]); return A.routes.find((r) => r.src === `${file}:${tab}` || r.src === `${file}!${tab}`) || null; };

  /* ---------- going somewhere ---------- */
  let from = null;
  const see = (e) => { const t = e.target.closest && e.target.closest("button,a,[tabindex],.a-sl"); const r = t ? t.getBoundingClientRect() : { left: e.clientX, top: e.clientY, width: 1, height: 1 }; from = { x: e.clientX || r.left + r.width / 2, y: e.clientY || r.top + r.height / 2, r: { x: r.left, y: r.top, w: r.width, h: r.height }, at: performance.now() }; };
  add("pointerdown", see, true); add("keydown", (e) => /^(Enter| )$/.test(e.key) && see(e), true);
  P.go = (to, arg) => {
    if (typeof to === "string" && /\.html/.test(to)) to = A.old(to);
    if (typeof to === "object") to = to.key;
    if (arg != null) A.arg = arg;
    const h = "#" + to.replace(/^#?\/?/, "");
    if (h === location.hash) return A.show();
    location.hash = h;
  };
  Object.defineProperty(P, "href", { set: (u) => P.go(u) });
  Object.defineProperty(P, "search", { set: (u) => P.go(A.now.r.src.split(/[:!]/)[0] + ".html" + String(u)) });
  A.old = (u) => { const m = u.match(/([a-z]+)\.html(?:\?([^#]*))?/), q = new URLSearchParams(m[2] || ""), to = A.OLD[m[1]] || m[1]; ["v", "tab", "still"].forEach((k) => q.delete(k)); return to + (String(q) ? "?" + q : ""); };
  document.addEventListener("click", (e) => { const a = e.target.closest("a[href]"); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; const h = a.getAttribute("href"); if (/^[a-z]+\.html/.test(h) && !a.dataset.out) { e.preventDefault(); P.go(h); } });

  /* ---------- mounting ---------- */
  const mount = (r) => {
    const S = { on: 1, off: [], dead: 0 }, V = { r, S, key: r.key };
    const [, file, how, name] = r.src.match(/^([a-z]+)([:!])(.+)$/) || [0, r.page.slug, "", ""], st = A.set[file], home = (st && st.meta.home) || file, base = A.base[home], it = st ? st.it : {};
    const el = (V.el = E("main", `pg v x-${file} r-${r.key.replace(/\//g, "_")}`, A.host));
    el.setAttribute("aria-label", [r.page.n, r.tab.n, r.n].filter(Boolean).join(", ")); el.tabIndex = -1;
    /* a page prepared while another one is open gets its own height at once. With the height of the other one it noticed the difference after opening and drew itself again */
    const two = r.tab.views.length > 1, C0 = A.host.classList; if (LOOK.mounting && C0.contains("two") !== two) { C0.toggle("two", two); el.style.top = getComputedStyle(el).top; C0.toggle("two", !two); }
    P.page = home;
    if (/^\d$/.test(name || "")) LOOK.params.set("tab", name);
    const bar = E("div", "shim", el, '<div class="mid"></div>'); bar.hidden = true;
    const needBase = how === "!" || it.keep;
    if (needBase && base) { A.css("b-" + home, typeof base.css === "string" ? base.css : ""); el.classList.add("b-" + home); }
    if (how !== "!" && it.css) A.css("x-" + file, it.css);
    const own = it.tabs || [];
    if (P.EMPTY) own.forEach((t) => { (P.EMPTY[home] ||= {})[t.n] = t.empty || P.EMPTY[home][t.n] || ["rows", "Nothing here yet", "It fills itself as you use core.", "Go to the day", "arrow"]; });
    within(S, () => {
      P.tabs = (pg, _bar, T, o = {}) => {
        const all = how === "!" ? T : [...own, ...T], i = all.findIndex((t) => t.n === name), t = all[i];
        if (!t) { console.error(`${r.key}: no tab ${name}`); return { go() {}, B: [], cur: 0 }; }
        const v = t.v ? { ...P.V[t.v], ...t.with } : t,
          api = { cur: Math.max(0, T.indexOf(t)), arg: A.arg ?? null, B: [], redraw: () => V.m && V.m.draw && V.m.draw(), go: (k, arg) => { const n = typeof k === "string" ? k : (all[k] || {}).n, w = A.where(home, n) || A.where(file, n); if (!w) return console.error(`${r.key}: nowhere to go, ${n}`); if (w.key === V.key) return V.m.draw && V.m.draw(arg); P.go(w, arg); } };
        V.m = api.B[api.cur] = P.mount(pg, v, api);
        if (api.arg != null && V.m.draw) V.m.draw(api.arg);
        A.arg = null;
        if (P.state) P.cover(V.m.b, home, t.n);
        o.on && o.on(api.cur, V.m);
        return api;
      };
      if (how === "" ) { A.own[r.src](el, V); if (P.state) P.cover($(".vb", el) || el, home, ""); }
      else if (how === "!" || it.keep) base.run(el, bar);
      else P.tabs(el, bar, []);
      how !== "!" && it.run && it.run(el, bar);
      Z.wire(el, "rise"); LOOK.tag && LOOK.tag(el, V);
      /* the first message about a size comes at once and not a frame later */
      S.ro && S.ro.splice(0).forEach((f) => f());
      if (P.state && !$(".cov0", el)) P.cover(el, home, name === "1" ? "Today" : name === "2" ? "Repeating" : name, P.state);
    });
    return V;
  };
  const drop = (V) => { V.S.dead = 1; V.S.on = 0; V.S.off.forEach((f) => f()); V.el.remove(); A.alive.delete(V.key); };
  P.unstate = () => { P.state = null; const r = A.now.r; [...A.alive.values()].forEach((v) => v !== A.now && drop(v)); const o = A.now; o.key += "-old"; A.alive.delete(r.key); A.now = null; A.show({ old: o, kind: "view" }); };

  /* ---------- showing ---------- */
  /* what every page reads. A view that slept while this changed is built again, so no page shows old numbers */
  const sig = () => { try { return JSON.stringify([D.tasks, D.tx, D.box, D.blocks, D.rings, D.goals, L.goals, L.tree, D.notes], (k, v) => (k === "list" || k === "src" || k === "ref" ? undefined : v)); } catch { return String(Math.random()); } };
  const shutAll = () => { P.shut && P.shut(); P.unsheet && P.unsheet(1); P.unpop && P.unpop(); };
  const HUE = ["--go", "--at", "--key", "--ar", "--gr", "--kr"];
  /* a view is built while you point at its name, so a press only has to move it */
  A.warm = (r) => {
    if (!r || O.reduced || LOOK.motion < 6 || A.alive.has(r.key) || A.stop || !A.now || r === A.now.r || P.state) return;
    const pg = P.page, pr = LOOK.params, arg = A.arg; LOOK.params = new URLSearchParams(); A.arg = null; LOOK.mounting = 1;
    let V; try { V = mount(r); V.el.style.visibility = "hidden"; V.el.inert = true; LOOK.snap(V.el); } finally { LOOK.mounting = 0; P.page = pg; LOOK.params = pr; A.arg = arg; }
    V.el.hidden = true; V.el.style.visibility = ""; V.S.on = 0; V.sig = sig(); const l = [...A.alive]; A.alive.clear(); A.alive.set(r.key, V); l.forEach(([k, v]) => A.alive.set(k, v));
  };
  /* moves one part of the open view, with its grain */
  A.ride = (part, o) => {
    if (!A.motion || !A.motion.part || O.reduced || !A.now) return;
    A.stop && A.stop();
    let over = 0; const fin = () => { over = 1; if (A.stop === quick) A.stop = null; }, quit = A.motion.part(part, { kind: "view", dir: 1, ...o, root: A.now.el, done: fin }), quick = () => { quit(); fin(); };
    if (typeof quit === "function" && LOOK.motion > 5 && !over) A.stop = quick;
  };
  A.show = (o = {}) => {
    const [path, qs = ""] = location.hash.replace(/^#/, "").split("?"), r = A.find(path || "overview");
    LOOK.params = new URLSearchParams(qs);
    const old = o.old || A.now;
    let V = A.alive.get(r.key);
    const now9 = sig();
    if (V && V !== old && V.sig !== now9 && !(V.m && V.m.draw)) { drop(V); V = null; }
    if (V && V === old && !qs && A.arg == null) return V.m && V.m.draw && V.m.draw();
    if (V && (qs || A.arg != null) && V !== old) { drop(V); V = null; }
    else if (V && V === old) { old.key += "-old"; A.alive.delete(r.key); V = null; }
    shutAll();
    const R0 = old && old.r, kind = o.kind || (!R0 ? "first" : R0.page !== r.page ? "page" : R0.tab !== r.tab ? "tab" : "view"),
      dir = !R0 ? 1 : kind === "page" ? Math.sign(r.page.i - R0.page.i) || 1 : kind === "tab" ? Math.sign(r.tab.i - R0.tab.i) || 1 : Math.sign(r.i - R0.i) || 1;
    /* the page that leaves keeps the colours of its own area until it is gone */
    if (old && LOOK.rule) { const cs = getComputedStyle(old.el); HUE.forEach((k) => old.el.style.setProperty(k, cs.getPropertyValue(k))); }
    if (V) HUE.forEach((k) => V.el.style.removeProperty(k));
    LOOK.room(r.page.ar);
    document.documentElement.dataset.area = r.page.ar;
    r.tab.last = r.i;
    chrome(r, kind);
    /* the same scene with another part: only that part changes */
    if (old && old.swap && r.src === R0.src && !qs) { A.stop && A.stop(); old.r = r; A.alive.delete(old.key); old.key = r.key; A.alive.set(r.key, old); const part = old.swap(r, R0);
      part && A.ride(part, { kind, dir });
      return; }
    if (old) { old.S.on = 0; old.el.inert = true; old.sig = now9; }
    /* the page that leaves stands still while the row of views comes or goes */
    if (old && LOOK.motion > 5) old.el.style.top = getComputedStyle(old.el).top;
    if (V) V.el.style.top = "";
    A.host.classList.toggle("two", r.tab.views.length > 1);
    if (V) { V.el.hidden = false; V.el.inert = false; V.S.on = 1; A.alive.delete(r.key); within(null, () => V.m && V.m.draw && V.m.draw()); }
    else { LOOK.mounting = !!A.motion && LOOK.motion > 5; try { V = mount(r); } finally { LOOK.mounting = 0; } }
    A.alive.set(r.key, V); A.now = V; P.page = r.page.slug;
    A.host.insertBefore(V.el, old ? old.el.nextSibling : null);
    document.title = [r.n || r.tab.n, r.page.n, "core"].filter((x, i, l) => l.indexOf(x) === i).join(", ");
    A.say.textContent = V.el.getAttribute("aria-label");
    const end = () => { if (old && old !== A.now) { old.el.hidden = true; old.el.querySelectorAll('[style*="will-change"]').forEach((e) => (e.style.willChange = "")); if (/-old$/.test(old.key)) drop(old); } [...A.alive.values()].slice(0, -8).forEach((v) => v !== A.now && drop(v)); O.reduced && O.kick(); };
    A.stop && A.stop();
    if (O.reduced || !A.motion) { A.stop = null; end(); }
    else {
      const f = from && performance.now() - from.at < 900 ? from : null;
      let done = 0;
      const fin = () => { if (done) return; done = 1; if (A.stop === quick) A.stop = null; end(); }, quit = A.motion.go({ neu: V.el, old: old && old.el, kind, dir, from: f, r, r0: R0, done: fin }) || (() => {}), quick = () => { quit(); fin(); };
      A.stop = done ? null : quick;
    }
  };

  /* ---------- the bar: areas, pages, tabs, views ---------- */
  let bar, last;
  A.boot = () => {
    const app = E("div", "app", document.body); A.host = app;
    bar = E("header", "bar", app, `<nav aria-label="Pages">${A.areas.map(([an]) => `<span class="ar" role="group" aria-label="${an}">${A.pages.filter((p) => p.area === an).map((p) => `<a href="#${p.slug}" data-p="${p.slug}" aria-label="${p.n}" title="${an}: ${p.n}">${ic(p.ic)}<span><b>${p.n}</b></span></a>`).join("")}</span>`).join("")}</nav><div class="mid"></div><div class="aa"><button class="wr" aria-label="Write">${ic("plus")}Write</button><button class="fi" aria-label="Find anything, Ctrl K">${ic("search")}</button><button class="cl" aria-label="Clear the screen" aria-pressed="false">${ic("focus")}</button></div>`);
    A.sub = E("div", "sub", app); A.say = E("p", "sr", app); A.say.setAttribute("aria-live", "polite");
    const cl = $(".cl", bar);
    cl.onclick = () => { const on = app.classList.toggle("clear"); cl.setAttribute("aria-pressed", on); cl.innerHTML = ic(on ? "expand" : "focus"); cl.setAttribute("aria-label", on ? "Bring the bar back" : "Clear the screen"); };
    add("hashchange", () => A.show());
    let wm; const point = (e) => { const b = e.target.closest && e.target.closest(".bar nav a,.bar .mid button,.sub button"); clearTimeout(wm); if (!b || !A.now) return; const r = A.now.r, i = +b.dataset.i, to = b.dataset.p ? A.find(b.dataset.p) : b.closest(".sub") ? r.tab.views[i] : r.page.tabs[i] && r.page.tabs[i].views[r.page.tabs[i].last || 0]; wm = so(() => A.warm(to), 45); };
    add("pointerover", point); add("focusin", point);
    add("keydown", (e) => {
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable || e.ctrlKey || e.metaKey || e.altKey) return;
      const r = A.now && A.now.r; if (!r || $(".dg") || $(".is9.op")) return;
      if (/^[1-9]$/.test(e.key) && r.page.tabs[+e.key - 1]) { const t = r.page.tabs[+e.key - 1]; e.stopImmediatePropagation(); P.go(t.views[t.last || 0]); }
      if ((e.key === "[" || e.key === "]") && r.tab.views.length > 1) { const n = r.tab.views.length; P.go(r.tab.views[(r.i + (e.key === "]" ? 1 : n - 1)) % n]); }
      if (e.key === " " && (e.target === document.body || e.target.classList.contains("pg"))) { e.preventDefault(); cl.click(); }
    }, true);
  };
  const chrome = (r, kind) => {
    $$("nav a", bar).forEach((a) => (a.dataset.p === r.page.slug ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
    if (!last || last.page !== r.page) {
      const mid = $(".mid", bar);
      mid.innerHTML = P.seg(r.page.tabs.map((t) => t.n), 'aria-label="Tabs"');
      $$("button", mid).forEach((b, i) => (b.title = `${r.page.tabs[i].n}, ${i + 1}`));
      const sw = $(".a-sw", mid);
      let quiet = 1;
      sw.pick = P.sw(sw, (i) => { if (quiet) return; const t = r.page.tabs[i]; if (A.now && A.now.r.page === t.pg && A.now.r.tab !== t) P.go(t.views[t.last || 0]); }, r.tab.i);
      quiet = 0; A.motion && A.motion.tabs && kind !== "first" && !O.reduced && A.motion.tabs($$("button", mid));
      sw.quiet = (f) => { quiet = 1; f(); quiet = 0; };
    } else { const sw = $(".mid .a-sw", bar), b = $$("button", sw)[r.tab.i]; if (b.getAttribute("aria-pressed") !== "true") sw.quiet(() => b.click()); }
    if (!last || last.tab !== r.tab) {
      A.sub.innerHTML = r.tab.views.length > 1 ? `<div class="vsw" role="group" aria-label="Views"><i></i>${r.tab.views.map((v, i) => `<button data-i="${i}">${v.n}</button>`).join("")}</div>` : "";
      $$("button", A.sub).forEach((b, i) => { b.title = `${r.tab.views[i].n}, press [ or ]`; b.onclick = () => P.go(r.tab.views[i]); });
    }
    const bs = $$("button", A.sub), i0 = $("i", A.sub);
    bs.forEach((b, i) => b.setAttribute("aria-pressed", i === r.i));
    if (bs[r.i]) { const fresh = !last || last.tab !== r.tab; const put = () => { i0.style.cssText = `left:${bs[r.i].offsetLeft}px;width:${bs[r.i].offsetWidth}px`; }; if (fresh) { i0.style.transition = "none"; put(); document.fonts.ready.then(put); so(() => (i0.style.transition = ""), 60); } else put(); }
    last = r;
  };
})();

/* leaving parts: the open movement decides how they go */
P.out = (el, kind, now) => { if (now || O.reduced || !APP.motion || !APP.motion.out) return el.remove(); el.classList.add("lv0"); el.inert = true; el.style.pointerEvents = "none"; const t = setTimeout(() => el.remove(), 700); APP.motion.out(el, kind, () => { clearTimeout(t); el.remove(); }); };
P.land = (gh, c) => { if (O.reduced || !APP.motion || !APP.motion.land) return gh.remove(); gh.style.pointerEvents = "none"; const t = setTimeout(() => gh.remove(), 700); APP.motion.land(gh, c, () => { clearTimeout(t); gh.remove(); }); };
