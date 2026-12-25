/* Zettelkasten, round two. Folders on the left, one page in the middle, and a trail that grows when a link is followed. */
(function () {
  const { ic, $, $$, clamp } = O,
    { esc, c, g } = P,
    E = X.E,
    N = D.notes,
    S = D.subjects,
    TI = { Permanent: "notes", Literature: "file", Fleeting: "zap" };
  const FO = (D.folders = [
    ["Inbox", null],
    ["Projects", null],
    ["core", 1],
    ["Agent", 1],
    ["College", 1],
    ["Areas", null],
    ["Design", 5],
    ["Mind", 5],
    ["Body", 5],
    ["Library", null],
    ["Papers", 9],
    ["Podcasts", 9],
    ["Archive", null],
  ].map(([name, up], id) => ({ id, name, up })));
  [6, 7, 6, 7, 10, 0, 4, 10, 3, 2, 8, 4, 0, 11].forEach((f, i) => {
    N[i].f = f;
    N[i].ago = [2, 0, 5, 1, 9, 12, 3, 14, 4, 6, 20, 1, 30, 8][i];
  });
  const kids = (id) => FO.filter((f) => f.up === id && !f.off),
    deep = (id) => [id, ...kids(id).flatMap((f) => deep(f.id))],
    live = () => N.filter((n) => !n.off),
    inF = (id) => live().filter((n) => n.f === id),
    all = (id) => {
      const d = deep(id);
      return live().filter((n) => d.includes(n.f));
    },
    path = (id) => (id == null ? [] : [...path(FO[id].up), FO[id]]),
    back = (n) => live().filter((k) => k.body.includes(`[[${n.title}]]`)),
    near = (n) => n.links.filter((k) => !N[k].off && !back(n).includes(N[k])),
    ago = (d) => (d ? (d === 1 ? "yesterday" : `${d} days ago`) : "today"),
    first = (n) => n.body.replace(/\[\[|\]\]/g, "").split("\n")[0] || "Empty";
  const SMART = [
    ["Written lately", "clock", () => live().filter((n) => n.ago < 4)],
    ["Nothing points here", "link", () => live().filter((n) => !back(n).length)],
    ["Still rough", "zap", () => live().filter((n) => n.type === "Fleeting")],
  ];
  const make = (title, f = 0) => {
      const n = { id: N.length, title: title || "Untitled", subject: 0, type: "Fleeting", words: 0, links: [], body: "", f, ago: 0 };
      N.push(n);
      return n;
    },
    move = (n, f, re) => {
      const o = n.f;
      if (o === f) return;
      n.f = f;
      re();
      P.undo(`${n.title} is in ${FO[f].name}`, () => {
        n.f = o;
        re();
      });
    };

  /* one page of a note, used by both references. A: {go(id, el), re(), closer} */
  const PCSS = `.p7{position:absolute;inset:0;padding:30px clamp(26px,3.4vw,54px) 0;display:flex;flex-direction:column} .p7 .cr7{display:flex;align-items:center;gap:6px;color:var(--mu);font-size:15px;min-height:30px;padding-right:44px;white-space:nowrap;overflow:hidden} .p7 .cr7 svg{width:13px;opacity:.6} .p7 h1.a-h{outline:0;margin-top:4px;font-size:clamp(28px,2.7vw,40px)} .p7 .pr7{display:flex;flex-wrap:wrap;gap:6px;margin-top:14px} .p7 .tx7{flex:1;padding:22px 6px 26px 0} .p7 textarea{width:100%;height:100%;font-size:18.5px;line-height:1.62;color:#d8d3ca} .p7 .ft7{padding:12px 0 16px;border-top:1px solid rgba(var(--warm),.09);display:flex;gap:6px;flex-wrap:wrap;align-items:center;min-height:70px} .p7 .x7{position:absolute;right:12px;top:12px} .a-lk.at{background:var(--pp);color:#1b1a18;border-color:var(--pp);border-radius:3px} .a-lk.hot{background:rgba(var(--warm),.24);border-radius:3px} .pk7{position:fixed;z-index:70;width:330px;padding:18px 20px;border-radius:15px;background:#28282bf2;box-shadow:0 22px 44px #000d,inset 0 1px 0 rgba(var(--warm),.3);pointer-events:none;animation:a-mn .22s cubic-bezier(.2,1,.3,1)} .pk7 b{display:block;font-weight:300;font-size:20px;color:#fff;margin-bottom:6px} .pk7 p{font-size:15.5px;line-height:1.45;color:#d8d3ca} .pk7 small{display:block;margin-top:9px;color:var(--mu);font-size:14px} `;
  let pk;
  const peek = (el, n) => {
    pk && pk.remove();
    pk = null;
    if (!el) return;
    const r = el.getBoundingClientRect();
    pk = E(
      "div",
      "pk7",
      document.body,
      `<b>${esc(n.title)}</b><p>${esc(first(n))}</p><small>${n.type}, ${path(n.f)
        .map((f) => f.name)
        .join(" / ")}</small>`,
    );
    pk.style.left = clamp(r.left - 20, 12, innerWidth - 342) + "px";
    pk.style.top = (r.bottom + pk.offsetHeight + 20 > innerHeight ? r.top - pk.offsetHeight - 10 : r.bottom + 10) + "px";
  };
  addEventListener("pointerdown", () => peek(), true);
  const page = (host, n, A) => {
    let ed = A.edit === n.id;
    const draw = () => {
        const b = back(n),
          l = near(n);
        host.innerHTML = `<article class="p7"><div class="cr7">${path(n.f)
          .map((f) => `<span>${esc(f.name)}</span>`)
          .join(
            ic("right"),
          )}</div><h1 class="a-h" contenteditable="plaintext-only" spellcheck="false" aria-label="Title">${esc(n.title)}</h1><div class="pr7">${c(n.type, TI[n.type], "data-ty")}${c(S[n.subject], "tag", "data-su")}${c(FO[n.f].name, "folder", "data-mv")}${c(ed ? "Read" : "Write", ed ? "eye" : "pen", "data-ed", ed ? "pr" : "")}${c("", "more", 'data-mo aria-label="More"')}</div><div class="a-sc a-tx tx7">${ed ? `<textarea aria-label="Note text" placeholder="Write. Two square brackets open the list of notes.">${esc(n.body)}</textarea>` : P.md(n.body) || `<p class="a-m">Nothing here yet.</p>`}</div><div class="ft7">${ed ? "" : foot(b, l)}</div>${A.closer ? c("", "x", 'data-x aria-label="Close this page and what follows"', "x7") : ""}</article>`;
        wire();
      },
      foot = (b, l) =>
        A.wide
          ? `<span class="a-m">${b.length ? "Pointing here" : "Nothing points here yet"}</span>${b
              .slice(0, 4)
              .map((k) => c(esc(k.title), "link", `data-note="${k.id}"`))
              .join("")}`
          : `<span class="a-m">${n.words || n.body.split(/\s+/).filter(Boolean).length} words, changed ${ago(n.ago)}</span>`,
      save = () => {
        const t = $("textarea", host);
        if (t) {
          n.body = t.value;
          n.words = t.value.split(/\s+/).filter(Boolean).length;
          n.links = N.filter((k) => n.body.includes(`[[${k.title}]]`)).map((k) => k.id);
        }
      };
    const wire = () => {
      const on = (k, f) => {
        const b = $(`[data-${k}]`, host);
        if (b) b.onclick = (e) => f(b, e);
      };
      on("ed", () => {
        save();
        ed = !ed;
        ed && (n.ago = 0);
        draw();
        A.re();
        ed && $("textarea", host).focus();
      });
      on("ty", (b) =>
        P.menu(b, Object.entries(TI), (_, x) => {
          n.type = x;
          draw();
          A.re();
        }),
      );
      on("su", (b) =>
        P.menu(
          b,
          S.map((x) => [x, "tag"]),
          (i) => {
            n.subject = i;
            draw();
            A.re();
          },
        ),
      );
      on("mv", (b) =>
        P.menu(
          b,
          FO.filter((f) => !f.off).map((f) => [(f.up != null ? "&nbsp;&nbsp;&nbsp;" : "") + esc(f.name), "folder"]),
          (i) =>
            move(n, FO.filter((f) => !f.off)[i].id, () => {
              draw();
              A.re();
            }),
        ),
      );
      on("mo", (b) =>
        P.menu(
          b,
          [
            ["Versions", "history"],
            ["Add a drawing", "draw"],
            ["Show on the map", "branch"],
            ["Export as Markdown", "down2"],
            ["Move to the archive", "archive"],
          ],
          (i, x) =>
            i === 1
              ? (location.href = "drawing.html?tab=3")
              : i === 2
                ? (location.href = `graph.html?note=${n.id}`)
                : i === 4
                  ? move(n, 12, () => {
                      draw();
                      A.re();
                    })
                  : P.undo(`${x}: example only, the vault is not connected here`, null),
        ),
      );
      on("x", () => A.shut());
      const h = $("h1", host);
      h.onkeydown = (e) => {
        e.stopPropagation();
        if (e.key === "Enter") {
          e.preventDefault();
          h.blur();
        }
      };
      h.onblur = () => {
        const t = h.textContent.trim();
        if (t && t !== n.title) {
          const o = n.title;
          N.forEach((k) => (k.body = k.body.split(`[[${o}]]`).join(`[[${t}]]`)));
          n.title = t;
          A.re();
          P.undo("Renamed, and every link to it too", () => {
            N.forEach((k) => (k.body = k.body.split(`[[${t}]]`).join(`[[${o}]]`)));
            n.title = o;
            draw();
            A.re();
          });
        }
      };
      $$("[data-note]", host).forEach((b) => {
        const k = +b.dataset.note;
        if (!N[k]) return;
        b.onclick = () => {
          peek();
          A.go(k, b);
        };
        let t;
        b.onpointerenter = () => {
          t = setTimeout(() => peek(b, N[k]), 260);
          A.hot && A.hot(k);
        };
        b.onpointerleave = () => {
          clearTimeout(t);
          peek();
          A.hot && A.hot(null);
        };
      });
      const t = $("textarea", host);
      if (t) {
        const f = $(".ft7", host),
          idle = `<span class="a-m">Type [[ to link a note. Changes are kept as you write.</span>`,
          sg = () => {
            const m = t.value.slice(0, t.selectionStart).match(/\[\[([^\]\n]*)$/);
            if (!m) return (f.innerHTML = idle);
            const l = live()
              .filter((k) => k !== n && k.title.toLowerCase().includes(m[1].toLowerCase()))
              .slice(0, 4);
            f.innerHTML = `<span class="a-m">Link to</span>${l.map((k) => c(esc(k.title), TI[k.type], `data-in="${k.id}"`)).join("")}${m[1] && !l.length ? c(`New note: ${esc(m[1])}`, "plus", "data-in=new") : ""}`;
            $$("[data-in]", f).forEach((b, i) => {
              i || b.classList.add("pr");
              b.onpointerdown = (e) => e.preventDefault();
              b.onclick = () => {
                const k = b.dataset.in === "new" ? make(m[1], n.f) : N[+b.dataset.in],
                  a = t.selectionStart - m[1].length;
                t.setRangeText(k.title + "]]", a, t.selectionStart, "end");
                t.focus();
                save();
                sg();
              };
            });
          };
        t.oninput = () => {
          save();
          sg();
        };
        t.onkeyup = t.onclick = sg;
        t.onkeydown = (e) => {
          const b = $("[data-in]", f);
          if (b && (e.key === "Enter" || e.key === "Tab")) {
            e.preventDefault();
            b.click();
          }
          if (e.key === "Escape") {
            e.stopPropagation();
            $("[data-ed]", host).click();
          }
        };
        sg();
      }
    };
    draw();
    A.edit = null;
    ed && $("textarea", host).focus();
    return {
      draw,
      save,
      get ed() {
        return ed;
      },
    };
  };

  /* the folder tree with notes inside, search and smart folders */
  const TCSS = `.t6{display:flex;flex-direction:column;gap:8px} .t6 label{display:flex;align-items:center;gap:10px;padding:0 14px;flex:none} .t6 input{flex:1;min-width:0;height:50px;font-size:16px} .f6{position:relative;width:100%;min-height:44px;display:flex;align-items:center;gap:9px;border-radius:9px;text-align:left;color:var(--hi);font-size:16.5px;padding-right:10px;transition:background .2s,color .2s} .f6:hover{background:rgba(var(--warm),.06);color:#fff} .f6 svg{width:17px;flex:none;color:var(--mu)} .f6 .ch{width:13px;display:grid;place-items:center;flex:none;transition:rotate .3s cubic-bezier(.2,1,.3,1)} .f6 .ch svg{width:13px;height:13px} .f6[aria-expanded=true] .ch{rotate:90deg} .f6 span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap} .f6 small{color:var(--mu);font-size:14px} .f6 .mo{width:36px;height:36px;margin:-4px -8px;display:none;place-items:center;border-radius:8px} .f6:hover .mo{display:grid} .f6:hover small{display:none} .f6.n6{color:var(--tx);font-size:15.5px;min-height:40px} .f6.n6[aria-pressed=true]{background:rgba(var(--warm),.13);color:#fff} .f6.ov{background:rgba(var(--warm),.14)} .kd6{display:grid;grid-template-rows:0fr;transition:grid-template-rows .36s cubic-bezier(.2,1,.3,1)} .kd6.on{grid-template-rows:1fr} .kd6>div{overflow:hidden;min-height:0} .t6 h4{font-weight:400;color:var(--mu);font-size:15px;padding:14px 10px 4px} .f6 input{height:36px;border-bottom:1px solid var(--pp);font-size:16px} `;
  const tree = (host, st, open, re) => {
    let q = "",
      nm = null;
    const row = (n, d) =>
        `<button class="f6 n6 a-dr" style="padding-left:${14 + d * 17}px" data-n="${n.id}" aria-pressed="${st.cur() === n.id}">${ic(TI[n.type])}<span>${esc(n.title)}</span></button>`,
      fold = (f, d) => {
        const o = st.open.has(f.id);
        return `<button class="f6 a-fd" style="padding-left:${8 + d * 17}px" data-fo="${f.id}" data-drop="${f.id}" aria-expanded="${o}"><u class="ch">${ic("right")}</u>${ic(f.id === 0 ? "inbox" : f.id === 12 ? "archive" : "folder")}${nm === f.id ? `<input value="${esc(f.name)}" aria-label="Folder name" />` : `<span>${esc(f.name)}</span>`}<small>${all(f.id).length || ""}</small><i class="mo" data-mo="${f.id}">${ic("more")}</i></button><div class="kd6 ${o ? "on" : ""}" data-kd="${f.id}"><div>${kids(
          f.id,
        )
          .map((k) => fold(k, d + 1))
          .join("")}${inF(f.id)
          .map((n) => row(n, d + 1))
          .join("")}</div></div>`;
      };
    host.innerHTML = `<label class="a-w">${ic("search")}<input placeholder="Search notes" aria-label="Search notes" /></label><div class="a-g a-sc tb6"></div><div class="a-f">${c("Note", "plus", "data-nn")}${c("Folder", "folder", "data-nf")}</div>`;
    const tb = $(".tb6", host),
      inp = $("input", host),
      hits = () => live().filter((n) => (n.title + n.body).toLowerCase().includes(q));
    const draw = () => {
      const y = tb.scrollTop;
      tb.innerHTML = q
        ? hits()
            .map((n) => row(n, 0))
            .join("") || `<p class="a-m" style="padding:16px 12px">Nothing found. Enter makes a new note.</p>`
        : `${kids(null)
            .map((f) => fold(f, 0))
            .join("")}<h4>Collected by itself</h4>${SMART.map(
            ([t, i, f], k) =>
              `<button class="f6" style="padding-left:8px" data-sm="${k}" aria-expanded="${st.sm === k}"><u class="ch">${ic("right")}</u>${ic(i)}<span>${t}</span><small>${f().length}</small></button><div class="kd6 ${st.sm === k ? "on" : ""}"><div>${f()
                .map((n) => row(n, 1))
                .join("")}</div></div>`,
          ).join(
            "",
          )}<h4>Subjects</h4><div class="a-f w" style="gap:5px;padding:4px 8px 10px">${S.map((s, i) => c(s, "", `data-sj="${i}" aria-pressed="${st.sj === i}"`)).join("")}</div>${
            st.sj != null
              ? live()
                  .filter((n) => n.subject === st.sj)
                  .map((n) => row(n, 0))
                  .join("")
              : ""
          }`;
      tb.scrollTop = y;
      const r = $(".f6 input", tb);
      if (r) {
        r.select();
        r.focus();
        r.onpointerdown = r.onclick = (e) => e.stopPropagation();
        r.onkeydown = (e) => {
          e.stopPropagation();
          if (e.key === "Enter") r.blur();
        };
        r.onblur = () => {
          if (nm == null) return;
          FO[nm].name = r.value.trim() || FO[nm].name;
          nm = null;
          re();
        };
      }
    };
    tb.addEventListener("click", (e) => {
      const m = e.target.closest("[data-mo]"),
        f = e.target.closest("[data-fo]"),
        s = e.target.closest("[data-sm]"),
        j = e.target.closest("[data-sj]");
      if (m) {
        const id = +m.dataset.mo;
        return P.menu(
          m,
          [
            ["New note here", "plus"],
            ["New folder inside", "folder"],
            ["Rename", "pen"],
            ...(id > 1 && id !== 12 ? [["Remove the folder", "trash"]] : []),
          ],
          (i) => {
            if (i === 0) {
              st.open.add(id);
              const n = make("", id);
              open(n.id, 1);
            } else if (i === 1) {
              FO.push({ id: FO.length, name: "New folder", up: id });
              st.open.add(id);
              nm = FO.length - 1;
              draw();
            } else if (i === 2) {
              nm = id;
              draw();
            } else {
              const F = FO[id],
                l = inF(id),
                k = kids(id),
                to = F.up ?? 0;
              l.forEach((n) => (n.f = to));
              k.forEach((x) => (x.up = F.up));
              F.off = 1;
              re();
              P.undo(`${F.name} removed. Its notes moved to ${FO[to].name}`, () => {
                F.off = 0;
                l.forEach((n) => (n.f = id));
                k.forEach((x) => (x.up = id));
                re();
              });
            }
          },
        );
      }
      const flip = (b) => {
        const o = b.getAttribute("aria-expanded") !== "true";
        b.setAttribute("aria-expanded", o);
        b.nextElementSibling.classList.toggle("on", o);
        return o;
      };
      if (f && !e.target.closest("input")) {
        const id = +f.dataset.fo;
        flip(f) ? st.open.add(id) : st.open.delete(id);
      }
      if (s) {
        st.sm = flip(s) ? +s.dataset.sm : null;
      }
      if (j) {
        const k = +j.dataset.sj;
        st.sj = st.sj === k ? null : k;
        draw();
      }
    });
    P.drag(host, ".a-dr", {
      click: (el) => open(+el.dataset.n),
      drop: (el, z) => {
        st.open.add(+z.dataset.drop);
        move(N[+el.dataset.n], +z.dataset.drop, re);
      },
    });
    inp.oninput = () => {
      q = inp.value.trim().toLowerCase();
      draw();
    };
    inp.onkeydown = (e) => {
      if (e.key === "Enter") {
        const h = hits();
        const t = inp.value.trim();
        inp.value = q = "";
        if (h.length && t) {
          draw();
          open(h[0].id);
        } else open(make(t).id, 1);
      }
      if (e.key === "Escape") {
        inp.value = q = "";
        draw();
      }
    };
    $("[data-nn]", host).onclick = () => open(make("", N[st.cur()]?.f ?? 0).id, 1);
    $("[data-nf]", host).onclick = () => {
      FO.push({ id: FO.length, name: "New folder", up: null });
      nm = FO.length - 1;
      draw();
    };
    draw();
    return { draw };
  };

  const R = K.R,
    T = Z.TAU;
  /* the small map beside a page */
  const mini = (el, st, n = 2600) =>
    Z.g(el, n, () => [0, 0, 0], {
      k: 6,
      mod: (i, o, t, w, h) => {
        const q = N[st.n],
          l = [...new Set([...back(q).map((k) => k.id), ...near(q)])].slice(0, 7),
          k = i % (l.length + 1),
          a = R(i, 1) * T,
          r = Math.sqrt(R(i, 2));
        if (!l.length || !k) {
          o.x = w / 2 + Math.cos(a) * r * 30;
          o.y = h / 2 + Math.sin(a) * r * 30;
          o.b = 0.95 - r * 0.5;
          return;
        }
        const A = ((k - 1) / l.length) * T - 1.2,
          x = w / 2 + Math.cos(A) * w * 0.35,
          y = h / 2 + Math.sin(A) * h * 0.37,
          hot = st.hot === l[k - 1];
        if (i % 4 === 0) {
          const u = R(i, 3);
          o.x = w / 2 + (x - w / 2) * u;
          o.y = h / 2 + (y - h / 2) * u;
          o.b = hot ? 1 : 0.32;
          return;
        }
        const rr = (8 + N[l[k - 1]].words / 32) * (hot ? 1.5 : 1);
        o.x = x + Math.cos(a) * r * rr;
        o.y = y + Math.sin(a) * r * rr;
        o.b = hot ? 1 : 0.55;
      },
    });
  const cards = (l, tag) =>
      l.map((k) => `<button class="a-r" data-note="${k.id}"><span><b>${esc(k.title)}</b><small>${esc(tag(k))}</small></span></button>`).join(""),
    quote = (k, n) => {
      const s = k.body.split(/(?<=[.:])\s|\n/).find((x) => x.includes(`[[${n.title}]]`)) || k.body;
      return s.replace(/\[\[|\]\]/g, "");
    };

  P.set("notes", [
    {
      name: "Folders and a trail",
      why: "The folder tree holds everything, the page sits in the middle. Follow a link and the sidebar makes room: the next note opens beside the last one, older ones fold to spines.",
      tip: "Follow a link in the text to start a trail. Rest on a link to peek. Drag a note onto a folder. In writing, [[ links a note.",
      css: `${PCSS}${TCSS} .w6{position:absolute;inset:4px 24px 20px;display:flex;gap:12px;overflow:hidden} .t6{width:290px;flex:none;transition:width .55s cubic-bezier(.2,1,.3,1),opacity .3s,margin .55s cubic-bezier(.2,1,.3,1)} .tk6{flex:1;min-width:0;display:flex;gap:10px} .s6{position:relative;flex:0 0 62px;min-width:0;border-radius:14px;overflow:hidden;background:linear-gradient(160deg,#26272a,#1b1c1f);box-shadow:0 14px 26px #0007,inset 0 1px 0 rgba(var(--warm),.12);transition:flex .55s cubic-bezier(.2,1,.3,1)} .s6.op{flex:1 1 0} .s6 .sp6{position:absolute;inset:0;width:100%;writing-mode:vertical-rl;font-size:17.5px;font-weight:300;color:var(--tx);display:flex;align-items:center;padding:22px 0;white-space:nowrap;overflow:hidden;opacity:0;pointer-events:none;transition:opacity .25s;justify-content:flex-start} .s6 .sp6 span{margin:0 auto} .s6:not(.op) .sp6{opacity:1;pointer-events:auto;transition-delay:.2s} .sp6:hover{color:#fff;background:rgba(var(--warm),.06)} .s6 .pp6{position:absolute;inset:0;transition:opacity .25s} .s6:not(.op) .pp6{opacity:0;pointer-events:none;visibility:hidden} .r6{width:310px;flex:none;display:flex;flex-direction:column;gap:4px;transition:margin .55s cubic-bezier(.2,1,.3,1),opacity .3s} .mp6{position:relative;height:210px;flex:none} .r6 .a-r{min-height:58px} .a-r span b{display:block;font-weight:400;white-space:nowrap;overflow:hidden;text-overflow:ellipsis} .a-r span small{display:block;overflow:hidden;text-overflow:ellipsis} .r6 h2{font-weight:400;font-size:15px;color:var(--mu);padding:10px 14px 2px} .trl .r6{margin-right:-322px;opacity:0;pointer-events:none;visibility:hidden} .trl .t6{margin-left:-302px;opacity:0;pointer-events:none;visibility:hidden} .trl.sb .t6{margin-left:0;opacity:1;pointer-events:auto;visibility:visible} .hd6{display:none;gap:4px;align-items:center} @media(max-width:1240px){.w6{gap:10px} .t6{width:244px} .r6{display:none}}`,
      html: `<div class="w6"><aside class="t6"></aside><div class="tk6"></div><aside class="r6"><div class="mp6"></div><div class="a-g a-sc rl6"></div></aside></div>`,
      run(pg, bar) {
        const w = $(".w6", pg),
          tk = $(".tk6", w),
          st = { open: new Set([5, 7]), sm: null, sj: null, cur: () => T[sel ?? T.length - 1] },
          m = { n: 1, hot: null };
        let T = [1],
          sel = null;
        $(".mid", bar).innerHTML = P.seg(["Folders", "Trail"]);
        let sw;
        const mode = (v) => {
          w.classList.toggle("trl", !!v);
          w.classList.remove("sb");
          $$(".mid [data-i]", bar).forEach((b, i) => b.setAttribute("aria-pressed", i === v));
        };
        const open = (k, ed) => {
          if (T.length > 1 && w.classList.contains("trl") && !w.classList.contains("sb")) return go(k);
          T = [k];
          sel = null;
          ed && (edit = k);
          draw(1);
        };
        let edit = null;
        const go = (k, b) => {
          const e = b && b.closest(".s6"),
            i = e ? $$(".s6", tk).indexOf(e) : T.length - 1,
            at = T.indexOf(k);
          if (at >= 0 && at <= i) sel = at;
          else {
            T = [...T.slice(0, i + 1), k];
            sel = null;
          }
          trail(1);
          draw();
        };
        const trail = (v) => {
          if ((v ? 1 : 0) !== cur) {
            cur = v ? 1 : 0;
            mode(cur);
            $$(".mid [data-i]", bar)[cur].click();
          }
        };
        let cur = 0;
        const draw = (fresh) => {
          const mx = pg.clientWidth > 1600 ? 3 : 2,
            tr = w.classList.contains("trl");
          let o = T.map((_, i) => i).slice(tr ? -mx : -1);
          if (sel != null && !o.includes(sel)) o = T.map((_, i) => i).slice(sel, sel + (tr ? mx : 1));
          let old = $$(".s6", tk);
          T.forEach((id, i) => {
            let e = old[i];
            if (!e || +e.dataset.id !== id) {
              const z = E("section", "s6", null, `<button class="sp6"><span>${esc(N[id].title)}</span></button><div class="pp6"></div>`);
              z.dataset.id = id;
              if (e) e.replaceWith(z);
              else tk.append(z);
              e = z;
              z.pg = page($(".pp6", z), N[id], {
                wide: 1,
                edit,
                go,
                re: () => {
                  tr6.draw();
                  side();
                  $(".sp6 span", z).textContent = N[id].title;
                },
                hot: (k) => (m.hot = k),
                closer: i > 0,
                shut: () => {
                  T = T.slice(0, i);
                  sel = null;
                  if (T.length < 2) trail(0);
                  draw();
                },
              });
              edit = null;
              $(".sp6", e).onclick = () => {
                sel = i;
                draw();
              };
              if (!fresh) {
                e.style.flex = "0 0 0px";
                void e.offsetWidth;
                e.style.flex = "";
              }
            }
            e.classList.toggle("op", o.includes(i));
            $$(".a-lk", e).forEach((l) => l.classList.toggle("at", T[i + 1] != null && +l.dataset.note === T[i + 1]));
            $(".x7", e) && 0;
          });
          old.slice(T.length).forEach((e) => e.remove());
          m.n = st.cur();
          tr6.draw();
          side();
          O.reduced && O.kick();
        };
        const side = () => {
          const n = N[m.n],
            b = back(n),
            l = near(n);
          $(".rl6", pg).innerHTML =
            `<h2>${b.length ? `${b.length} ${b.length > 1 ? "notes point" : "note points"} here` : "Nothing points here yet"}</h2>${cards(b, (k) => quote(k, n))}${
              l.length
                ? `<h2>Close to this</h2>${cards(
                    l.map((k) => N[k]),
                    first,
                  )}`
                : ""
            }`;
          $$(".rl6 [data-note]", pg).forEach((x) => {
            const k = +x.dataset.note;
            x.onclick = () => go(k);
            x.onpointerenter = () => {
              m.hot = k;
              $$(`.a-lk[data-note="${k}"]`, tk).forEach((q) => q.classList.add("hot"));
            };
            x.onpointerleave = () => {
              m.hot = null;
              $$(".a-lk.hot", tk).forEach((q) => q.classList.remove("hot"));
            };
          });
        };
        const tr6 = tree($(".t6", pg), st, open, () => {
          tr6.draw();
          side();
          $$(".s6", tk).forEach((e) => e.pg && !e.pg.ed && e.pg.draw());
        });
        mini($(".mp6", pg), m);
        P.sw(
          $(".mid .a-sw", bar),
          (v) => {
            if (v === cur) {
              return;
            }
            cur = v;
            mode(v);
            if (v && T.length < 2) {
              const k = near(N[T[0]])[0] ?? back(N[T[0]])[0]?.id;
              if (k != null) T.push(k);
            }
            if (!v) {
              T = [st.cur()];
              sel = null;
            }
            draw();
          },
          new URLSearchParams(location.search).get("tab") === "2" ? 1 : 0,
        );
        draw(1);
        P.live(tk, 1500, {
          links: () =>
            $$(".a-lk.at", tk)
              .filter((l) => l.offsetParent && l.closest(".op"))
              .map((l) => {
                const s = l.closest(".s6").nextElementSibling;
                return s && s.classList.contains("op") ? [l, $("h1", s), 3, 0.85] : [null, null];
              }),
        });
        addEventListener("keydown", (e) => {
          if (/INPUT|TEXTAREA/.test(e.target.tagName) || e.target.isContentEditable) return;
          if (e.key === "Escape" && T.length > 1) {
            T.pop();
            sel = null;
            if (T.length < 2) trail(0);
            draw();
          }
        });
      },
    },
  ]);
})();
