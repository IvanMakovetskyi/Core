/* node shared/gallery.cjs  writes index.html from pages.cjs, refs.json and map.txt */
const fs = require("fs"), path = require("path"), D = path.join(__dirname, "..");
const PAGES = require("./pages.cjs"), REFS = JSON.parse(fs.readFileSync(path.join(__dirname, "refs.json"), "utf8"));
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const OLD = "../orbit-app-2/index.html";
/* where each group lives in the app. The 13 addresses stay as they are */
const HOME = { shell: "Around every page", overview: "/dashboard", quicknote: "/inbox", tasking: "/tasks", projects: "/projects", goals: "/projects", calendar: "/calendar", planning: "/calendar", activity: "/calendar", rings: "/reminders", routines: "/reminders", modes: "/settings", review: "/review", reviews: "/review", notes: "/knowledge", graph: "/graph", drawing: "/drawing", money: "/finance", agent: "/jarvis", settings: "/settings", moving: "/settings", telegram: "In Telegram", components: "Used on every page", states: "On every page" };
const MAP = []; let sec;
for (const l of fs.readFileSync(path.join(__dirname, "map.txt"), "utf8").split("\n")) { if (!l) continue; if (l[0] === "#") MAP.push((sec = { n: l.slice(2), l: [] })); else { const [a, u, , c] = l.split(" | "); sec.l.push([a, u.replace("?", ".html?"), c]); } }
const id = (u) => { const m = u.match(/^(\w+)\.html\?v=(\d)/); return REFS.find((r) => r.file === m[1] && r.v === +m[2]).id; };
const press = (c) => (c ? `, then press ${c.split(" > ").map((k) => ({ "[data-mic]": "Voice", "[data-xy]": "the two numbers", "[data-ki]": "the kind", "button[data-s]": "Stop", "[data-cn]": "Cancel" })[k] || k).join(", ")}` : "");
const card = (r) => `<article data-id="${esc(r.id + " " + r.name)}"><a href="${r.file}.html?v=${r.v}"><img src="thumbs/${r.file}-${r.v}.jpg" alt="${esc(r.id + ", " + r.name)}" width="1200" height="750" loading="lazy" /></a><div class="r"><div><h3><small>${r.id}</small>${esc(r.name)}</h3><p>${esc(r.why)}.</p>${r.tabs.length > 1 && r.file !== "shell" ? `<p class="tb">${r.tabs.map((t, i) => `<a href="${r.file}.html?v=${r.v}&amp;tab=${i + 1}">${esc(t)}</a>`).join("")}</p>` : ""}</div>${r.file === "components" ? "" : `<button aria-pressed="false" aria-label="Pick ${esc(r.id + " " + r.name)}">Pick</button>`}</div></article>`;
const css = fs.readFileSync(path.join(D, OLD), "utf8").match(/<style>([^]*?)<\/style>/)[1];
const js = fs.readFileSync(path.join(D, OLD), "utf8").match(/<script>([^]*?)<\/script>/)[1].replace("orbit-app-2-picks", "core-mvp-picks").replace('A = [...document.querySelectorAll("article")]', 'A = [...document.querySelectorAll("article")].filter((a) => a.querySelector("button"))');
const count = MAP.reduce((a, s) => a + s.l.length, 0);
fs.writeFileSync(path.join(D, "index.html"), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width" /><title>core, the whole MVP</title><link rel="icon" href="data:," />
<link rel="stylesheet" href="../../handoffs/fold/shared/base.css" />
<style>${css}
nav { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; } nav a { flex: none; } section { scroll-margin-top: 20px; }
.tb { display: flex; flex-wrap: wrap; margin: 6px 0 0 -8px; } .tb a { color: #aaa69e; text-decoration: none; padding: 9px 8px; border-radius: 8px; } .tb a:hover { color: #fff; background: #ffffff12; } section > p.ad { color: #918d86; }
.mp { display: grid; grid-template-columns: repeat(auto-fill, minmax(330px, 1fr)); gap: 38px 34px; margin-top: 26px; align-items: start; } .mp h3 { font-size: 20px; margin: 0 0 8px; } .mp a { display: grid; grid-template-columns: 1fr auto; gap: 14px; padding: 8px 10px; margin: 0 -10px; border-radius: 8px; color: #bab6ae; text-decoration: none; font-size: 16px; line-height: 1.35; } .mp a:hover { background: #ffffff10; color: #fff; } .mp i { font-style: normal; color: #918d86; }
@media (max-width: 700px) { h1 { font-size: 44px; } .r { flex-direction: column; } }
</style>
</head>
<body>
<header><h1>The whole MVP, page by page</h1><p>${PAGES.length - 1} parts, two references for each, and the shared components. The approved design stays the base. Nothing here is approved yet. Press a picture to open it, press Pick to choose, and <a href="#map">find any feature of the list</a> at the end.</p></header>
<nav>${PAGES.map((p) => `<a href="#${p.file}">${esc(p.name)}</a>`).join("")}<a href="#map">All features</a></nav>
<main>
${PAGES.map((p) => { const l = REFS.filter((r) => r.file === p.file); return `<section id="${p.file}"><h2>${esc(p.name)}</h2><p class="ad">${HOME[p.file]}</p><div class="g ${l.length === 1 ? "one" : ""}">${l.map(card).join("")}</div></section>`; }).join("\n")}
<section id="map"><h2>Where each feature is</h2><p class="ad">${count} lines, in the order of your list. Each opens the place that shows it.</p><div class="mp">${MAP.map((s) => `<div><h3>${esc(s.n)}</h3>${s.l.map(([a, u, c]) => `<a href="${esc(u)}"><span>${esc(a + press(c))}</span><i>${id(u)}</i></a>`).join("")}</div>`).join("")}</div></section>
</main>
<footer role="status"><span></span><button class="cp">Copy my picks</button><button class="no">Clear</button></footer>
<script>${js}</script>
</body>
</html>
`);
console.log(REFS.length, "references,", MAP.length, "sections,", count, "features");
