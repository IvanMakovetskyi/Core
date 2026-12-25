/* 6 to 10. Finds out which category a task, block, project, goal or ring belongs to and writes it on the element as data-k.
   One place decides, so the same record has the same colour on every page. */
(function () {
  if (!LOOK.rule) return;
  const T = D.tasks;
  const blk = (id) => { const e = D.blocks.find((x) => String(x.id) === String(id)); if (e && e.c == null && D.norm) D.norm(e); return e && e.k !== "deadline" ? e.c : null; };
  const RULES = [
    [/^tasking/, "[data-id]", (e) => T[+e.dataset.id] && T[+e.dataset.id].cat],
    [/^tasking/, ".r2[data-o],.r2.n[data-t]", (e) => { const n = e.querySelector("span"), t = n && T.find((x) => n.textContent.startsWith(x.title)); return t && t.cat; }],
    [/^calendar\/(week|day)/, "[data-id]", (e) => blk(e.dataset.id)],
    [/^calendar\/week/, ".k[data-t]", (e) => T[+e.dataset.t] && T[+e.dataset.t].cat],
    [/^calendar\/month/, ".a-dr[data-e]", (e) => { const n = e.querySelector("span"), x = n && D.blocks.find((q) => q.t === n.textContent); return x ? blk(x.id) : null; }],
    [/^(overview|review\/review)/, ".b-plan[data-b]", (e) => { const n = e.textContent, p = L.plan.find((x) => n.startsWith(x.t || x.n || x.title)); return p && p.c; }],
    [/^(overview|review\/review)/, ".b-eff[data-b]", (e) => { const p = e.querySelector("[data-p]"); return p && +p.dataset.p < 6 ? +p.dataset.p.split(",")[0] : null; }],
    [/^overview/, ".r2[data-t]", (e) => { const t = T.find((x) => e.textContent.includes(x.title)); return t && t.cat; }],
    [/^overview/, 'i > [data-g="vess"]', (e) => { const n = [0, 5, 7, 8, 10][[...e.parentElement.parentElement.children].indexOf(e.parentElement)]; return L.tree[n] && L.tree[n].c; }],
    [/^projects/, "[data-in]", (e) => L.tree[+e.dataset.in] && L.tree[+e.dataset.in].c],
    [/^projects/, "[data-g0]", (e) => L.goals[+e.dataset.g0] && L.goals[+e.dataset.g0].c],
    [/^review\/numbers\/plans/, ".r2[data-t]", (e) => { const t = T.find((x) => e.textContent.includes(x.title)); return t && t.cat; }],
    [/^(rings|review|settings|overview|calendar|projects)/, ".r2,.pt7,.tb,.lg>*,.k", (e) => { const m = e.querySelector(":scope > .cs > [data-p], :scope > * > .cs > [data-p]"); return m && +m.dataset.p < 6 ? +m.dataset.p : null; }],
  ];
  /* the first rule that knows an element decides */
  const put = (key, root) => {
    const seen = new Map();
    RULES.forEach(([re, q, f]) => re.test(key) && O.$$(q, root).forEach((e) => { if (seen.get(e) != null) return; let k = null; try { k = f(e); } catch { /* a row without a record has no category */ } seen.set(e, k >= 0 && k <= 5 ? k : null); }));
    const fresh = []; seen.forEach((k, e) => { if (k == null) e.dataset.k && e.removeAttribute("data-k"); else if (e.dataset.k !== String(k)) { e.dataset.k = k; fresh.push(e); } });
    /* a record has its colour from the start. Without this the browser fades it in each time a page draws its records again */
    fresh.forEach((e) => e.getAnimations().forEach((a) => a.transitionProperty && a.finish()));
  };
  /* the chart of a week names its colours */
  const legend = (key, root) => {
    if (key !== "review/numbers/week" || O.$(".lg9", root)) return;
    const p = O.$$("p", root).find((x) => /^Height is effective/.test(x.textContent)); if (!p) return;
    p.className = "lg9"; p.innerHTML = `<b>Height is effective time</b>${L.cats.map((c) => `<span data-k="${c.id}">${O.ic(c.ic)}${c.n}</span>`).join("")}`;
  };
  LOOK.tag = (root, V) => { const put9 = (k) => { put(k, root); legend(k, root); LOOK.tag2 && LOOK.tag2(k, root); }; put9(V.key); if (V.mo) return; V.mo = new MutationObserver(() => put9(V.r.key)); V.mo.observe(root, { childList: true, subtree: true }); V.S.off.push(() => V.mo.disconnect()); };
  /* One at a time: the category with the most time today is lit first, then whatever you point at */
  if (LOOK.rule === "one") {
    const by = L.sum(L.real, 860).by; LOOK.light(by.indexOf(Math.max(...by)));
    let id; const at = (e) => { const k = e.target.closest && e.target.closest("[data-k]"); clearTimeout(id); if (!k) return; const go = () => { if (LOOK.held) id = setTimeout(go, 60); else LOOK.light(+k.dataset.k); }; id = setTimeout(go, e.type === "focusin" ? 0 : 90); };
    addEventListener("pointerover", at); addEventListener("focusin", at);
  }
})();
