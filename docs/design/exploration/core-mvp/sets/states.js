/* States that every page shares. The page below is always a real reference page, only the state is drawn over it.
   ST8: the state stands where the thing would be. ST9: the page stays as it is and one line at the bottom speaks. */
(function () {
  const { ic, $, $$, clamp } = O, { c, g, esc } = P, E = X.E, C = C3, Q = new URLSearchParams(location.search);
  /* {n, u: page, own: the page shows it itself, i, t, d, a: [[label, icon, what happens]], w: warning, k: kind} */
  const S = [
    ["Nothing there", [
      { n: "Empty workspace", u: "overview.html?v=1&state=empty", own: 1, d: "The first day. The page keeps its shape and offers one thing to do." },
      { n: "Empty page", u: "notes.html?v=1&state=empty", own: 1, d: "One page has nothing yet. The rest of core is filled." },
      { n: "No results", u: "notes.html?v=1&q=zebra", own: 1, d: "The words are not found. The next step is to write a note with them." },
      { n: "Not measured", u: "review.html?v=1&today", own: 1, d: "Hours nobody wrote down stay visible as a gap. They are never a zero." }]],
    ["Working", [
      { n: "Loading", u: "tasking.html?v=1&state=loading", own: 1, d: "The outline of the page in grains. It appears only after 300 ms." },
      { n: "Saving", u: "tasking.html?v=1", i: "sync", t: "Saving", d: "Shown only if it takes longer than a second. You can go on.", s: 1, a: [] },
      { n: "Saved", u: "tasking.html?v=1", i: "check", t: "Moved to 17:30", d: "It says what happened, and offers the way back for eight seconds.", s: 1, a: [["Undo", "undo", "Back at 17:00"]] },
      { n: "Interrupted", u: "routines.html?v=1", i: "pause", t: "The morning routine stopped at step 3 of 6", d: "What you answered is kept. It goes on where you stopped.", a: [["Go on", "play", "On step 4"], ["Finish it like this", "check", "Finished with 3 of 6"]] }]],
    ["Wrong", [
      { n: "Something is not filled in right", u: "calendar.html?v=1", i: "warn", t: "The end is before the beginning", d: "16:30 to 16:00. Did you mean 17:00?", w: 1, a: [["Make it 17:00", "check", "16:30 to 17:00"], ["Change it myself", "pen", "The field is open"]] },
      { n: "Service not reachable", u: "tasking.html?v=1", i: "offline", t: "The service does not answer", d: "You can go on. 3 changes wait in this browser and are sent later.", w: 1, a: [["Try now", "sync", "It answers again, 3 changes sent"], ["What waits", "list", "Two tasks and one note"]] },
      { n: "Database not reachable", u: "review.html?v=1", i: "data", t: "PostgreSQL does not answer", d: "This is the copy in this browser from 14:18. You can read it, but not change it.", w: 1, a: [["Try now", "sync", "It answers again"], ["Take the copy out", "shrink", "The reference does not write files"]] },
      { n: "Connection lost", u: "settings.html?v=1&tab=3", i: "plug", t: "Obsidian does not answer", d: "The folder was not found. Notes stay here and follow later.", w: 1, a: [["Look for the folder", "folder", "Choosing folders is outside this reference"], ["Not now", "x", "Asked again tomorrow"]] },
      { n: "Not allowed", u: "quicknote.html?v=1", i: "mic", t: "The browser does not allow the microphone", d: "Open the lock beside the address and allow it. Writing works without it.", w: 1, a: [["Try again", "redo", "Still not allowed"], ["Write instead", "pen", "The field is open"]] },
      { n: "Only a part worked", u: "tasking.html?v=1&tab=2", i: "warn", t: "7 of 9 tasks were moved", d: "Two are finished already and stayed where they are.", w: 1, a: [["Show the two", "eye", "Call the bank, Buy light bulbs"], ["Undo the seven", "undo", "All nine are as before"]] },
      { n: "Changed in two places", u: "moving.html?v=1&tab=3", own: 1, d: "Both versions side by side, the one before between them. Nothing is overwritten." }]],
    ["Are you sure", [
      { n: "Delete for good", u: "settings.html?v=1&tab=4&reset", own: 1, d: "Says what goes and what stays. The button works after the words are typed." },
      { n: "Not saved yet", u: "notes.html?v=1", i: "pen", t: "This note has changes that are not saved", d: "The service was off while you wrote.", a: [["Save and go", "check", "Saved"], ["Go without them", "trash", "The text is kept for 30 days in the bin"], ["Stay here", "x", "You are still here"]] }]],
    ["The window", [
      { n: "Only the keyboard", u: "shell.html?v=1&open=keys", own: 1, d: "Every key in one place. The light ring shows where you are, and closing something brings you back to where you were." },
      { n: "Without movement", u: "tasking.html?v=1&still", own: 1, d: "The same picture. The grains stand still, and things change without a way between." },
      { n: "1440 × 900", u: "tasking.html?v=1", own: 1, z: [1440, 900], d: "The size everything is drawn for." },
      { n: "1100 × 720", u: "tasking.html?v=1", own: 1, z: [1100, 720], d: "The navigation loses its words. Wide scenes scroll inside the page." },
      { n: "1920 × 1080", u: "tasking.html?v=1", own: 1, z: [1920, 1080], d: "More room between things, not bigger things." },
      { n: "Narrow", u: "tasking.html?v=1", own: 1, z: [420, 860], d: "The navigation stays within reach at the top and scrolls sideways." }]],
  ], ALL = S.flatMap((s) => s[1]), url = (x) => x.u + "&bare" + (O.reduced && !/still/.test(x.u) ? "&still" : "");
  /* a real page inside, always with a real width, only made smaller */
  const frame = (h, x) => { const r = h.getBoundingClientRect(), [w, hh] = x.z || [Math.max(1240, r.width), Math.max(1240, r.width) * (r.height / r.width)], k = Math.min(r.width / w, r.height / hh, 1); let f = $("iframe", h); if (!f || f.dataset.u !== x.u + w) { f && f.remove(); f = E("iframe", "", null); f.dataset.u = x.u + w; f.title = x.n; f.src = url(x); h.prepend(f); } f.style.cssText = `position:absolute;border:0;width:${w}px;height:${hh}px;left:${(r.width - w * k) / 2}px;top:${(r.height - hh * k) / 2}px;transform-origin:0 0;transform:scale(${k});border-radius:${x.z ? 18 / k : 0}px;background:#17181a;${x.z ? "box-shadow:0 0 0 1px rgba(255,243,226,.14)" : ""}`; return k; };
  const place = {
    n: "In its place",
    css: `.sx{position:absolute;inset:0 24px 22px;display:grid;grid-template-columns:270px minmax(0,1fr);gap:12px;grid-template-rows:minmax(0,1fr)} .sx .li{padding:12px 8px} .fr8{position:relative;border-radius:18px;overflow:hidden;background:#111214;box-shadow:inset 0 0 0 1px rgba(var(--warm),.09)} .gh{padding:14px 14px 4px;color:var(--mu);font-size:14.5px} .ov8{position:absolute;inset:0;display:grid;place-items:center;z-index:5;background:rgba(15,16,17,.62)} .ov8 .bx8{width:min(560px,86%);padding:30px 34px;border-radius:18px;display:grid;gap:12px;background:#232428;box-shadow:0 30px 70px #000c,inset 0 1px 0 rgba(var(--warm),.22)} .ov8.sm8{background:none;place-items:start center;padding-top:14px;pointer-events:none} .ov8.sm8 .bx8{pointer-events:auto;width:auto;min-width:320px;padding:14px 18px;display:flex;align-items:center;gap:14px} .sy{position:absolute;right:14px;bottom:14px;z-index:6;width:min(420px,60%);padding:14px 18px;border-radius:14px;background:#232428f2;box-shadow:0 16px 34px #000a,inset 0 1px 0 rgba(var(--warm),.2)}`,
    html: `<div class="sx"><nav class="li a-sl a-sc" aria-label="States"></nav><section class="fr8"></section></div>`,
    run(b) {
      let i = clamp(+(Q.get("s") || 0), 0, ALL.length - 1), did = ""; const f = $(".fr8", b);
      const all = () => { const x = ALL[i]; $(".li", b).innerHTML = S.map(([t, l]) => `<p class="gh">${t}</p>${l.map((y) => { const j = ALL.indexOf(y); return `<button class="r2 n ${j === i ? "on" : ""}" data-j="${j}" style="min-height:42px;padding:4px 14px"><span>${y.n}</span></button>`; }).join("")}`).join(""); C.on(b, "[data-j]", (z) => { i = +z.dataset.j; did = ""; const t = $(".li", b).scrollTop; all(); $(".li", b).scrollTop = t; $(`[data-j="${i}"]`, b).focus({ preventScroll: true }); }); frame(f, x); $$(".ov8,.sy", f).forEach((o) => o.remove());
        if (!x.own) { const o = E("div", `ov8 ${x.s ? "sm8" : ""}`, f, `<div class="bx8" role="${x.w ? "alert" : "status"}">${did ? `<div class="rw g14">${ic("check")}<span class="hi">${did}</span>${c("Again", "redo", "data-ag")}</div>` : x.s ? `${ic(x.i)}<b class="hi" style="font-weight:400">${x.t}</b>${x.a.map(([l, ii], j) => c(l, ii, `data-a="${j}"`)).join("")}` : `<span style="color:${x.w ? "#e79a83" : "var(--mu)"}">${ic(x.i)}</span><h2 class="a-t">${x.t}</h2><p style="font-size:17px;line-height:1.5">${x.d}</p><div class="rw wr g8" style="margin-top:8px">${x.a.map(([l, ii], j) => (j ? c(l, ii, `data-a="${j}"`) : `<button class="a-c pr" data-a="${j}">${ic(ii)}${l}</button>`)).join("")}</div>`}</div>`); C.on(o, "[data-a]", (z) => { did = x.a[+z.dataset.a][2]; all(); }); const ag = $("[data-ag]", o); if (ag) ag.onclick = () => { did = ""; all(); }; }
        if (x.own || x.s) E("div", "sy", f, `<b class="hi" style="font-weight:400">${x.n}</b><p class="sm" style="margin-top:4px">${x.d}</p>`); };
      requestAnimationFrame(all); addEventListener("resize", () => frame(f, ALL[i]));
    },
  };
  const strip = {
    n: "In one line",
    css: `.s1{position:absolute;inset:0 24px 22px;display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:10px} .fr9{position:relative;border-radius:18px;overflow:hidden;background:#111214;box-shadow:inset 0 0 0 1px rgba(var(--warm),.09)} .fr9.dm iframe{filter:saturate(.4) brightness(.72)} .ln1{position:relative;min-height:78px;border-radius:16px;padding:12px 14px 12px 22px;display:flex;align-items:center;gap:18px;overflow:hidden} .ln1>*{position:relative;z-index:3} .ln1 .tt{flex:1;min-width:0} .ln1 .tt b{font-weight:400;font-size:19px;color:#fff} .ln1 .tt p{font-size:15px;margin-top:2px} .ln1 .gx{position:absolute;inset:0;z-index:1}`,
    html: `<div class="s1"><div class="rw sb"><span class="rw g8">${c("", "left", 'data-m="-1" aria-label="State before"')}<button class="a-c" data-pk style="min-width:280px;justify-content:space-between"></button>${c("", "right", 'data-m="1" aria-label="Next state"')}</span><span class="sm ct"></span></div><section class="fr9"></section><section class="ln1 a-sl"></section></div>`,
    run(b) {
      let i = clamp(+(Q.get("s") || 9), 0, ALL.length - 1), did = ""; const f = $(".fr9", b), go = (j) => { i = (j + ALL.length) % ALL.length; did = ""; all(); };
      const all = () => { const x = ALL[i], ln = $(".ln1", b); $("[data-pk]", b).innerHTML = `${x.n}${ic("down")}`; $(".ct", b).textContent = `${i + 1} of ${ALL.length}`; frame(f, x); f.classList.toggle("dm", !!x.w && !did && /reach/.test(x.n)); ln.setAttribute("role", x.w ? "alert" : "status"); ln.innerHTML = `<div class="gx">${g(x.w && !did ? "noise" : "wave", 1, { n: 2.2, b: x.w && !did ? 0.4 : 0.28, st: "position:absolute;inset:0" })}</div><span style="color:${x.w && !did ? "#e79a83" : "#fff"}">${ic(did ? "check" : x.i || "info")}</span><div class="tt sha"><b>${did || x.t || x.n}</b>${did ? "" : `<p>${x.d}</p>`}</div>${did ? c("Again", "redo", "data-ag") : (x.a || []).map(([l, ii], j) => (j ? c(l, ii, `data-a="${j}"`) : `<button class="a-c pr" data-a="${j}">${ic(ii)}${l}</button>`)).join("")}`; C.on(ln, "[data-a]", (z) => { did = x.a[+z.dataset.a][2]; all(); }); const a = $("[data-ag]", ln); if (a) a.onclick = () => { did = ""; all(); }; O.reduced && O.kick(); };
      C.on(b, "[data-m]", (x) => go(i + +x.dataset.m)); $("[data-pk]", b).onclick = (e) => P.pop(e.currentTarget, `<div style="max-height:56vh;overflow:auto" class="a-sc">${S.map(([t, l]) => `<p class="a-m" style="padding:10px 12px 2px">${t}</p>${l.map((y) => `<button class="r2 n" data-j="${ALL.indexOf(y)}" style="min-height:42px;padding:4px 12px"><span>${y.n}</span></button>`).join("")}`).join("")}</div>`, { w: 320, on: (m) => C.on(m, "[data-j]", (z) => { P.unpop(); go(+z.dataset.j); }) }); requestAnimationFrame(all); P.live($(".s1", b), 900, { part: 6 }); addEventListener("resize", () => frame(f, ALL[i]));
    },
  };
  P.refs({ file: "states", code: "ST", home: "tasking", name: "States" }, [
    { name: "In its place", why: "The message stands where the thing would be. You cannot miss it, and the way out is in the same place. Choose a state on the left", tabs: [place] },
    { name: "One line at the bottom", why: "The page stays readable and one line below it says what is wrong and what you can do. It is always in the same place", tabs: [strip] },
  ]);
})();
