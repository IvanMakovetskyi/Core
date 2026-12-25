/* Every component the MVP list asks for that the approved set did not have. Live, with the same code the pages use. */
(function () {
  const { ic, $, $$, dur } = O,
    { c, g } = P,
    C = C3,
    box = (id, n, h = "", st = "") => `<section class="a-sl pd fl g14" style="${st}"><header class="rw sb"><h2 class="t2">${n}</h2><span class="sm">${id}</span></header>${h}</section>`,
    cols = (t) => `.w{position:absolute;inset:0 24px 0;overflow:auto;padding-bottom:26px;scrollbar-width:thin;scrollbar-color:#4a4a4e #0000} .w>div{display:grid;grid-template-columns:${t};gap:12px;align-items:start}`;
  const pick = {
    n: "Choose",
    css: cols("repeat(3,minmax(0,1fr))"),
    html: `<div class="w a-sc"><div>${box("CC-03", "Date", '<div class="d1"></div>')}${box("CC-03", "Span of days", '<div class="d2"></div>')}${box("CC-06", "Repeats", '<div class="rc"></div>')}${box("CC-04", "Time", '<div class="tm"></div>')}${box("CC-05", "Length", '<div class="du"></div>')}${box("CC-05", "From and until", '<div class="r2x"></div><p class="a-m r2t"></p>')}${box("CC-07", "Category", '<div class="ca"></div>')}${box("CC-08", "Link to something", '<div class="li"></div>')}<div class="fl g8" style="gap:12px">${box("CC-16", "One of a few", `<div class="sg"></div><div class="nm rw g14 wr"></div>`)}${box("CC-18", "Several of many", '<div class="ms"></div>')}</div></div></div>`,
    run(b) {
      C.date($(".d1", b), { v: 2 }); C.date($(".d2", b), { v: [2, 6], range: 1 }); C.rec($(".rc", b), { v: { days: [1, 3], skip: [2] } }); C.time($(".tm", b), { busy: L.plan }); C.dur($(".du", b));
      const sp = [540, 720], t = $(".r2t", b), say = (v) => (t.textContent = `${C.hm(v[0])} to ${C.hm(v[1])}, ${dur(v[1] - v[0])}`); C.ruler($(".r2x", b), { v: sp, two: 1, step: 15, on: say }); say(sp);
      C.cats($(".ca", b), { v: 5, sub: "core" }); C.link($(".li", b), { v: ["Ship core v2", "Grain and light"] });
      let k = 1; const sg = () => { $(".sg", b).innerHTML = C.seg(["Planned", "Real", "Both"], k); $$("[data-sg]", b).forEach((x) => (x.onclick = () => { k = +x.dataset.sg; sg(); $(`[data-sg="${k}"]`, b).focus(); })); }; sg();
      $(".nm", b).innerHTML = C.num("Important", 80, "of 100") + C.num("Urgent", 62, "of 100"); C.nums(b, () => {});
      const S = new Set(["Tasks", "Events"]), dr = () => { $(".ms", b).innerHTML = `<div class="fl">${["Tasks", "Events", "Deadlines", "Reminders", "Routines"].map((n) => `<button class="r2" role="checkbox" aria-checked="${S.has(n)}" data-n="${n}" style="min-height:44px"><i class="ck">${ic("check")}</i><span>${n}</span><em></em></button>`).join("")}</div>`; $$(":not(i)[data-n]", b).forEach((x) => { if (x.closest(".ms")) x.onclick = () => { const n = x.dataset.n; S.has(n) ? S.delete(n) : S.add(n); dr(); $(`.ms [data-n="${n}"]`, b).focus(); }; }); }; dr();
      P.live(b, 9000, { part: 0 });
    },
  };
  const work = {
    n: "Work with many",
    css: cols("repeat(2,minmax(0,1fr))"),
    html: `<div class="w a-sc"><div>${box("CC-11", "Filter", '<div class="fi"></div>', "grid-column:1/-1")}${box("CC-12", "Choose many", '<p class="a-m" style="margin-top:-8px">Press a mark, hold Shift for a span, Ctrl A for all, X on the keyboard.</p><div class="mn"></div>')}<div class="fl" style="gap:12px">${box("CC-09", "Tags", '<div class="tg"></div>')}${box("CC-13", "Where you are", C.crumbs(["Projects", "core", "Calendar", "Heat view"]))}${box("CC-15", "Steps", '<div class="st"></div>')}</div>${box("CC-10", "Files", '<div class="fs"></div>')}${box("CC-14", "What changed", '<div class="hi3"></div>')}</div></div>`,
    run(b) {
      C.filter($(".fi", b)); C.tags($(".tg", b)); C.files($(".fs", b));
      const T = D.tasks.slice(0, 6); $(".mn", b).innerHTML = T.map((t) => `<div class="r2" tabindex="0" role="checkbox" aria-checked="false" data-id="${t.id}"><i class="ck">${ic("check")}</i><span>${t.title}<small>${t.project}</small></span><em>${dur(t.len)}</em></div>`).join("");
      C.many($(".mn", b), ".r2", [["Move", "arrow", (l, at) => P.menu(at, D.cols.map((x) => [x]), (_, x) => P.undo(`${l.length} moved to ${x}`, () => {}))], ["Archive", "archive", (l, _, x) => { x(); P.undo(`${l.length} archived`, () => {}); }], ["Delete", "trash", (l, _, x) => { x(); P.undo(`${l.length} deleted`, () => {}); }]]).set([T[1].id, T[3].id]);
      const s = (k) => C.steps($(".st", b), ["Look", "Choose", "Check"], k, s); s(1);
      const h = [["14:02", "When", "Wed", "Tue"], ["Yesterday", "Length", "1h", "1h 30m"], ["19 Dec", "Moved from Backlog", null], ["18 Dec", "Made from a Telegram message", null]]; $(".hi3", b).innerHTML = C.hist(h); C.backs(b, h);
      P.live(b, 5200, { part: 0 });
    },
  };
  const show = {
    n: "Show",
    css: cols("repeat(3,minmax(0,1fr))") + " .ch{height:210px}",
    html: () => { const s = L.week, d = L.weeks.map((w) => L.add(w)); return `<div class="w a-sc"><div>
      ${box("CC-20", "Number with its reason", `<div class="rw sb t">${C.stat("Effective, last week", C.pc(s.pct), `Before ${C.pc(L.before.pct)}`, "big")}${c("How", "info", "data-how")}</div>`)}
      ${box("CC-21", "Line", `<div class="ch l1">${g("path", 1, { n: 4, b: 0.7, p: d.map((x) => (x.pct - 0.4) * 5).join(","), st: "position:absolute;inset:40px 0 30px" })}${C.axis(["8", "7", "6", "5", "4", "3", "2", "1"].map((x) => x + "w"))}</div>`)}
      ${box("CC-22", "Bars", `<div class="ch l2">${g("bars", -1, { n: 4, b: 0.75, p: L.last.map((x) => x.E / 700).join(","), st: "position:absolute;inset:40px 0 30px" })}${C.axis(D.days)}</div>`)}
      ${box("CC-23", "Bars with parts", `<div class="ch l3"><div style="position:absolute;inset:40px 0 30px;display:grid;grid-template-columns:repeat(7,1fr);gap:14px">${L.last.map((x) => g("stack", x.E / 640, { n: 1.2, b: 0.7, p: x.by.join(","), st: "height:100%" })).join("")}</div>${C.axis(D.days)}</div>`)}
      ${box("CC-24", "Ring of parts", `<div class="rel" style="height:210px">${C.donut(L.cats.map((k) => [k.n, s.by[k.id], k.id]), { r0: 0.62, n: 8 })}<div style="position:absolute;inset:0;display:grid;place-content:center;text-align:center"><b class="md">${C.h(s.E)}</b><span class="sm">effective</span></div></div>`)}
      ${box("CC-25", "Balance", `<div class="rel" style="height:210px">${g("radar", 1, { n: 5, b: 0.9, p: L.cats.map((k) => (0.25 + (s.by[k.id] / Math.max(...s.by)) * 0.75).toFixed(2)).join(","), st: "position:absolute;inset:26px 0" })}${L.cats.map((k, i) => `<span class="sm" style="position:absolute;left:${50 + Math.cos((i / 6) * 6.283 - 1.571) * 40}%;top:${50 + Math.sin((i / 6) * 6.283 - 1.571) * 45}%;translate:-50% -50%">${k.n}</span>`).join("")}</div>`)}
      ${box("CC-26", "Days in cells", `<div class="ch l4" style="height:150px">${g("heat", 8, { n: 6, b: 1, p: [...Array(7)].flatMap((_, dd) => L.weeks.map((w) => (w[dd].E / 640).toFixed(2))).join(","), st: "position:absolute;inset:0" })}</div><p class="sm">Eight weeks, Monday on top</p>`)}
      ${box("CC-27", "Two against each other", `<div class="fl g14">${[["Planned", s.P, 0.5], ["Real", s.E, 0.95], ["As planned", s.K, 0.7]].map(([n, v, b]) => `<div><div class="rw sb" style="font-size:15.5px"><span>${n}</span><b class="hi" style="font-weight:400">${C.h(v)}</b></div>${g("fill", v / 4200, { n: 1, b, st: "height:14px;margin-top:5px" })}</div>`).join("")}</div>`)}
      ${box("CC-19", "Six categories without colour", `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${L.cats.map((k) => `<div class="rw">${C.sw(k.id)}${k.n}</div>`).join("")}</div>`)}
    </div></div>`; },
    run(b) {
      const d = L.weeks.map((w) => L.add(w)); C.read($(".l1", b), 8, (i) => `<b class="hi" style="font-weight:400">${C.pc(d[i].pct)}</b> ${L.wname(i)}`, "Point at a week"); C.read($(".l2", b), 7, (i) => `${D.days[i]} <b class="hi" style="font-weight:400">${C.h(L.last[i].E)}</b>`, "Point at a day"); C.read($(".l3", b), 7, (i) => { const m = L.last[i].by, k = m.indexOf(Math.max(...m)); return `${D.days[i]}, most ${L.cats[k].n} ${C.h(m[k])}`; }, "Point at a day");
      $("[data-how]", b).onclick = (e) => C.effHow(e.currentTarget, L.week, "14 to 20 December"); P.live(b, 11000, { part: 18 });
    },
  };
  const ask = {
    n: "Answer",
    css: cols("repeat(3,minmax(0,1fr))"),
    html: `<div class="w a-sc"><div>${box("CC-02", "Ask before something is lost", `<p class="a-m">Only when Undo cannot bring it back. The button has to be held.</p><div class="rw">${c("Empty the bin", "trash", "data-a1")}</div>`)}${box("CC-02", "Unsaved changes", `<p class="a-m">Three ways out, none of them a trap.</p><div class="rw">${c("Close the editor", "x", "data-a2")}</div>`)}${box("CC-28", "A field that is wrong", '<label class="fl g4"><span class="a-m">Until</span><input class="a-w bad1" value="15:20" /><span class="bad" role="alert" style="font-size:15px;min-height:22px">This is before the start at 16:00</span></label>')}${box("CC-29", "Buttons", `<div class="rw wr">${P.b("Main", "check", "", "pp")}${P.b("Second", "arrow")}${P.b("Working", "", 'data-work="1"')}${P.b("Delete", "trash", 'data-hold="Hold"', "hd")}${c("", "more", 'aria-label="More"')}<button class="a-c" disabled>Not now</button></div>`)}${box("CC-01", "Popover", `<p class="a-m">One small choice, next to what it changes.</p><div class="rw wr g8">${c("Thu 24 Dec", "calendar", "data-p1")}${c("16:00", "clock", "data-p2")}${c("Logic", "logic", "data-p3")}</div>`)}${box("CC-14", "Rows that open a sheet", `<div class="fl">${C.row("tasks", "Call Mom", "People, today 16:00", "20m", "data-sh")}</div>`)}</div></div>`,
    run(b) {
      $("[data-a1]", b).onclick = () => P.ask("Empty the bin?", "Four things are gone for good, with their history. A backup from 03:00 still has them.", { yes: "Empty it", icon: "trash", hold: 1, act: () => P.undo("The bin is empty", null) });
      $("[data-a2]", b).onclick = () => { const q = P.ask("Keep what you wrote?", "The title and two parts are not saved yet.", { yes: "Save and close", no: "Go on writing", body: c("Throw it away", "trash", "data-th") }); $("[data-th]", q.el).onclick = () => { q.shut(); P.undo("Changes thrown away", () => {}); }; };
      const i = $(".bad1", b), m = i.nextElementSibling, chk = () => { const t = C.parse(i.value), ok = t != null && t > 960; i.setAttribute("aria-invalid", !ok); i.style.boxShadow = ok ? "" : "inset 2px 3px 8px #000a, inset 0 0 0 1.5px #c9674b"; m.textContent = ok ? "" : t == null ? "Write a time like 9:30" : "This is before the start at 16:00"; }; i.oninput = chk; chk();
      const p1 = $("[data-p1]", b), p2 = $("[data-p2]", b), p3 = $("[data-p3]", b); p1.onclick = () => P.pop(p1, "<div></div>", { on: (q) => C.date(q.firstChild, { v: 2, on: (d) => (p1.innerHTML = ic("calendar") + (d == null ? "No day" : C.day(d))) }) }); p2.onclick = () => P.pop(p2, "<div></div>", { w: 390, on: (q) => C.time(q.firstChild, { on: (t) => (p2.innerHTML = ic("clock") + C.hm(t)) }) }); p3.onclick = () => P.pop(p3, "<div></div>", { w: 430, on: (q) => C.cats(q.firstChild, { v: 5, on: (k) => (p3.innerHTML = ic(k == null ? "circle" : L.cats[k].ic) + C.cat(k)) }) });
      $("[data-sh]", b).onclick = () => C.block(L.real[4]);
    },
  };
  P.refs({ file: "components", code: "CC", home: "settings", name: "Components" }, [{ name: "Components", why: "The parts the MVP list asks for that did not exist. All of them work.", tabs: [pick, work, show, ask] }]);
})();
