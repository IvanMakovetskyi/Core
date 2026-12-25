/* Your own colours for life categories, money categories and projects. One place knows every colour, every page reads it from here.
   life   six colours, always all different. On tasks, blocks, rings, goals and statistics
   mon    one for each money category, all different. Only on the Money pages, so they never stand beside the life colours
   proj   a project looks like the larger project it lies in, or like its life category, until it gets a colour of its own
   A colour is a small mark: an icon, a thin edge, a dot. Grain and surfaces stay as they are. */
(function () {
  if (LOOK.rule !== "marks") return;
  const { $, $$, ic } = O, { c } = P, E = X.E, root = document.documentElement;
  /* twelve choices. The first six are the first colours of life, the next four those of money. The closest pair is 11 steps apart, see README */
  const SET = [["#9c8800", "Old gold"], ["#b467d1", "Violet"], ["#f03a8a", "Pink"], ["#13bd59", "Green"], ["#408eff", "Blue"], ["#1db2bf", "Teal"], ["#0d816a", "Pine"], ["#f485fe", "Orchid"], ["#bcb815", "Lime"], ["#6967c3", "Indigo"], ["#2662fe", "Cobalt"], ["#f183a7", "Rose"]];
  const LIFE = SET.slice(0, 6).map((x) => x[0]), MON = ["#bcb815", "#f485fe", "#6967c3", "#0d816a"], MIC = ["coins", "people", "arrow", "door"], RED = "#ff5a5a", KEY = "core-reference-colours";

  /* ---------- how far apart two colours look (OKLab, times 100) ---------- */
  const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4),
    lab = (h) => { const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(h.slice(i, i + 2), 16))), l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b); return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]; },
    far = (a, b) => { const x = lab(a), y = lab(b); return 100 * Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); },
    hueOf = (h) => { const [, a, b] = lab(h); return Math.round(((Math.atan2(b, a) * 180) / Math.PI + 360) % 360); };
  /* any hue, always equally light and never too pale to see on the dark slabs */
  const byHue = (deg) => {
    const H = (deg * Math.PI) / 180;
    for (let C = 0.17; C > 0.05; C -= 0.005) {
      const a = C * Math.cos(H), b = C * Math.sin(H), l = (0.68 + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (0.68 - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (0.68 - 0.0894841775 * a - 1.291485548 * b) ** 3,
        q = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
      if (q.every((v) => v >= 0 && v <= 1)) return "#" + q.map((v) => Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)).toString(16).padStart(2, "0")).join("");
    }
    return "#888888";
  };

  /* ---------- the choices, kept in this browser ---------- */
  const ok = (h) => /^#[0-9a-f]{6}$/i.test(h), S = { life: [...LIFE], mon: [...MON], proj: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "{}"); (o.life || []).forEach((h, i) => i < 6 && ok(h) && (S.life[i] = h)); (o.mon || []).forEach((h, i) => i < 4 && ok(h) && (S.mon[i] = h)); Object.entries(o.proj || {}).forEach(([k, h]) => L.tree[k] && ok(h) && (S.proj[k] = h)); } catch { /* a private window keeps nothing */ }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* the choice holds until the page is closed */ } };
  const H = (window.HUES = { SET, S, far });
  const up = (id) => { for (let p = L.tree[id].up; p != null; p = L.tree[p].up) if (S.proj[p]) return p; return null; };
  /* what a project shows, and why */
  H.proj = (id) => S.proj[id] || (up(id) != null ? S.proj[up(id)] : S.life[L.tree[id].c]);
  H.like = (id) => (up(id) != null ? L.tree[up(id)].n : L.cats[L.tree[id].c].n);
  H.of = (g, k) => (g === "proj" ? H.proj(k) : S[g][k]);
  H.name = (g, k) => (g === "life" ? L.cats[k].n : g === "mon" ? D.cats[k][0] : L.tree[k].n);
  H.icon = (g, k) => (g === "life" ? L.cats[k].ic : g === "mon" ? MIC[k] : "folder");
  const word = (h) => (SET.find((x) => x[0] === h.toLowerCase()) || [0, "Your own"])[1];
  const paint = () => {
    S.life.forEach((h, i) => (LOOK.cats[i] = h)); LOOK.recolor();
    S.mon.forEach((h, i) => root.style.setProperty("--m" + i, h));
    APP.alive.forEach((V) => LOOK.tag2(V.r.key, V.el)); $$("[data-hu]").forEach(face); O.reduced && O.kick();
  };
  const face = (b) => { const [g, k] = b.dataset.hu.split(":"); b.style.setProperty("--cc", H.of(g, +k)); };

  /* ---------- changing one ---------- */
  const clone = () => JSON.stringify(S), back = (o) => { const q = JSON.parse(o); S.life = q.life; S.mon = q.mon; S.proj = q.proj; keep(); paint(); tell(); };
  const subs = new Set(), tell = () => subs.forEach((f) => f());
  /* a taken colour changes places, so no two categories ever look the same. Projects may share one */
  const set = (g, k, h, quiet) => { if (g === "proj") { if (h) S.proj[k] = h; else delete S.proj[k]; } else { const o = S[g].findIndex((x, i) => i !== k && x === h); if (o >= 0) S[g][o] = S[g][k]; S[g][k] = h; } paint(); if (!quiet) keep(); };
  H.set = (g, k, h) => {
    const o = clone(), was = H.of(g, k), t = g === "proj" ? -1 : S[g].findIndex((x, i) => i !== k && x === h); if (h && h === was && (g !== "proj" || S.proj[k])) return;
    set(g, k, h); tell(); P.undo(t >= 0 ? `${H.name(g, k)} and ${H.name(g, t)} changed places` : h ? `${H.name(g, k)}: ${word(h)}` : `${H.name(g, k)} looks like ${H.like(k)}`, () => back(o));
  };
  H.first = () => { const o = clone(); S.life = [...LIFE]; S.mon = [...MON]; S.proj = {}; keep(); paint(); tell(); P.undo("All first colours are back", () => back(o)); };
  H.changed = () => S.life.some((h, i) => h !== LIFE[i]) || S.mon.some((h, i) => h !== MON[i]) || Object.keys(S.proj).length > 0;

  /* ---------- the picker: twelve colours and any hue ---------- */
  const near = (g, k, h) => {
    if (far(h, RED) < 10) return ["warn", "Close to the red of late things"];
    const l = (g === "proj" ? Object.keys(S.proj).map(Number) : S[g].map((_, i) => i)).filter((i) => i !== k).map((i) => [far(h, H.of(g, i)), i]).sort((a, b) => a[0] - b[0])[0];
    if (!l || l[0] > 10 || (g === "proj" && l[0] < 0.5)) return null; return ["warn", `Hard to tell from ${H.name(g, l[1])}`];
  };
  H.panel = (host, g, k) => {
    let own = null, start = null;
    const dr = (foc) => {
      const cur = H.of(g, k), mine = g !== "proj" || !!S.proj[k], w = mine ? near(g, k, cur) : null, who = (h) => (g === "proj" ? Object.keys(S.proj).map(Number) : S[g].map((_, i) => i)).find((i) => i !== k && H.of(g, i) === h);
      host.innerHTML = `<div class="hp9">${g === "proj" ? `<button class="in9" data-like aria-pressed="${!mine}"><i style="--cc:${up(k) != null ? S.proj[up(k)] : S.life[L.tree[k].c]}"></i><span>Like ${H.like(k)}</span>${ic("check")}</button>` : ""}
<div class="sw12" role="radiogroup" aria-label="Colour of ${H.name(g, k)}">${SET.map(([h, n], i) => { const o = who(h), on = mine && cur === h; return `<button role="radio" aria-checked="${on}" tabindex="${on || (i === 0 && !SET.some((x) => x[0] === cur && mine)) ? 0 : -1}" data-h="${h}" aria-label="${n}${o != null ? `, ${H.name(g, o)} has it` : ""}" title="${n}${o != null ? `, ${H.name(g, o)} has it` : ""}"><i style="background:${h}">${on ? ic("check") : o != null ? ic(H.icon(g, o)) : ""}</i></button>`; }).join("")}</div>
<label class="hr9"><span>Any other</span><input type="range" min="0" max="359" value="${hueOf(cur)}" aria-label="Any other hue" style="--cc:${cur}" /></label>
<p class="ms9 ${w ? "warn" : ""}">${w ? ic("warn") + w[1] : g === "proj" ? "Smaller projects inside follow it" : "A colour that is taken changes places"}</p></div>`;
      const pick = (h) => { H.set(g, k, h); dr(h); };
      const like = $("[data-like]", host); if (like) like.onclick = () => { S.proj[k] && H.set(g, k, null); dr("like"); };
      const B = $$("[data-h]", host); B.forEach((b, i) => { b.onclick = () => pick(b.dataset.h); b.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 6, ArrowUp: -6 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); const n = B[(i + d + 12) % 12]; B.forEach((x) => (x.tabIndex = -1)); n.tabIndex = 0; n.focus(); }; });
      const r = $("input", host); r.onkeydown = (e) => e.stopPropagation();
      r.oninput = () => { if (!start) start = clone(); own = byHue(+r.value); r.style.setProperty("--cc", own); if (g === "proj") S.proj[k] = own; else S[g][k] = own; paint(); const q = near(g, k, own), m = $(".ms9", host); m.className = "ms9 " + (q ? "warn" : ""); m.innerHTML = q ? ic("warn") + q[1] : "Free, and easy to tell apart"; $$("[aria-checked=true]", host).forEach((x) => { x.setAttribute("aria-checked", false); $("i", x).innerHTML = ""; }); if (like) like.setAttribute("aria-pressed", false); };
      r.onchange = () => { if (!start) return; const o = start; start = null; keep(); tell(); P.undo(`${H.name(g, k)}: a colour of your own`, () => back(o)); };
      if (foc) (foc === "like" ? like : B.find((b) => b.dataset.h === foc))?.focus({ preventScroll: true });
    };
    dr(); subs.forEach((q) => q.at && !q.at.isConnected && subs.delete(q)); const f = () => (host.isConnected ? host.contains(document.activeElement) && document.activeElement.type === "range" ? 0 : dr() : subs.delete(f)); f.at = host; subs.add(f); return dr;
  };
  H.pick = (at, g, k) => P.pop(at, `<h3 class="t2" style="margin-bottom:12px">Colour of ${H.name(g, k)}</h3><div class="ph9"></div>`, { w: 348, on: (m) => H.panel($(".ph9", m), g, k) });
  /* the dot that shows a colour and opens the picker */
  H.dot = (g, k, text = "") => `<button class="hu9 ${text ? "a-c" : ""}" data-hu="${g}:${k}" style="--cc:${H.of(g, k)}" aria-label="Colour of ${H.name(g, k)}" title="Colour of ${H.name(g, k)}"><i></i>${text}</button>`;
  addEventListener("pointerdown", (e) => { const b = e.target.closest && e.target.closest("[data-hu]"); if (b && b.closest("[role=slider]")) e.stopPropagation(); }, true);
  addEventListener("keydown", (e) => { const b = e.target.closest && e.target.closest("[data-hu]"); if (b && b.closest("[role=slider]") && /^Arrow/.test(e.key)) e.stopPropagation(); }, true);
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-hu]"); if (!b) return; e.preventDefault(); e.stopPropagation(); const [g, k] = b.dataset.hu.split(":"); H.pick(b, g, +k); }, true);

  /* ---------- marks on the pages ---------- */
  const TX = D.tx, mk = (e, k) => { if (k == null || k < 0 || k > 3 || isNaN(k)) e.removeAttribute("data-mon"); else if (e.dataset.mon !== String(k)) e.dataset.mon = k; };
  LOOK.tag2 = (key, el) => {
    if (/^money/.test(key)) {
      const nm = D.cats.map((x) => x[0]);
      $$(".vx9[data-v]", el).forEach((e) => { const k = +e.dataset.v; mk(e, k); if (!$(".hu9", e)) e.insertAdjacentHTML("beforeend", H.dot("mon", k)); });
      $$(".ll [data-id]", el).forEach((e) => { const t = TX.find((x) => String(x.id) === e.dataset.id); mk(e, t && t.cat); });
      $$(".rp .r2[data-s]", el).forEach((e) => mk(e, [3, 3, 3, 2, 3, 3, 3][+e.dataset.s]));
      $$(".ot2[data-k]", el).forEach((e) => mk(e, +e.dataset.k));
      $$(".im button[data-k],.lns [data-f=ct]", el).forEach((e) => mk(e, nm.findIndex((n) => e.textContent.includes(n))));
      /* where only the name of the category stands, it gets a dot */
      $$("button[data-ct],span", el).forEach((e) => { if (e.children.length || e.closest(".vx9,.ln1,.po")) return; const k = nm.indexOf(e.textContent.trim()); if (k >= 0) { mk(e, k); e.dataset.md = 1; } else if (e.dataset.md) { mk(e, null); e.removeAttribute("data-md"); } });
      $$(".dy9", el).forEach((e) => { const l = TX.filter((t) => t.day === +e.dataset.d); $$(".pt", e).forEach((p, i) => mk(p, l[i] && l[i].cat)); });
    }
    if (/^projects/.test(key)) {
      $$("[data-in]", el).forEach((e) => { const k = +e.dataset.in; e.style.setProperty("--cc", H.proj(k)); const s = L.kids(k).filter((z) => z.st !== "Gone"); $$(".ins i[title]", e).forEach((z) => { const q = s.find((x) => x.n === z.title); q && z.style.setProperty("--cc", H.proj(q.id)); }); });
    }
    /* beside its name a project has a dot, but only when you gave it a colour */
    if (/^(tasking|calendar|overview|review)/.test(key)) {
      const own = L.tree.filter((p) => S.proj[p.id] || up(p.id) != null), was = $$("[data-pj]", el);
      if (!own.length && !was.length) return;
      $$("small,.l0 button,button,span,em", el).forEach((e) => { if (e.children.length || e.closest(".hu9,.hp9")) return; const t = e.textContent.trim(), p = t.length < 60 && own.find((x) => t === x.n || t.startsWith(x.n + ",")); if (p) { e.dataset.pj = p.id; e.style.setProperty("--pc", H.proj(p.id)); } else if (e.dataset.pj) { e.removeAttribute("data-pj"); } });
    }
  };

  /* ---------- Settings, Colours: everything that has a colour on one page ---------- */
  const view = {
    n: "Colours",
    css: `.hc9{grid-template-columns:minmax(0,1.7fr) minmax(330px,1fr);grid-template-rows:minmax(0,1fr)} .hc9 .aa{padding:20px 22px 12px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 18px;grid-template-rows:auto minmax(0,1fr) auto} .hc9 .aa>.ft{grid-column:1/-1;display:flex;gap:18px;align-items:center;min-height:54px;padding:0 8px} .hc9 h2{padding:0 12px 8px} .hc9 .cl{margin:0 -4px} .hr2{display:grid;grid-template-columns:20px 24px minmax(0,1fr);align-items:center;gap:12px;width:100%;min-height:52px;padding:4px 12px;border-radius:10px;text-align:left;color:var(--hi);font-size:16.5px} .hr2:hover{background:rgba(var(--warm),.06)} .hr2[aria-pressed=true]{background:rgba(var(--warm),.13);color:#fff} .hr2>i{width:16px;height:16px;border-radius:5px;background:var(--cc)} .hr2>i.o{background:none;box-shadow:inset 0 0 0 2px var(--cc)} .hr2 small{display:block;color:var(--mu);font-size:14px} .hr2 svg{color:var(--cc)} .hc9 .bb{padding:22px 26px;display:flex;flex-direction:column;gap:16px} .sm9{display:grid;gap:10px;margin-top:4px} .sm9 .r2{cursor:default}`,
    html: `<div class="gr hc9"><section class="aa a-sl"></section><section class="bb a-sl a-sc"></section></div>`,
    run(b) {
      let cur = ["life", 5];
      const row = (g, k, d = 0) => { const like = g === "proj" && !S.proj[k]; return `<button class="hr2" data-cg="${g}:${k}" aria-pressed="${cur[0] === g && cur[1] === k}" style="--cc:${H.of(g, k)};${d ? `padding-left:${12 + d * 22}px` : ""}"><i class="${like ? "o" : ""}"></i>${ic(H.icon(g, k))}<span class="ell">${H.name(g, k)}<small>${like ? `Like ${H.like(k)}` : word(H.of(g, k))}</small></span></button>`; };
      const tree = (p, d) => row("proj", p.id, d) + L.kids(p.id).filter((x) => !/Gone|Archived/.test(x.st)).map((x) => tree(x, d + 1)).join("");
      const list = () => {
        const y = $$(".cl", b).map((x) => x.scrollTop), foc = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.cg;
        $(".aa", b).innerHTML = `<h2 class="t2">Life</h2><h2 class="t2">Money</h2><h2 class="t2">Projects</h2><div class="cl a-sc">${L.cats.map((x) => row("life", x.id)).join("")}</div><div class="cl a-sc">${D.cats.map((_, i) => row("mon", i)).join("")}</div><div class="cl a-sc">${L.tree.filter((p) => p.up == null && !/Gone|Archived/.test(p.st)).map((p) => tree(p, 0)).join("")}</div><div class="ft">${H.changed() ? c("All first colours", "undo", "data-fi") : ""}<span class="sm">An empty mark follows another colour</span></div>`;
        $$(".cl", b).forEach((x, i) => (x.scrollTop = y[i] || 0));
        C3.on(b, "[data-cg]", (x) => { const [g, k] = x.dataset.cg.split(":"); cur = [g, +k]; list(); side(); }); const f = $("[data-fi]", b); if (f) f.onclick = () => { H.first(); }; if (foc) $(`[data-cg="${foc}"]`, b)?.focus({ preventScroll: true });
      };
      /* how it will look, with the marks of the real pages */
      const samp = () => { const [g, k] = cur, n = H.name(g, k), h = H.of(g, k), i = H.icon(g, k); $(".sm9", b).innerHTML = g === "mon" ? `<div class="r2 mk0" style="--cc:${h}">${ic(i)}<span>${(TX.find((t) => t.cat === k) || { text: n }).text}<small>${n}, Card</small></span><em>${O.eur(Math.abs((TX.find((t) => t.cat === k) || { amt: 0 }).amt), 1)}</em></div>` : `<div class="r2 mk0" style="--cc:${h}">${ic(i)}<span>${g === "proj" ? n : (D.tasks.find((t) => t.cat === k) || { title: n }).title}<small>${g === "proj" ? L.tree[k].what : n}</small></span></div>`; };
      const side = () => { const [g, k] = cur; $(".bb", b).innerHTML = `<div><p class="a-m">${{ life: "Life category", mon: "Money category", proj: "Project" }[g]}</p><h1 class="a-h" style="font-size:34px">${H.name(g, k)}</h1></div><div class="ph9"></div><div class="hl"></div><p class="a-m">On the pages</p><div class="sm9"></div><p class="sm">${{ life: "On tasks, blocks, rings, goals and in statistics.", mon: "On limits, payments and in the statistics of Money.", proj: "On Projects, and as a dot beside its name on tasks." }[g]} Numbers and grain keep their own light.</p>`; H.panel($(".ph9", b), g, k); samp(); };
      list(); side(); const f = () => { if (!b.isConnected) return subs.delete(f); list(); samp(); }; f.at = b; subs.add(f);
      b.addEventListener("input", samp);
    },
  };
  H.view = view;
  APP.set.settings.it.tabs.push(view);
  paint();
})();
