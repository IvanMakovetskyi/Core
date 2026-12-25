/* Everything is registered: put the frame up, then the first view. */
(function () {
  const { $ } = O, E = X.E, { LOOKS, i } = { LOOKS: window.LOOKNAMES, i: REF };
  APP.now0 = APP.find(location.hash.replace(/^#/, "").split("?")[0] || "overview");
  APP.boot(); APP.host.classList.add("i9");
  APP.motion = window.MOTION[LOOK.motion - 1]; APP.motion.boot && APP.motion.boot(APP.host);
  APP.island(); APP.show();
  addEventListener("hashchange", () => (APP.now0 = APP.now.r));
  /* the strip below is for looking at the five references, not part of the design */
  const Q = new URLSearchParams(location.search), sel = (k, l, v) => `<label>${k} <select data-k="${k.toLowerCase()}">${l.map((n, j) => `<option value="${j + 1}" ${j + 1 === v ? "selected" : ""}>${j + 1} ${n}</option>`).join("")}</select></label>`;
  const s = E("div", "rv3", document.body, `<a href="index.html" data-out>All references</a>${LOOKS.map((l, j) => [l, j]).filter(([, j]) => (i > 10 ? j > 9 : i > 5 ? j > 4 && j < 10 : j < 5)).map(([l, j]) => `<a href="${l.file}${location.hash}" data-out data-r="R${j + 1}" ${j + 1 === i ? 'aria-current="page"' : ""}>R${j + 1} ${l.name}</a>`).join("")}<span></span>${sel("Motion", window.MOTION.map((m) => `${m.n}, ${m.lib}`), LOOK.motion)}${sel("Accent", LOOK.all.map((a) => a.n), LOOK.accent)}`);
  s.onclick = (e) => { const a = e.target.closest("a[data-out]"); if (a && a.getAttribute("href") !== "index.html") a.href = a.getAttribute("href").replace(/#.*/, "") + location.hash; };
  s.onchange = (e) => { const q = new URLSearchParams(location.search); q.set(e.target.dataset.k, e.target.value); location.search = q; };
  if (Q.has("bare")) document.body.classList.add("bare");
  const o = Q.get("open"); o && setTimeout(() => APP.openIsland(o), 300);
})();
