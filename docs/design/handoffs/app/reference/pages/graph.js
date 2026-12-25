/* Knowledge graph, round two. The whole field first, then half map and half reading once a note is chosen. */
(function () {
  const { ic, $, $$, clamp, mix, to } = O,
    { esc, c, g } = P,
    N = D.notes,
    S = D.subjects,
    { map, labels, pan, near, why, rad, POS, CSS, SUG, LK } = P.G,
    TI = { Permanent: "notes", Literature: "file", Fleeting: "zap" },
    first = (n) => n.body.replace(/\[\[|\]\]/g, "").split("\n")[0],
    qn = new URLSearchParams(location.search).get("note"),
    took = [],
    no = [];
  const link = (k, re) => {
      took.push(k);
      const [a, b] = SUG[k];
      N[a].links.push(b);
      LK.push([a, b]);
      re();
      P.undo(`Linked ${N[a].title} and ${N[b].title}`, () => {
        took.splice(took.indexOf(k), 1);
        N[a].links = N[a].links.filter((x) => x !== b);
        LK.splice(
          LK.findIndex((l) => l[0] === a && l[1] === b),
          1,
        );
        re();
      });
    },
    left = () => SUG.map((_, i) => i).filter((i) => !took.includes(i) && !no.includes(i));

  const field = {
    n: "Map",
    css: `${CSS} .gl0.hit{color:#1b1a18;background:var(--pp);border-radius:8px;text-shadow:none;opacity:1!important} .lf6{position:absolute;left:24px;top:4px;z-index:5;display:flex;flex-direction:column;gap:8px;transition:opacity .3s} .lf6 label{display:flex;align-items:center;gap:10px;width:270px;padding:0 14px} .lf6 input{flex:1;min-width:0;height:50px} .sj6{position:relative;display:grid;gap:2px;width:210px} .sj6 button{min-height:42px;display:flex;align-items:center;gap:12px;padding:0 12px;border-radius:9px;color:var(--mu);font-size:16px;text-align:left} .sj6 button:hover{color:#fff;background:rgba(var(--warm),.05)} .sj6 [aria-pressed=true]{color:#fff} .sj6 i{width:44px;height:18px} .zz6 .a-c{background:#2a2b2e} .zz6{position:absolute;left:24px;bottom:22px;display:flex;gap:6px;z-index:6} .rd6{position:absolute;right:24px;top:4px;bottom:20px;width:calc(46% - 24px);padding:26px clamp(26px,3.2vw,52px) 18px;display:flex;flex-direction:column;gap:6px;translate:calc(100% + 40px) 0;transition:translate .6s cubic-bezier(.2,1,.3,1),visibility .6s;visibility:hidden;z-index:5} .spl .rd6{translate:0;visibility:visible} .rd6 .tx6{flex:1;padding:18px 4px 20px 0} .rd6 .cr6{display:flex;gap:4px;align-items:center;min-height:44px} .rd6 .cr6 .a-m{flex:1;padding-left:8px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap} .nb6{position:relative;height:96px;overflow:auto;display:flex;gap:8px;flex:none;scrollbar-width:none} .nb6 button{flex:0 0 206px;border-radius:11px;padding:12px 14px;text-align:left;background:rgba(var(--warm),.06);font-size:16px;color:#fff;line-height:1.25;transition:background .2s,translate .3s cubic-bezier(.2,1,.3,1);display:flex;flex-direction:column;justify-content:space-between} .nb6 button:hover{background:rgba(var(--warm),.15);translate:0 -2px} .nb6 small{color:var(--mu);font-size:14px;line-height:1.3} .a-lk.at{background:var(--pp);color:#1b1a18;border-radius:3px} .st6{background:#17181ae0;border-radius:12px;padding:0 6px;position:absolute;left:calc(27% + 12px);bottom:22px;translate:-50%;z-index:6;opacity:0;pointer-events:none;transition:opacity .3s} .spl .st6{opacity:1;pointer-events:auto} .spl .sj6{opacity:0;pointer-events:none;visibility:hidden} .mp0{transition:none} .gl0{transition:opacity .25s,color .2s,background .2s} .sm6{position:absolute;right:24px;bottom:22px;z-index:4;transition:opacity .3s} .spl .sm6{opacity:0;pointer-events:none}`,
    html: `<div class="mp0"></div><div class="lf6"><label class="a-w">${ic("search")}<input placeholder="Light up a word" aria-label="Light up a word" /></label><div class="sj6" role="group" aria-label="Subjects">${["Everything", ...S].map((s, i) => `<button data-i="${i}">${g("dust", 1, { n: 0.3, b: i ? 0.75 : 0.45 })}<span>${s}</span></button>`).join("")}</div></div><div class="zz6">${c("", "minus", 'aria-label="Smaller" data-z=".8"')}${c("", "plus", 'aria-label="Larger" data-z="1.25"')}${c("", "expand", 'aria-label="Show everything" data-z="0"')}</div><div class="st6">${P.seg(["All", "Two steps", "One step"])}</div><div class="sm6"></div><article class="rd6 a-sl"></article>`,
    run(b, _, api) {
      const st = { x: 0, y: -8, z: 1, on: null, hot: null, lock: null, sug: 1, took },
        m = $(".mp0", b),
        rd = $(".rd6", b),
        H = [];
      let dp = 0,
        sj = 0,
        wd = "";
      const kick = () => O.reduced && O.kick();
      const vis = () => {
        const k = st.lock;
        if (k != null && dp) {
          const a = near(k),
            d = a.flatMap(near);
          st.on = new Set([k, ...a, ...(dp === 1 ? d : [])]);
        } else
          st.on = wd
            ? new Set(N.filter((n) => (n.title + n.body).toLowerCase().includes(wd)).map((n) => n.id))
            : sj
              ? new Set(N.filter((n) => n.subject === sj - 1).map((n) => n.id))
              : null;
        $$(".gl0", m).forEach((q) => q.classList.toggle("hit", !!wd && st.on.has(+q.dataset.note)));
        kick();
      };
      const cam = (k) => {
          const w = m.clientWidth,
            h = m.clientHeight;
          st.z = 1.25;
          st.x = -w * 0.23 - (POS[k][0] - 0.5) * w * st.z;
          st.y = -(POS[k][1] - 0.46) * h * st.z;
        },
        open = (k, bk) => {
          if (!bk && st.lock != null && st.lock !== k) H.push(st.lock);
          st.lock = st.hot = k;
          b.classList.add("spl");
          cam(k);
          vis();
          read(k);
        },
        shut = () => {
          if (st.lock == null) return;
          st.hot = st.lock = null;
          H.length = 0;
          b.classList.remove("spl");
          Object.assign(st, { x: 0, y: -8, z: 1 });
          vis();
        };
      const read = (k) => {
        const n = N[k],
          l = near(k);
        rd.innerHTML = `<div class="cr6">${c("", "left", `data-bk aria-label="Back" ${H.length ? "" : "disabled"}`)}<span class="a-m">${H.length ? `From ${esc(N[H.at(-1)].title)}` : `${n.type}, ${S[n.subject]}`}</span>${c("Write", "pen", "data-w")}${c("", "x", 'data-x aria-label="Back to the whole map"')}</div><h1 class="a-h">${esc(n.title)}</h1><div class="a-sc a-tx tx6">${P.md(n.body)}</div><p class="a-m">${l.length ? "Beside it, and why" : "Not connected to anything yet"}</p><div class="nb6">${l.map((j) => `<button data-note="${j}">${esc(N[j].title)}<small>${why(k, j)}</small></button>`).join("")}</div>`;
        rd.firstElementChild.parentNode.classList.remove("a-in2");
        void rd.offsetWidth;
        rd.classList.add("a-in2");
        $("[data-x]", rd).onclick = shut;
        $("[data-bk]", rd).onclick = () => H.length && open(H.pop(), 1);
        $("[data-w]", rd).onclick = () => (location.href = "notes.html");
        $$("[data-note]", rd).forEach((q) => {
          q.onclick = () => open(+q.dataset.note);
          q.onpointerenter = () => (st.hot = +q.dataset.note);
          q.onpointerleave = () => (st.hot = st.lock);
        });
      };
      map(m, st, 8200);
      labels(m, st, open);
      $$(".gl0", m).forEach((q) => {
        q.addEventListener("pointerenter", () => {
          if (st.lock == null) return;
          st.hot = +q.dataset.note;
          $$(".a-lk,.nb6 button", rd).forEach((l) => l.classList.toggle("at", l.dataset.note === q.dataset.note));
        });
        q.addEventListener("pointerleave", () => {
          if (st.lock == null) return;
          st.hot = st.lock;
          $$(".at", rd).forEach((l) => l.classList.remove("at"));
        });
      });
      pan(m, st, shut);
      $$("[data-z]", b).forEach(
        (q) =>
          (q.onclick = () => {
            const k = +q.dataset.z;
            if (!k) {
              shut();
              Object.assign(st, { x: 0, y: -8, z: 1 });
            } else {
              const f = clamp(st.z * k, 0.6, 3.2) / st.z;
              st.x *= f;
              st.y *= f;
              st.z *= f;
            }
            kick();
          }),
      );
      P.pick($(".sj6", b), (v) => {
        sj = v;
        vis();
      });
      const i = $(".lf6 input", b);
      i.oninput = () => {
        wd = i.value.trim().toLowerCase();
        vis();
      };
      i.onkeydown = (e) => {
        if (e.key === "Enter" && st.on?.size) {
          open([...st.on][0]);
          i.value = wd = "";
          vis();
        }
        if (e.key === "Escape") {
          i.value = wd = "";
          vis();
        }
      };
      P.sw($(".st6 .a-sw", b), (v) => {
        dp = v;
        vis();
      });
      const sm = () => {
        const n = left().length;
        $(".sm6", b).innerHTML = n ? c(`${n} links are missing`, "link", "data-gp") : "";
        const q = $("[data-gp]", b);
        if (q) q.onclick = () => api.go("Missing links");
      };
      sm();
      P.live($(".sj6", b), 500, { part: 0 });
      addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !b.closest("[hidden]") && e.target.tagName !== "INPUT") shut();
      });
      if (qn) open(+qn);
      return (a) => {
        sm();
        if (a != null) open(a);
        else vis();
      };
    },
  };

  const gaps = {
    n: "Missing links",
    css: `.pr6{position:absolute;left:24px;top:4px;bottom:20px;right:400px;display:flex;flex-direction:column;gap:10px} .pr6>p{padding:0 4px 4px} .cd6{position:relative;flex:1;max-height:230px;min-height:150px;display:grid;grid-template-columns:1fr 1.1fr 1fr;align-items:center;gap:20px;padding:20px 30px;transition:opacity .3s,translate .4s cubic-bezier(.2,1,.3,1)} .cd6 .nn6{text-align:left;display:grid;gap:4px;padding:10px 0;color:var(--mu);font-size:15.5px;line-height:1.35} .cd6 .nn6 b{font-weight:300;font-size:21px;color:#fff;line-height:1.2} .cd6 .nn6:hover b{text-decoration:underline;text-underline-offset:5px;text-decoration-thickness:1px} .cd6 .nn6:last-of-type{text-align:right} .cd6 .ce6{display:grid;justify-items:center;gap:12px;text-align:center;z-index:2} .cd6 .ce6 p{text-shadow:0 0 6px #1e1f22,0 0 6px #1e1f22,0 0 10px #1e1f22} .or6{position:absolute;right:24px;top:4px;bottom:20px;width:356px;padding:24px 14px;display:flex;flex-direction:column;gap:4px} .or6 h1,.or6>p{padding:0 14px} .or6 .a-r{min-height:60px} .or6 .a-r small{white-space:normal} .a-r span b{display:block;font-weight:400}`,
    html: `<section class="pr6"></section><aside class="or6 a-sl"></aside>`,
    run(b, _, api) {
      let hv = null;
      const dr = () => {
        const l = left();
        $(".pr6", b).innerHTML = `<p class="a-m">Pairs that may belong together. These are written examples, no model reads your notes.</p>${
          l
            .map((k) => {
              const [x, y, w] = SUG[k];
              return `<section class="cd6 a-sl" data-k="${k}"><button class="nn6" data-note="${x}"><b>${esc(N[x].title)}</b>${esc(first(N[x]))}</button><div class="ce6"><p class="a-l">${w}</p><div class="a-f">${c("Link them", "link", "data-y", "pr")}${c("No", "x", "data-n")}</div></div><button class="nn6" data-note="${y}"><b>${esc(N[y].title)}</b>${esc(first(N[y]))}</button></section>`;
            })
            .join("") || `<section class="cd6 a-sl" style="grid-template-columns:1fr"><p class="a-t">Nothing is missing right now.</p></section>`
        }`;
        const o = N.filter((n) => !near(n.id).length);
        $(".or6", b).innerHTML =
          `<h1 class="a-t">${o.length ? `${o.length} ${o.length > 1 ? "notes stand" : "note stands"} alone` : "No note stands alone"}</h1><p class="a-m">Link one, or leave it. A gift list does not need friends.</p><div class="a-g a-sc" style="margin-top:12px">${o.map((n) => `<button class="a-r" data-lk="${n.id}">${ic(TI[n.type])}<span><b>${esc(n.title)}</b><small>${esc(first(n))}</small></span></button>`).join("")}</div>`;
        $$("[data-note]", b).forEach((q) => (q.onclick = () => api.go("Map", +q.dataset.note)));
        $$(".cd6[data-k]", b).forEach((q) => {
          const k = +q.dataset.k;
          q.onpointerenter = () => (hv = k);
          q.onpointerleave = () => (hv = null);
          $("[data-y]", q).onclick = () => {
            hv = k;
            q.classList.add("pu0");
            setTimeout(() => link(k, dr), O.reduced ? 0 : 520);
          };
          $("[data-n]", q).onclick = () => {
            no.push(k);
            dr();
            P.undo("Not suggested again", () => {
              no.splice(no.indexOf(k), 1);
              dr();
            });
          };
        });
        $$("[data-lk]", b).forEach(
          (q) =>
            (q.onclick = () => {
              const n = N[+q.dataset.lk];
              P.menu(
                q,
                N.filter((x) => x !== n)
                  .slice(0, 9)
                  .map((x) => [esc(x.title), TI[x.type]]),
                (_, t) => {
                  const y = N.find((x) => esc(x.title) === t);
                  n.links.push(y.id);
                  LK.push([n.id, y.id]);
                  dr();
                  P.undo(`Linked ${n.title} and ${y.title}`, () => {
                    n.links.pop();
                    LK.pop();
                    dr();
                  });
                },
              );
            }),
        );
      };
      dr();
      P.live(b, 2600, {
        links: () =>
          $$(".cd6[data-k]", b).flatMap((q) => {
            const [x, y] = $$(".nn6", q),
              h = +q.dataset.k === hv;
            return [
              [x, $(".ce6 .a-f", q), h ? 6 : 3, h ? 1 : 0.4],
              [$(".ce6 .a-f", q), y, h ? 6 : 3, h ? 1 : 0.4],
            ];
          }),
      });
      return dr;
    },
  };

  P.set("graph", [
    {
      name: "Map, then map and page",
      why: "The whole field is the start. Choose a note and the map slides aside and moves to it, while the page opens on the right. The map keeps following what you read.",
      tip: "Click a note to split the screen, Escape brings the whole map back. Rest on a link to light its place. Search lights up words.",
      run(pg, bar) {
        P.tabs(pg, bar, [field, gaps]);
      },
    },
  ]);
})();
