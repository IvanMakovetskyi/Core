/* Opens one of the two references of a page. ?v=1 or 2, ?tab=, ?still, ?state=, ?bare hides the strip below. */
(function () {
  const { $, $$, clamp, ic } = O,
    E = X.E,
    Q = new URLSearchParams(location.search);
  let base = null;
  /* the approved page scripts call this. They are remembered, not opened */
  P.set = (_, [it]) => (base = it);
  const tabs0 = P.tabs;
  P.refs = ({ file, code, home, name }, list) => {
    const v = clamp((+Q.get("v") || 1) - 1, 0, list.length - 1),
      it = list[v],
      id = code + (v + 8),
      own = it.tabs || [];
    own.forEach((t) => {
      if (t.empty) (P.EMPTY[home || file] ||= {})[t.n] = t.empty;
      else (P.EMPTY[home || file] ||= {})[t.n] ||= ["rows", "Nothing here yet", "It fills itself as you use core.", "Go to the day", "arrow"];
    });
    /* keep: names of approved tabs shown first, all of them, or none. far: approved tabs that live in the handoff file */
    P.tabs = (pg, bar, T, o = {}) => {
      const k = it.keep === true ? T : (it.keep || []).map((n) => T.find((t) => t.n === n)).filter(Boolean),
        far = (it.far || []).map(([n, url]) => ({ n, run: () => void (location.href = `../../handoffs/app/reference/${url}${O.reduced ? (url.includes("?") ? "&still" : "?still") : ""}`) })),
        all = it.first ? [...own, ...k, ...far] : [...k, ...far, ...own];
      return tabs0(pg, bar, all, { ...o, start: o.start ?? (it.first ? 0 : k.length + far.length) });
    };
    const run = (pg, bar) => {
      if (it.keep) base.run(pg, bar);
      else if (own.length) P.tabs(pg, bar, []);
      it.run && it.run(pg, bar);
    };
    P.ref = { id, v, name: it.name, code };
    P.open(home || file, { mid: it.mid, css: (it.keep ? base.css || "" : "") + (it.css || ""), html: it.keep ? base.html || "" : it.html || "", run });
    document.title = `${id} ${it.name}, ${name}`;
    const qs = (n) => `?v=${n}${Q.has("still") ? "&still" : ""}`;
    $$(".bar nav a").forEach((a) => (a.href = a.getAttribute("href").replace(/\?.*/, "") + qs(v + 1)));
    E("div", "rv3", document.body, `<a href="index.html#${file}">All pages</a>${list.map((t, i) => `<a href="${qs(i + 1)}" ${i === v ? 'aria-current="page"' : ""}>${code}${i + 8} ${t.name}</a>`).join("")}<span>${it.tip || it.why}</span>`);
    if (Q.has("bare")) document.body.classList.add("bare");
    /* parts that only name something: say what it is, so no press is without an answer */
    const SAY = { activity: "button[data-b]", overview: "button[data-b]", components: "[data-cr],[aria-label=More]", goals: ".r2:not([data-id])" }[file];
    SAY && $(".pg").addEventListener("click", (e) => {
      const x = e.target.closest(SAY);
      if (!x || x.onclick || x.closest(".k")) return;
      if (x.getAttribute("aria-label") === "More") return P.menu(x, [["Copy", "copy"], ["Archive", "archive"], ["Delete", "trash"]], (_, t) => O.toast(t));
      const n = x.getAttribute("aria-label") || x.querySelector("span")?.firstChild?.textContent || x.textContent;
      O.toast(x.dataset.b != null ? n : `${n} opens in its page`);
    });
    addEventListener("keydown", (e) => {
      if (/INPUT|TEXTAREA/.test(e.target.tagName)) return;
      if (e.key === "[" || e.key === "]") location.search = qs(((v + 1) % list.length) + 1);
    });
  };
})();
