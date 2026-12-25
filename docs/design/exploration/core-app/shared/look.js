/* The accent systems. Loaded before the engine, because the grain reads its colours once.
   Every system answers the same five questions with colour:
   go = what to press, now = what happens now, at = where you are and what is chosen, bad = what needs you, ok = what is finished.
   key = the one place on every view to look at first. cats = the six life categories, only where the system colours data. */
(function () {
  const Q = new URLSearchParams(location.search), REF = window.REF || 1,
    pick = (k, n) => { const v = +Q.get(k); return v >= 1 && v <= n ? v : (window.PICK || {})[k] || REF; };
  const S = [
    { n: "One ember", why: "One warm colour, used strongly. It marks what happens now, the first place to look and the one button to press. Everything else stays cream.",
      go: "#ff8b52", now: "#ff7a3c", at: "#ff8b52", key: "#ff8b52", bad: "#ff5a4d", ok: "#ece6db", cream: "#ece6db", air: "255,140,82" },
    { n: "Ember and ice", why: "Two temperatures. Warm asks you to do something or runs now. Cold tells you where you are, what is chosen and what a number says.",
      go: "#ff8b52", now: "#ff7a3c", at: "#7cc4ff", key: "#7cc4ff", bad: "#ff6b81", ok: "#a7d8ff", cream: "#e8edf2", air: "124,196,255" },
    { n: "A colour for each meaning", why: "Four roles, the same on every page. Lime can be pressed, orange runs now, red needs you, mint is finished.",
      go: "#cdf25b", now: "#ffa14a", at: "#cdf25b", key: "#cdf25b", bad: "#ff5d6c", ok: "#63e0b4", cream: "#eef0e4", air: "205,242,91" },
    { n: "A colour for each area", why: "Six areas, six colours. The light of the room tells you where you are. What runs now is always white hot.",
      go: "#ffc169", now: "#fff6d8", at: "#ffc169", key: "#ffc169", bad: "#ff6b62", ok: "#9fe0b2", cream: "#f0ebe2", air: "255,193,105",
      areas: { today: "#ffc169", do: "#ff8f6b", plan: "#a99bff", know: "#5ed8cb", back: "#c3e468", system: "#9db8d6" } },
    { n: "Colour lives in the data", why: "The interface keeps to one quiet brass. The six categories of your life get a colour, and it means the same in every ring, bar and row.",
      go: "#e6bd74", now: "#ffd98e", at: "#e6bd74", key: "#e6bd74", bad: "#ff7466", ok: "#cfd6c4", cream: "#ece6db", air: "230,189,116",
      cats: ["#f4e25c", "#b79bff", "#ff9ab5", "#6fdca4", "#7fb4ff", "#ff8a5c"] },
  ];
  /* 6 to 10. Every area has a colour and so has every category. They can never be mistaken for each other: areas are pale and light, categories are deep and full,
     and the frame belongs to the area while the records belong to the category. rule says how much of the page a category may fill. Checked with scripts, see README */
  const AR = { today: "#ffc577", do: "#fea387", plan: "#b1b7fa", know: "#7de7db", back: "#c8e679", system: "#bccdde" }, CT = ["#9c8800", "#b467d1", "#f03a8a", "#13bd59", "#408eff", "#1db2bf"],
    two = { now: "#fff6d8", bad: "#ff5a5a", ok: "#ece6db", cream: "#ece6db", go: AR.today, at: AR.today, key: AR.today, air: "255,197,119", areas: AR, cats: CT };
  S.push(
    { ...two, rule: "frame", n: "Frame and content", why: "The area colours the frame: the bar, the tabs and the button. What lies inside the page is never in the area colour, there only categories have one." },
    { ...two, rule: "marks", n: "Small marks", why: "The area lights the room and the first place to look. A category is only an icon and a thin edge. All grain stays cream, so numbers and shapes stay calm." },
    { ...two, rule: "family", n: "Three families", why: "Six categories share three colours. Money and Logic are work, Health and Routine are the body and the home, Mental and Social are you and people. Within a pair one is light and one is deep, and the icon says which.",
      cats: ["#9cc6ff", "#c2478c", "#f7a3cd", "#1f9a58", "#83dba4", "#3f86ee"], areas: { today: "#f4e3c4", do: "#f4d3c6", plan: "#d9d5f2", know: "#cdeae6", back: "#e2ebc6", system: "#d5dfea" }, go: "#f4e3c4", at: "#f4e3c4", key: "#f4e3c4", air: "244,227,196" },
    { ...two, rule: "one", n: "One at a time", why: "Only one category has its colour, the others wait in grey. At first it is the one that got the most time today. Point at anything and everything of its category lights up, on the whole page." },
    { ...two, rule: "size", n: "The larger, the quieter", why: "Every category is always in colour, but strength follows size. Icons and edges are full, bars and rings are softened, large surfaces only carry a breath of it. A page never adds up to a rainbow." },
  );
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(","),
    A = S[pick("accent", 10) - 1], mixh = (a, b, p) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - p) + parseInt(b.slice(i, i + 2), 16) * p).toString(16).padStart(2, "0")).join("");
  const L = (window.LOOK = { all: S, accent: pick("accent", 10), motion: pick("motion", 10), rule: A.rule || "", focus: 5, a: A, cats: A.cats || null, now: A.now, nowRGB: rgb(A.now), rgb, tab: [] });
  /* ramps of ten steps: 0 light, 1 now, 2 dark ink, 3 accent, 4 to 9 categories, 10 finished, 11 needs you, 12 to 17 the full colour of a category, for thin edges */
  const ramp = (r, a, b) => [...Array(10)].map((_, i) => `rgba(${r},${(a + i * b).toFixed(3)})`),
    fill = () => {
      /* what the grain of a category looks like under each rule */
      const G = (c, i) => (!A.cats || A.rule === "marks" ? ramp("255,246,232", 0.04, 0.106) : A.rule === "one" && i !== L.focus ? ramp("214,208,198", 0.03, 0.062) : A.rule === "size" ? ramp(rgb(mixh(c, "#e4ddd0", 0.42)), 0.07, 0.092) : ramp(rgb(A.rule ? mixh(c, "#ffffff", 0.2) : c), 0.08, 0.102));
      const t = [ramp("255,246,232", 0.04, 0.106), ramp(rgb(A.now), 0.3, 0.078), ramp("27,26,24", 0.05, 0.068), ramp(rgb(L.at || A.at), 0.12, 0.098), ...(A.cats || Array(6).fill("#fff6e8")).map(G), ramp(rgb(A.ok), 0.08, 0.102), ramp(rgb(A.bad), 0.2, 0.088), ...(A.cats || Array(6).fill("#fff6e8")).map((c, i) => ramp(rgb(A.rule === "one" && i !== L.focus ? "#8f8a81" : mixh(c, "#ffffff", 0.2)), 0.1, 0.1))].flat();
      t.forEach((v, i) => (L.tab[i] = v));
    };
  const root = document.documentElement;
  /* the same names in CSS. An area may change them when you walk into it */
  L.room = (area) => {
    const c = A.areas && A.areas[area], g = c || A.go, at = c || A.at;
    L.at = at;
    fill();
    const v = { "--pp": A.cream, "--go": g, "--now": A.now, "--at": at, "--key": c || A.key, "--bad": A.bad, "--ok": A.ok, "--ar": rgb(at), "--gr": rgb(g), "--kr": rgb(c || A.key), "--nr": rgb(A.now), "--air": c ? rgb(c) : A.air };
    for (const k in v) root.style.setProperty(k, v[k]);
    paint();
  };
  /* --c0 to --c5 are marks: icons, edges, points. --s0 to --s5 are the same colours for larger surfaces */
  const paint = () => (A.cats || []).forEach((x, i) => { const off = A.rule === "one" && i !== L.focus; root.style.setProperty("--c" + i, off ? "#8f8a81" : x); root.style.setProperty("--s" + i, `rgba(${rgb(off ? "#8f8a81" : x)},${{ frame: 0.11, marks: 0, family: 0.12, one: off ? 0 : 0.17, size: 0.06 }[A.rule] ?? 0})`); });
  L.light = (k) => { if (A.rule !== "one" || k === L.focus || k == null) return; L.focus = k; paint(); fill(); };
  /* a category got another colour: marks and the thin edges in the grain follow at once */
  L.recolor = () => { paint(); fill(); };
  L.room();
  if (A.rule) root.dataset.rule = A.rule;
  root.dataset.accent = L.accent;
  root.dataset.motion = L.motion;
  /* the first place to look: grains inside it take the accent. The list lives in map.js */
  L.keys = "";
  L.tone = (e) => (L.keys && e.closest(L.keys) ? 3 : 0);

  /* the address of the open view, read by every script like a query. Values in the address bar of the page itself are the fallback */
  L.params = new URLSearchParams();
  window.RQ = () => { const get = (k) => (/^(tab|v)$/.test(k) ? L.params.get(k) : L.params.get(k) ?? Q.get(k)); return { get, has: (k) => get(k) != null, includes: (k) => L.params.has(k), toString: () => "?" + L.params }; };
})();
