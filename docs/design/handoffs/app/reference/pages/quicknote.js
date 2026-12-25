/* Quicknote, round two. Four trays stay, and one button turns the page into a place to write. */
(function () {
  const { ic, $, $$, clamp } = O,
    { esc, c, g } = P,
    K = Object.keys(D.kinds),
    kn = (k) => D.kinds[k][0],
    ki = (k) => D.kinds[k][1];
  const S = D.caps.map((q) => ({ ...q, at: "" }));
  S[1].at = "expense";
  let id = 100;
  const OLD = [
      ["Lunch", "expense", "€18.90, Eating out", "Mon"],
      ["Ring needs a night mode", "note", "Fleeting, Design", "Mon"],
      ["Book the IBPA room", "task", "Wednesday, 15m", "Sun"],
      ["Podcast on city noise", "note", "Fleeting, Life", "Sat"],
      ["Phone bill", "reminder", "Every month, 27th", "Fri"],
    ].map(([text, at, become, when]) => ({ id: id++, text, at, guess: at, become, when, src: "Web", icon: "file", old: 1 })),
    ARC = [
      ["Old project ideas", "14 Dec"],
      ["Screenshot of a lamp", "9 Dec"],
      ["Train times to the coast", "2 Dec"],
    ].map(([text, when]) => ({ id: id++, text, when, at: "gone", guess: "note", become: "Fleeting note", src: "Telegram", icon: "archive" }));
  const all = [...S, ...OLD, ...ARC];
  const box = () => all.filter((q) => q.at === ""),
    inn = (k) => all.filter((q) => q.at === k),
    a = (k) => (k === "expense" ? "an " : "a ") + kn(k).toLowerCase();
  /* plain words become a type and its details. The person can overrule all of it */
  const read = (t) => {
    const l = t.toLowerCase(),
      m = t.match(/€?\s?(\d+(?:[.,]\d{1,2}))\b|€\s?(\d+)/),
      day = l.match(/\b(today|tonight|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/),
      at = l.match(/\bat (\d{1,2})(?::(\d{2}))?\b/),
      ln = l.match(/\b(\d+)\s?(m|min|h|hours?)\b/),
      rep = l.match(/\bevery (day|week|month|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/),
      url = /https?:|www\.|\.org|\.com/.test(l);
    const k = !t.trim()
      ? null
      : m && !at
        ? "expense"
        : /remind|don.t forget/.test(l) || rep
          ? "reminder"
          : url || t.length > 90 || /^(idea|note|maybe|i think)/.test(l)
            ? "note"
            : day || at || ln || /^(call|buy|send|book|write|finish|ask|fix|pay|clean|read|plan|draw)\b/.test(l)
              ? "task"
              : "note";
    const cap = (s) => s[0].toUpperCase() + s.slice(1),
      when = rep ? "Every " + cap(rep[1]) : day ? cap(day[1] === "tonight" ? "today" : day[1]) : "Today",
      time = at ? `${at[1].padStart(2, "0")}:${at[2] || "00"}` : null;
    const [eu, ce = ""] = m ? (m[1] || m[2]).replace(",", ".").split(".") : [0];
    const cents = m ? +eu * 100 + +ce.padEnd(2, "0") : 0;
    return {
      k,
      when,
      time,
      len: ln ? ln[1] + (ln[2][0] === "h" ? "h" : "m") : "20m",
      cents,
      cat: /lunch|dinner|coffee|ramen|pizza/.test(l)
        ? "Eating out"
        : /train|taxi|bus|fuel/.test(l)
          ? "Transport"
          : /rent|power|phone/.test(l)
            ? "Home"
            : "Groceries",
      bits: [m && !at && m[0].trim(), day && day[0], at && at[0], ln && ln[0], rep && rep[0]].filter(Boolean),
    };
  };
  const eur = (v) => "€" + (v / 100).toFixed(2),
    FL = {
      task: (r) => [
        ["When", `${r.when}${r.time ? " " + r.time : ""}`, ["Today", "Tomorrow", "Thursday", "Friday", "No day yet"]],
        ["Length", r.len, ["10m", "20m", "45m", "1h", "2h"]],
        ["Project", "None", ["core", "Agent", "Velvet", "College", "IBPA", "None"]],
      ],
      note: (r) => [
        ["Kind", "Fleeting", ["Fleeting", "Literature", "Permanent"]],
        ["Subject", "Design", D.subjects],
        ["Folder", "Inbox", ["Inbox", "Design", "Mind and focus", "College"]],
      ],
      reminder: (r) => [
        ["When", `${r.when.replace("Every ", "Next ")} ${r.time || "10:00"}`, ["In 1 hour", "Today 19:00", "Tomorrow 09:00", "Sunday 10:00"]],
        ["Again", r.when.startsWith("Every") ? r.when : "Once", ["Once", "Every day", "Every week", "Every month"]],
        ["How loud", "Browser", ["Silent", "Browser", "Telegram too", "Until answered"]],
      ],
      expense: (r) => [
        ["Amount", r.cents ? eur(r.cents) : "Write it", ["€5.00", "€10.00", "€20.00", "€50.00"]],
        ["Category", r.cat, D.cats.map((k) => k[0])],
        ["From", "Card", ["Card", "Cash", "Bank"]],
      ],
    };
  const become = (k, F) => (k === "expense" ? `${F[0][1]}, ${F[1][1]}` : k === "note" ? `${F[0][1]}, ${F[1][1]}` : `${F[0][1]}, ${F[1][1]}`);
  const move = (q, to, draw, say) => {
    const o = q.at;
    if (o === to) return;
    const was = q.become;
    /* another tray means other details: read them again from the words */
    if (to in FL && to !== (o || q.guess)) q.become = become(to, FL[to](read(q.text)));
    q.at = to;
    draw(q);
    P.undo(say || (to === "" ? "Back to sort" : to === "gone" ? "Archived" : `${kn(to)}: ${q.become}`), () => {
      q.at = o;
      q.become = was;
      draw(q);
    });
  };
  const CARD = `.c3{border-radius:11px;padding:13px 14px;background:#2c2d31;box-shadow:0 8px 14px #0006,inset 0 1px 0 rgba(var(--warm),.14);font-size:16px;color:var(--hi);line-height:1.3;position:relative;z-index:1;transition:background .2s,translate .2s} .c3:hover{background:#36373c;translate:0 -1px} .c3 small{display:block;margin-top:5px;color:var(--mu);font-size:14px} .as3{display:grid;grid-template-rows:0fr;transition:grid-template-rows .34s cubic-bezier(.4,0,.1,1) .09s} .as3>div{overflow:hidden;display:flex;gap:6px;min-height:0} .c3:hover .as3,.c3:focus-within .as3,.c3:focus .as3{grid-template-rows:1fr} .as3 button{margin-top:9px} `;
  const acts = (q) =>
      `<div class="as3"><div>${c(kn(q.guess), ki(q.guess), `data-yes="${q.id}"`, "pr")}${c("", "pen", `data-open="${q.id}" aria-label="Open"`)}${c("", "archive", `data-arc="${q.id}" aria-label="Archive"`)}</div></div>`,
    find = (e, k) => {
      const b = e.target.closest(`[data-${k}]`);
      return b && [b, all.find((q) => q.id === +b.dataset[k])];
    };
  /* sorted and archive share one searchable list */
  const list = (sorted) => ({
    css: `.ls{position:absolute;left:50%;translate:-50%;width:min(980px,90vw);top:0;bottom:22px;display:flex;flex-direction:column;gap:12px} .ls .a-r{min-height:62px} .ls .a-r .a-c{opacity:0;transition:.2s} .ls .a-r:is(:hover,:focus-within) .a-c{opacity:1} .gp{display:flex;align-items:center;gap:14px;padding:18px 14px 6px;color:var(--mu)} .gp i{height:10px;flex:1}`,
    html: `<div class="ls"><input class="a-w" placeholder="${sorted ? "Search what you sorted" : "Search the archive"}" aria-label="Search" /><div class="a-g a-sc"></div></div>`,
    run(b) {
      const i = $("input", b),
        z = $(".a-sc", b);
      const draw = () => {
        const t = i.value.toLowerCase(),
          hit = (l) => l.filter((q) => (q.text + q.become).toLowerCase().includes(t)),
          row = (q) =>
            `<div class="a-r" data-id="${q.id}">${ic(sorted ? ki(q.at) : "archive")}<span>${esc(q.text)}</span><small>${esc(sorted ? q.become : q.when)}</small>${c("Back to sort", "undo", `data-b="${q.id}"`)}</div>`;
        z.innerHTML = sorted
          ? K.map((k) => [k, hit(inn(k))])
              .filter((x) => x[1].length)
              .map(([k, l]) => `<div class="gp">${kn(k)}s, ${l.length}${g("fill", l.length / 6, { n: 0.8 })}</div>${l.map(row).join("")}`)
              .join("")
          : hit(inn("gone")).map(row).join("");
        if (!z.innerHTML) z.innerHTML = `<p class="a-t" style="padding:40px 14px">${t ? "Nothing with those words" : "Empty"}</p>`;
      };
      i.oninput = draw;
      z.onclick = (e) => {
        const x = find(e, "b");
        x && move(x[1], "", () => P.flip(z, ".a-r", draw));
      };
      P.live(z, 1000);
      draw();
      return draw;
    },
  });

  P.set("quicknote", [
    {
      name: "Trays that step aside",
      why: "Four trays for sorting. Press Quick add and they slide to the edge, become the types to choose from, and the middle turns into a writing desk.",
      tip: "Press Quick add or the letter A. Write, then click another tray to change the type. Enter saves and keeps the desk open. Escape brings the trays back.",
      run(pg, bar) {
        P.tabs(pg, bar, [
          {
            n: "To sort",
            css: `${CARD} .w{position:absolute;inset:2px 24px 22px;display:flex;gap:12px} .w>section{min-width:0;transition:flex-grow .6s cubic-bezier(.2,1,.3,1),opacity .3s;flex:1 1 0;position:relative;overflow:hidden;border-radius:14px} .un{flex-grow:1.55!important;display:flex;flex-direction:column;padding:16px 10px 10px} .hd{display:flex;align-items:center;gap:10px;padding:0 6px 12px;font-size:18px;color:var(--hi);white-space:nowrap} .hd b{margin-left:auto;font-weight:300;font-size:25px} .cs{position:relative;flex:1;display:grid;gap:9px;align-content:start;z-index:1;padding:2px} .ty{padding:16px 10px;display:flex;flex-direction:column} .ty .fl{position:absolute;inset:auto 0 0;height:52%} .ty .c3{background:#1d1e21e8} .ty .c3.od{background:#17181a;box-shadow:inset 0 0 0 1px rgba(var(--warm),.07);color:var(--mu)} .ty .c3.od:hover{color:#fff} .ty.ov{box-shadow:inset 3px 5px 14px #000b,inset -1px -1px 0 rgba(var(--warm),.08)!important} .ty.ov .hd{color:#fff} .ft{display:flex;gap:7px;padding-top:12px;z-index:2} .ft .gb{flex:1}
          .dk{flex-grow:.0001!important;opacity:0;pointer-events:none} .in{position:absolute;inset:0;min-width:560px;padding:34px 40px 26px;display:flex;flex-direction:column;gap:16px} .in textarea{flex:1;font-weight:250;font-size:38px;line-height:1.25;letter-spacing:-.025em;color:#fff} .bt{display:flex;flex-wrap:wrap;gap:7px;min-height:32px;color:var(--mu);align-items:center} .bt em{font-style:normal;padding:5px 11px;border-radius:8px;background:rgba(var(--warm),.1);color:#fff;animation:a-in .4s} .fs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px} .fs button{text-align:left;padding:13px 16px;border-radius:12px;background:#131416;box-shadow:inset 2px 3px 9px #0009;transition:.2s} .fs button:hover{background:#1e1f22} .fs small{display:block;color:var(--mu);font-size:14px} .fs b{font-weight:300;font-size:21px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}
          .w.wr .dk{flex-grow:5!important;opacity:1;pointer-events:auto} .w.wr .un{flex-grow:.0001!important;opacity:0;pointer-events:none;padding-inline:0;margin-right:-12px} .w.wr .ty{cursor:pointer;flex-grow:.72} .w.wr .cs{display:none} .w.wr .ty .hd{flex-direction:column;align-items:flex-start;gap:12px} .w.wr .hd b{margin:0;font-size:38px;font-weight:200} .w.wr .ty.on{background:linear-gradient(165deg,#37383d,#232427);box-shadow:0 16px 28px #0008,inset 0 1px 0 rgba(var(--warm),.14)} .w.wr .ty.on .hd{color:#fff} @media(max-width:1240px){.un{flex-grow:1.75!important} .ft .gb,.ft .a-c{padding-inline:11px;font-size:15px;gap:7px} .ft .a-c svg{display:none}}`,
            html: `<div class="w"><section class="un" data-drop=""><header class="hd">To sort<b></b></header><div class="cs a-sc"></div><div class="ft">${P.b("Quick add", "plus", "data-add", "pp")}${c("Sort all as suggested", "auto", "data-all")}</div></section><section class="dk a-sl"><form class="in"><textarea aria-label="Write anything" placeholder="Write anything"></textarea><div class="bt"></div><div class="fs"></div><div class="a-f">${c("", "link", 'type="button" data-at="Link" aria-label="Add a link"')}${c("", "image", 'type="button" data-at="Picture" aria-label="Add a picture"')}${c("", "clip", 'type="button" data-at="File" aria-label="Add a file"')}${c("", "mic", 'type="button" data-at="Voice note" aria-label="Record a voice note"')}<span class="a-g"></span>${c("Close", "x", 'type="button" data-close')}${P.b("Save", "check", 'type="submit"', "pp")}</div></form></section>${K.map((k) => `<section class="ty a-sk" data-drop="${k}">${g("vess", 0.1, { cls: "fl", b: 0.45, n: 1.4 })}<header class="hd">${ic(ki(k))}${kn(k)}s<b></b></header><div class="cs a-sc"></div></section>`).join("")}</div>`,
            run(b) {
              const w = $(".w", b),
                ta = $("textarea", b);
              let on = 0,
                F = null,
                kind = null,
                own = 0,
                ed = null,
                extra = [];
              const tr = (k) => $(`.ty[data-drop="${k}"]`, w);
              const draw = (hit) => {
                P.flip(w, ".c3", () => {
                  $(".un .cs", b).innerHTML =
                    box()
                      .map(
                        (q) => `<div class="c3 a-dr" tabindex="0" data-id="${q.id}">${esc(q.text)}<small>${q.src}, ${q.when}</small>${acts(q)}</div>`,
                      )
                      .join("") || `<div style="padding:26px 6px"><p class="a-t">All sorted</p><p>New things from Telegram land here.</p></div>`;
                  P.num($(".un .hd b", b), box().length);
                  K.forEach((k) => {
                    const l = inn(k).filter((q) => !q.old),
                      z = tr(k);
                    $(".cs", z).innerHTML = [...l]
                      .reverse()
                      .concat(inn(k).filter((q) => q.old))
                      .map(
                        (q) =>
                          `<div class="c3 a-dr ${q.old ? "od" : ""}" tabindex="0" data-id="${q.id}">${esc(q.text)}<small>${esc(q.become)}</small></div>`,
                      )
                      .join("");
                    P.num($(".hd b", z), l.length);
                    $(".fl", z).dataset.v = clamp(0.1 + l.length * 0.17, 0, 0.95);
                  });
                });
                $("[data-all]", b).disabled = !box().length;
              };
              const see = () => {
                const r = read(ta.value);
                if (!own) kind = r.k || kind || "task";
                const old = F;
                F = FL[kind](r);
                if (old && old.kind === kind) old.forEach((f, i) => f.own && (F[i] = f));
                F.kind = kind;
                K.forEach((k) => tr(k).classList.toggle("on", on && k === kind));
                $(".bt", b).innerHTML =
                  [...r.bits, ...extra].map((x) => `<em>${esc(x)}</em>`).join("") ||
                  `<span>${ta.value ? `Looks like ${a(kind)}. Click a tray if it is something else.` : "Try: paid 23.40 for lunch, or call the dentist tomorrow at 11"}</span>`;
                $(".fs", b).innerHTML = F.map(
                  (f, i) => `<button type="button" data-i="${i}"><small>${f[0]}</small><b>${esc(f[1])}</b></button>`,
                ).join("");
                $$(".fs button", b).forEach(
                  (n) =>
                    (n.onclick = () =>
                      P.menu(
                        n,
                        F[+n.dataset.i][2].map((x) => [x]),
                        (_, x) => {
                          F[+n.dataset.i][1] = x;
                          F[+n.dataset.i].own = 1;
                          $("b", n).textContent = x;
                          ta.focus();
                        },
                      )),
                );
                O.reduced && O.kick();
              };
              const open = (q) => {
                  on = 1;
                  ed = q || null;
                  ta.value = q ? q.text : "";
                  own = q ? 1 : 0;
                  kind = q ? q.at || q.guess : "task";
                  F = null;
                  extra = [];
                  w.classList.add("wr");
                  see();
                  setTimeout(() => ta.focus({ preventScroll: true }), 80);
                },
                shut = () => {
                  on = 0;
                  w.classList.remove("wr");
                  K.forEach((k) => tr(k).classList.remove("on"));
                  draw();
                  $("[data-add]", b).focus({ preventScroll: true });
                };
              const save = () => {
                const t = ta.value.trim() || extra[0];
                if (!t) return ta.focus();
                const q = ed || { id: id++, src: "Here", when: "now", icon: "file" },
                  o = { ...q },
                  was = ed;
                Object.assign(q, { text: t, at: kind, guess: kind, become: become(kind, F), old: 0 });
                if (!was) all.push(q);
                ta.value = "";
                own = 0;
                ed = null;
                extra = [];
                const k = kind;
                P.fly(ta, tr(k), () => {
                  draw(q);
                  see();
                });
                see();
                P.undo(`${kn(k)}: ${q.become}`, () => {
                  was ? Object.assign(q, o) : all.splice(all.indexOf(q), 1);
                  draw();
                });
                ta.focus();
              };
              ta.oninput = see;
              ta.onkeydown = (e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  save();
                }
                if (e.key === "Escape") {
                  e.stopPropagation();
                  shut();
                }
              };
              $("form", b).onsubmit = (e) => {
                e.preventDefault();
                save();
              };
              $$("[data-at]", b).forEach(
                (n) =>
                  (n.onclick = () => {
                    extra.push(n.dataset.at + " added (example)");
                    see();
                    ta.focus();
                  }),
              );
              $("[data-close]", b).onclick = shut;
              $("[data-add]", b).onclick = () => open();
              $("[data-all]", b).onclick = () => {
                const l = box();
                l.forEach((q, i) => {
                  const el = $(`.un [data-id="${q.id}"]`, b);
                  if (i < 3 && el) P.fly(el, tr(q.guess));
                  q.at = q.guess;
                });
                draw();
                P.undo(`${l.length} sorted as suggested`, () => {
                  l.forEach((q) => (q.at = ""));
                  draw();
                });
              };
              w.addEventListener("click", (e) => {
                let x;
                if (on) {
                  const z = e.target.closest(".ty");
                  if (z) {
                    kind = z.dataset.drop;
                    own = 1;
                    see();
                    ta.focus();
                  }
                  return;
                }
                if ((x = find(e, "yes"))) {
                  P.fly(x[0].closest(".c3"), tr(x[1].guess));
                  move(x[1], x[1].guess, draw);
                } else if ((x = find(e, "open"))) open(x[1]);
                else if ((x = find(e, "arc"))) move(x[1], "gone", draw);
              });
              P.drag(w, ".c3", {
                drop: (el, z) =>
                  !on &&
                  move(
                    all.find((q) => q.id === +el.dataset.id),
                    z.dataset.drop,
                    draw,
                  ),
                click: (el) => open(all.find((q) => q.id === +el.dataset.id)),
              });
              addEventListener("keydown", (e) => {
                if (e.key.toLowerCase() === "a" && !on && b.offsetParent && !/INPUT|TEXTAREA/.test(e.target.tagName) && !e.ctrlKey) {
                  e.preventDefault();
                  open();
                }
                if (e.key === "Escape" && on) shut();
              });
              P.live(b, 5200, { part: 30 });
              draw();
              return draw;
            },
          },
          { n: "Sorted", ...list(1) },
          { n: "Archive", ...list(0) },
        ]);
      },
    },
  ]);
})();
