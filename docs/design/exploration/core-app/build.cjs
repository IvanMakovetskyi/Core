/* Puts the approved scripts into two files with the few changes one connected app needs, and writes the five pages.
   Reads ../../handoffs and ../core-mvp, writes only here. Run: node build.cjs */
const fs = require("fs"), path = require("path"), H = path.join(__dirname, "../../handoffs"), M = path.join(__dirname, "../core-mvp");
const rd = (f) => fs.readFileSync(f, "utf8"), h = (f) => rd(path.join(H, f)), m = (f) => rd(path.join(M, f));
const must = (s, a, b, all) => { const hit = typeof a === "string" ? s.includes(a) : a.test(s); if (!hit) throw Error("Not found: " + String(a).slice(0, 90)); return all ? s.split(a).join(b) : s.replace(a, typeof b === "string" ? () => b : b); };
/* colour and address are the same change everywhere */
const common = (s) => s.replace(/"#ff7a3c"/gi, "LOOK.now").replace(/#ff7a3c/gi, "var(--now)").replace(/rgba\(255, ?122, ?60, ?/g, "rgba(${LOOK.nowRGB},").replace(/(?<!["\w])#ece6db(?![0-9a-f"])/gi, "var(--pp)")
  .replace(/new URLSearchParams\(location\.search\)/g, "RQ()").replace(/location\.search\.includes\(/g, "RQ().includes(").replace(/test\(location\.search\)/g, "test(String(RQ()))").replace(/location\.(href|search) = /g, "P.$1 = ");
const sep = (n) => `\n/* ===== ${n} ===== */\n`;

/* ---------- engine ---------- */
const A = "app/reference/shared/", C = "components/";
let sheet = h(C + "shared/sheet.js");
sheet = must(must(sheet, "if (location.hash) $(location.hash)?.scrollIntoView();", ""), "O.loop((t, dt) => jobs.forEach((j) => j.on && j.fn(t, dt)));", "LOOK.jobs = jobs;\n  O.loop((t, dt) => LOOK.tick(jobs, io, t, dt));");
sheet = must(sheet, "S = O.fit(c),", "S = O.fit(c, 2, LOOK.mounting && !O.reduced),");
let grains = h(C + "shared/grains.js");
grains = must(grains, /const TAB = [\s\S]*?\n  \);/, "const TAB = LOOK.tab;");
grains = must(grains, "te[i] = g[3] ? 1 : 0;", "te[i] = +g[3] || 0;");
grains = must(grains, "(o.e ? 10 : z.dark ? 20 : 0)", "10 * (o.e ? +o.e : z.dark ? 2 : 0)");
grains = must(grains, "hd = new Int32Array(30)", "hd = new Int32Array(LOOK.tab.length)");
grains = must(grains, "const f = O.reduced ? 1 :", "const f = O.reduced || LOOK.snapping || z.flat ? 1 :");
grains = must(grains, "(O.reduced ? 1 : Math.min(1, dt * 9))", "(O.reduced || LOOK.snapping || z.flat ? 1 : Math.min(1, dt * 9))");
grains = must(grains, "for (let c = 0; c < 30; c++)", "for (let c = 0; c < TAB.length; c++)");
let orbit = must(h("fold/shared/orbit.js"), "new ResizeObserver(r).observe(c); r(); return s;", "c.fit9 = r; new ResizeObserver(r).observe(c); late || r(); return s;");
/* a canvas keeps its picture when its size did not change, and canvases of a view that is being built are measured together, see LOOK.snap */
orbit = must(must(orbit, "fit(c, cap = 2) {", "fit(c, cap = 2, late = 0) {"), "const r = () => { s.d = Math.min(cap, devicePixelRatio || 1);", "const r = () => { const w1 = c.clientWidth, h1 = c.clientHeight, d1 = Math.min(cap, devicePixelRatio || 1); if (w1 && w1 === s.w && h1 === s.h && d1 === s.d) return; s.d = d1;");
let kit = must(h("fold/shared/kit.js"), "const R = (i, k) => jitter(i * 0.731, k * 13.7 + 1.3);", "const R = LOOK.memo((i, k) => jitter(i * 0.731, k * 13.7 + 1.3));");
let app = m("shared/app.js");
/* grain lies on its record while a list is scrolled. It used to fly after it for almost a second */
app = must(app, "if (f++ % 5 === 0 || O.reduced) scan();", "let at = 0; if (LOOK.motion > 5) for (const e of SC) at += e.scrollTop + e.scrollLeft;\n        z.flat = at !== was ? 1 : 0; was = at;\n        if (z.flat || f++ % 5 === 0 || O.reduced || LOOK.snapping) scan();");
app = must(app, "sig = \"\",\n      f = 0;\n    const scan = () => {", "sig = \"\",\n      f = 0, was = 0, SC = [];\n    const scan = () => {\n      SC = $$(\".a-sc\", root);");
app = must(app, 'e: "e" in d,', 'e: +d.e || ("e" in d ? 1 : LOOK.tone(e)),');
app = must(app, "o.e = l.e ? 1 : 0;", "o.e = l.e || 0;");
app = must(app, '${e ? "data-e" : ""}', '${e ? `data-e="${+e}"` : ""}');
/* the grain under the chosen tab is there when the page lands */
app = must(app, "Z.g(el, 520, () => [0, 0, 0], {\n      k: 9,", "Z.g(el, 520, () => [0, 0, 0], {\n      k: LOOK.motion > 5 ? 26 : 9,");
app = must(app, "o.b = 0.95 - R(i, 2) * 0.5;\n      },\n    });\n    return X.sw(", "o.b = 0.95 - R(i, 2) * 0.5;\n        o.e = 3;\n      },\n    });\n    return X.sw(");
app = must(app, "if (l.e && k === l.v) o.e = 1;", "if (l.e && k === l.v) o.e = l.e;");
app = must(app, "        m.remove();\n        P.shut = null;", "        P.out(m, 'menu');\n        P.shut = null;");
app = must(app, "          gh.remove();\n", "          P.land(gh, c);\n");
app = must(app, /background:#ece6db;box-shadow:0 5px 10px #000a/, "background:var(--pp);box-shadow:0 5px 10px #000a");
app = must(app, "q.b = 0.95 - R(i, 2) * 0.6;", "q.b = 0.95 - R(i, 2) * 0.6;\n        q.e = 3;");
app = must(app, "q.b = o ? 0.75 : 0.18;", "q.b = o ? 0.75 : 0.18;\n          q.e = o ? 3 : 0;");
let kit2 = h(A + "kit2.js");
kit2 = must(kit2, 's.classList.add("of");\n      setTimeout(() => s.remove(), now || O.reduced ? 0 : 260);', 'P.out(s, "sheet", now);');
let states = m("shared/states.js");
states = must(states, 'q.delete("state");\n        location.search = q;', "P.unstate(host);");
let kit3 = m("shared/kit3.js");
kit3 = must(kit3, "const tex = (k, o, x0, y0, u, i) => {", "const tex = (k, o, x0, y0, u, i) => {\n    if (LOOK.cats && k < 6 && o.e !== undefined && !o.e) o.e = 4 + k;");
kit3 = must(kit3, "let d = mix(r0, r1, ed ? 1 : b) * r, n = an;", "let d = mix(r0, r1, ed ? 1 : b) * r, n = an;\n      if (LOOK.cats && k < 6 && !l.e) o.e = (ed && LOOK.rule ? 12 : 4) + k;");
kit3 = must(kit3, "if (top) { o.y = y1 - h + 0.8;", "if (LOOK.cats && k < 6 && !l.e) o.e = (top && LOOK.rule ? 12 : 4) + k;\n      if (top) { o.y = y1 - h + 0.8;");
kit3 = must(kit3, "P.unpop = null; m.remove();", 'P.unpop = null; P.out(m, "pop");');
kit3 = must(kit3, "const shut = () => { o.remove();", 'const shut = () => { P.out(o, "dialog");');
kit3 = must(kit3, "o.b = k / n < l.v ? 0.95 : 0.3; o.e = 0;", "o.b = k / n < l.v ? 0.95 : 0.3; o.e = k / n < l.v ? 3 : 0;");
/* a page that is being scaled reports scaled sizes; the grain needs its own */
app = must(app, "const q = root.getBoundingClientRect();\n      L = $$", "const q0 = root.getBoundingClientRect(), z0 = q0.width / (root.offsetWidth || 1) || 1, un = (r) => ({ left: r.left / z0, top: r.top / z0, right: r.right / z0, bottom: r.bottom / z0, width: r.width / z0, height: r.height / z0 }), q = un(q0);\n      L = $$");
app = must(app, "const r = e.getBoundingClientRect(),\n            d = e.dataset,", "const r = un(e.getBoundingClientRect()),\n            d = e.dataset,");
app = must(app, "sc !== root ? sc.getBoundingClientRect() : q;", "sc !== root ? un(sc.getBoundingClientRect()) : q;");
app = must(app, "const p = a.getBoundingClientRect(),\n            r = b.getBoundingClientRect(),\n            x0 = vert", "const p = un(a.getBoundingClientRect()),\n            r = un(b.getBoundingClientRect()),\n            x0 = vert");
app = must(app, "p: d.p ? d.p.split", "el: e,\n            p: d.p ? d.p.split");
app = must(app, "o.b = l.v ? 1 : 0;\n    },\n    link:", "o.b = l.v ? 1 : 0;\n      o.e = l.v ? 10 : 0;\n    },\n    link:");
kit3 = must(kit3, 'class="cs" style="${st}">${g("tex"', 'class="cs" style="--cc:var(--c${k});${st}">${g("tex"');
const money = m("overview.html").match(/<script>(\/\* the home page[\s\S]*?)<\/script>/)[1];
const E = [["fold icons", h("fold/shared/icons.js")], ["app icons", h(A + "icons.js")], ["mvp icons", m("shared/icons.js")], ["orbit", orbit], ["data", h(A + "data.js")], ["money", money], ["kit", kit], ["ux", h("fold/shared/ux.js")], ["sheet", sheet], ["smooth", h(A + "smooth.js")], ["texts", "{ const t = X.text; X.text = (s, ...a) => t(OVT[s] || s, ...a); }"], ["grains", grains], ["old", "X.set = (o, l) => (X.old = l);"], ["shapes", h(C + "shared/grain-shapes.js")], ["ids", h(A + "ids.js")], ["app", app],
  ...["buttons", "switches", "keys", "widgets", "diagrams", "ring", "column", "tasks", "editor", "capture", "bar", "notices", "parts"].map((f) => [f, h(C + `sets/${f}.js`)]), ["kit2", kit2], ["states", states], ["life", m("shared/life.js")], ["kit3", kit3]];
fs.writeFileSync(path.join(__dirname, "derived/engine.js"), "/* Made by build.cjs from the approved handoff. Do not edit. */\n" + E.map(([n, s]) => sep(n) + common(s)).join("\n;"));

/* ---------- approved pages ---------- */
/* one set of records: the picked pages use the same captures and blocks as the approved ones */
const one = (f, s) => (f === "quicknote" && s.includes("const all = [...S, ...OLD, ...ARC];") ? must(s, "const all = [...S, ...OLD, ...ARC];", "const all = (D.box = [...S, ...OLD, ...ARC]);") : f === "calendar" && s.includes("P.cal = {") ? must(s, "P.cal = {", "D.blocks = SH;\n  P.cal = {") : f === "rings" && s.includes("const PER = (r) => (/day$/") ? must(s, "const PER = (r) => (/day$/", "const PER = (r) => (r.list && /(\\d+) minutes/.test(r.list.rep) ? +r.list.rep.match(/(\\d+) minutes/)[1] : /day$/") : s);
/* the calendar drew itself a second time 620 ms after it was opened, for the widening of a day. Now only when another day was opened */
const calm = (s) => (s.includes("setTimeout(T.draw, 620);") ? must(must(s, "o = clamp(d, 0, 6);\n          $$(\".dy2\"", "const o9 = o;\n          o = clamp(d, 0, 6);\n          $$(\".dy2\""), "setTimeout(T.draw, 620);", "o !== o9 && setTimeout(T.draw, 620);") : s);
const PG = ["tasking", "quicknote", "rings", "calendar", "projects", "drawing", "agent", "money", "review", "graph"];
fs.writeFileSync(path.join(__dirname, "derived/pages.js"), "/* Made by build.cjs from the approved pages. Do not edit. */\n" + PG.map((f) => ["views", "pages"].map((d) => sep(`${d}/${f}`) + common(calm(one(f, h(`app/reference/${d}/${f}.js`))))).join("\n;")).join("\n;"));

/* ---------- five pages ---------- */
const { LOOKS } = require("./shared/looks.cjs");
const css = ["fold/shared/base.css", "fold/shared/kit.css", "fold/shared/ux.css", "components/shared/sheet.css", A + "app.css", A + "kit2.css"].map((f) => `<link rel="stylesheet" href="../../handoffs/${f}" />`).join("") + `<link rel="stylesheet" href="../core-mvp/shared/mvp.css" /><link rel="stylesheet" href="shared/app.css" /><link rel="stylesheet" href="shared/cats.css" /><link rel="stylesheet" href="shared/hues.css" />`;
const js = (f) => `<script src="${f}"></script>`;
const sets = ["overview", "quicknote", "tasking", "rings", "routines", "calendar", "planning", "projects", "goals", "notes", "graph", "agent", "money", "review", "reviews", "settings", "modes", "moving", "telegram"];
LOOKS.forEach((l, i) => fs.writeFileSync(path.join(__dirname, l.file), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width" /><title>core, ${l.name}</title><link rel="icon" href="../../handoffs/app/logo/core-icon.svg" />
${css}
</head>
<body>
<script>window.REF = ${i + 1};${l.pick ? ` window.PICK = { motion: ${l.pick[0]}, accent: ${l.pick[1]} };` : ""} window.LOOKNAMES = ${JSON.stringify(LOOKS.map(({ file, name }) => ({ file, name })))};</script>
${js("shared/look.js")}${js("shared/pace.js")}${js("derived/engine.js")}${js("shared/router.js")}${js("shared/slosh.js")}
${js("derived/pages.js")}
${sets.map((s) => js(`sets/${s}.js`)).join("")}
${["gsap.min", "Flip.min", "CustomEase.min", "motion", "anime", "react-spring", "tween"].map((v) => js(`vendor/${v}.js`)).join("")}
${["base", "plates", "rail", "wave", "weight", "dust", "slabs"].map((v) => js(`motion/${v}.js`)).join("")}
${js("shared/map.js")}${js("shared/keys.js")}${js("shared/cats.js")}${l.pick ? js("shared/hues.js") : ""}${js("sets/shell.js")}${js("shared/start.js")}
</body>
</html>
`));
console.log("engine, pages and", LOOKS.length, "references written");
