/* Builds the parts of this round that are derived: the engine copy, the extra icons and one HTML shell per page.
   Run from anywhere: node docs/design/exploration/core-mvp/shared/make.cjs
   The approved handoff is only read. */
const fs = require("fs"), path = require("path"), here = path.join(__dirname, ".."), H = path.join(here, "../../handoffs/app/reference/shared");
const swap = (s, a, b, all) => { if (!s.includes(a)) throw Error("Not found in the handoff: " + a.slice(0, 60)); return all ? s.split(a).join(b) : s.replace(a, () => b); };
/* the approved engine, with its shapes and texts open for additions */
let app = fs.readFileSync(path.join(H, "app.js"), "utf8");
app = swap(app, "const shape = {", "const shape = (P.shape = {");
app = swap(app, "      o.b = l.b;\n    },\n  };\n  /* links:", "      o.b = l.b;\n    },\n  });\n  /* links:");
app = swap(app, "P.set = (file, [it]) => {", "P.open = (file, it) => {");
app = swap(app, "sc && sc !== root ? sc", "sc && root.contains(sc) && sc !== root ? sc");
fs.writeFileSync(path.join(here, "shared/app.js"), "/* Derived from handoffs/app/reference/shared/app.js by make.cjs. Do not edit. */\n" + app);
let st = fs.readFileSync(path.join(H, "states.js"), "utf8");
st = swap(st, "const EMPTY = {", "const EMPTY = (P.EMPTY = {");
st = swap(st, "  };\n  /* page: [waiting for", "  });\n  /* page: [waiting for");
st = swap(st, "if (!kind) return;", "if (!kind || !host) return;");
fs.writeFileSync(path.join(here, "shared/states.js"), "/* Derived from handoffs/app/reference/shared/states.js by make.cjs. Do not edit. */\n" + st);
/* Lucide icons that the approved set does not have yet */
const WANT = { brain: "brain", heart: "heart-pulse", people: "users", coins: "coins", loop: "refresh-cw", logic: "binary", bed: "bed", plane: "plane", tree: "folder-tree", battery: "battery-low", walk: "footprints", layers: "layers", merge: "merge", scissors: "scissors", wand: "wand-sparkles", stamp: "stamp", pin: "pin", skip: "skip-forward", ban: "ban", server: "server", db: "database", door: "door-open", inboxin: "inbox", cal: "calendar-check", dots: "grip-vertical", chev: "chevron-right", stop: "square", trophy: "flag-triangle-right", gauge: "gauge", clipb: "clipboard-list", restore: "archive-restore", bookopen: "book-open", video: "video", swap: "arrow-left-right", num: "hash", bolt: "zap", sunrise: "sunrise", sunset: "sunset", offline: "wifi-off", key: "key-round", up3: "upload", scale: "scale", quote: "quote", tel: "smartphone", hour: "hourglass" };
const L = path.join(here, "../../../../node_modules/lucide-react/dist/esm/icons"), out = {};
for (const [k, n] of Object.entries(WANT)) {
  const f = [".mjs", ".js"].map((e) => path.join(L, n + e)).find(fs.existsSync); if (!f) throw Error("No icon " + n);
  let src = fs.readFileSync(f, "utf8");
  const to = src.match(/from '\.\/(.+?)'/); if (!/__iconData = \{/.test(src) && to) src = fs.readFileSync(path.join(L, to[1]), "utf8");
  const m = src.match(/const __iconData = (\{[\s\S]*?\n\});/); if (!m) throw Error("Icon format " + n);
  out[k] = Function("return " + m[1])().node.map(([t, a]) => `<${t} ${Object.entries(a).filter(([q]) => q !== "key").map(([q, v]) => `${q}="${v}"`).join(" ")}/>`).join("");
}
fs.writeFileSync(path.join(here, "shared/icons.js"), "/* Lucide icons (ISC), extracted from the installed lucide-react package by make.cjs. */\nObject.assign(window.ICONS, " + JSON.stringify(out, null, 1) + ");\n");
/* one shell per page. base: which approved page scripts it builds on */
const PAGES = require("./pages.cjs"), A = "../../handoffs/app/reference/", F = "../../handoffs/fold/shared/", C = "../../handoffs/components/";
const s = (l) => l.map((x) => `<script src="${x}"></script>`).join(""), css = (l) => l.map((x) => `<link rel="stylesheet" href="${x}" />`).join("");
const sets = ["buttons", "switches", "keys", "widgets", "diagrams", "ring", "column", "tasks", "editor", "capture", "bar", "notices", "parts"].map((x) => C + "sets/" + x + ".js");
const money = fs.readFileSync(path.join(H, "../overview.html"), "utf8").match(/<script>\/\* the home page[\s\S]*?<\/script>/)[0];
for (const p of PAGES) {
  const ov = p.base === "overview";
  fs.writeFileSync(path.join(here, p.file + ".html"), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width" /><title>core</title><link rel="icon" href="../../handoffs/app/logo/core-icon.svg" />
${css([F + "base.css", F + "kit.css", F + "ux.css", C + "shared/sheet.css", A + "shared/app.css", A + "shared/kit2.css", "shared/mvp.css"])}
</head>
<body>
${s([F + "icons.js", A + "shared/icons.js", "shared/icons.js", F + "orbit.js", A + "shared/data.js"])}${ov ? "\n" + money : ""}
${s([F + "kit.js", F + "ux.js", C + "shared/sheet.js", A + "shared/smooth.js"])}${ov ? '<script>{ const t = X.text; X.text = (s, ...a) => t(OVT[s] || s, ...a); }</script>' : ""}${s([C + "shared/grains.js"])}
<script>X.set = (o, l) => (X.old = l);</script>${s([C + "shared/grain-shapes.js", A + "shared/ids.js", "shared/app.js", ...sets])}
${s([A + "shared/kit2.js", "shared/states.js", "shared/life.js", "shared/kit3.js", "shared/open.js"])}
${s([...(p.base && !ov ? [A + "views/" + p.base + ".js"] : []), ...(p.base ? [A + "pages/" + p.base + ".js"] : []), "sets/" + p.file + ".js"])}
</body>
</html>
`);
}
console.log(PAGES.length + " pages, " + Object.keys(out).length + " icons");
