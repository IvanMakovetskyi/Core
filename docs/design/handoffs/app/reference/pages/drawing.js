/* Drawing, round two. A sketch pad whose main job is to explain a picture to an AI: draw, copy one clean image, paste it anywhere. */
(function () {
  const { ic, $, $$, clamp } = O,
    { esc, c, g } = P,
    E = X.E,
    { LIB, shape, INK } = P.D,
    SAY = ["black", "grey", "ochre", "red", "green", "blue"],
    INKW = ["#141414", "#6d6d6d", "#b07a12", "#cf3f27", "#3c7a3f", "#2a66ad"],
    STY = ["Flat vector", "Ink drawing", "Clean diagram", "Soft 3D", "Photo"],
    FMT = [
      ["As drawn", 0],
      ["Square", 1],
      ["Wide", 16 / 9],
      ["Tall", 4 / 5],
    ];
  const O2 = { sty: 0, fmt: 0, nums: 0, words: null };
  /* what is on the sketch, in words */
  const box = (o) => {
      const x = o.pts.map((p) => p[0]),
        y = o.pts.map((p) => p[1]);
      if (o.t === "text") {
        const f = (18 + o.w * 3) * 1.12,
          w = (o.text || "").length * f * 0.56;
        return [x[0], y[0] - f * 0.8, x[0] + w, y[0] + f * 0.25];
      }
      return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)];
    },
    all = (d) =>
      d.length
        ? d.map(box).reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])])
        : [0, 0, 1000, 620];
  const parts = (d) => {
      const B = all(d),
        out = [],
        used = new Set(),
        where = (b) => {
          const u = ((b[0] + b[2]) / 2 - B[0]) / Math.max(1, B[2] - B[0]),
            v = ((b[1] + b[3]) / 2 - B[1]) / Math.max(1, B[3] - B[1]),
            h = u < 0.34 ? "left" : u > 0.66 ? "right" : "",
            k = v < 0.34 ? "top" : v > 0.66 ? "bottom" : "";
          return [k, h].filter(Boolean).join(" ") || "middle";
        };
      const big = d.filter((o) => (o.t === "box" || o.t === "oval") && box(o)[2] - box(o)[0] > 24);
      big.forEach((o) => {
        const b = box(o),
          t = d.find((q) => {
            if (q.t !== "text" || used.has(q)) return false;
            const k = box(q),
              x = (k[0] + k[2]) / 2,
              y = (k[1] + k[3]) / 2;
            return x > b[0] && x < b[2] && y > b[1] && y < b[3] && (b[2] - b[0]) * (b[3] - b[1]) < 90000;
          });
        t && used.add(t);
        out.push({
          o,
          b,
          n: `${o.t === "box" ? "Box" : "Circle"}, ${where(b)}${t ? `, with the word “${t.text}”` : ""}`,
          s: t ? `“${t.text}”` : o.t === "box" ? "the box" : "the circle",
        });
      });
      const small = d.filter((o) => o.t === "oval" && !big.includes(o));
      if (small.length) {
        const b = all(small);
        out.push({ b, n: `${small.length} small dots, ${where(b)}`, s: "the dots" });
      }
      const nr = (p) => {
          let m = 1e9,
            r = null;
          out.forEach((q) => {
            const x = clamp(p[0], q.b[0], q.b[2]),
              y = clamp(p[1], q.b[1], q.b[3]),
              k = Math.hypot(x - p[0], y - p[1]);
            if (k < m) {
              m = k;
              r = q;
            }
          });
          return m < 46 ? r : null;
        },
        end = [];
      d.forEach((o) => {
        const b = box(o),
          k = SAY[o.col];
        if (o.t === "text" && !used.has(o)) end.push({ b, n: `The words “${o.text}”, ${where(b)}`, s: `“${o.text}”` });
        else if (o.t === "arrow") {
          const a = nr(o.pts[0]),
            z = nr(o.pts[1] || o.pts[0]);
          end.push({
            b,
            n:
              a && z && a !== z
                ? `Arrow from ${a.s} to ${z.s}`
                : `Arrow, ${where(b)}, pointing ${Math.abs(o.pts[1][0] - o.pts[0][0]) > Math.abs(o.pts[1][1] - o.pts[0][1]) ? (o.pts[1][0] > o.pts[0][0] ? "right" : "left") : o.pts[1][1] > o.pts[0][1] ? "down" : "up"}`,
          });
        } else if (o.t === "line") end.push({ b, n: `Straight ${k} line, ${where(b)}` });
      });
      const pn = d.filter((o) => o.t === "pen");
      if (pn.length > 5) end.push({ b: all(pn), n: `${pn.length} hand-drawn lines, ${where(all(pn))}` });
      else
        pn.forEach((o) => {
          const b = box(o);
          end.push({ b, n: `Hand-drawn ${k0(o)} curve, ${where(b)}` });
        });
      return [...out, ...end];
    },
    k0 = (o) => SAY[o.col];
  const words = (q) =>
    `Turn this sketch into a finished picture. Keep the arrangement, the order and every word as drawn.\n\nSubject: ${q.name}.\nStyle: ${STY[O2.sty].toLowerCase()}.\n\nWhat is in it:\n${parts(
      q.doc,
    )
      .map((p, i) => `${i + 1}. ${p.n}`)
      .join("\n")}\n\nWhite is empty space. Colours only separate the parts.`;
  /* the same drawing in dark ink on white, cropped to what is there */
  const paper = (d, W = 1600) => {
    const B = all(d),
      pad = 56;
    let x = B[0] - pad,
      y = B[1] - pad,
      w = B[2] - B[0] + pad * 2,
      h = B[3] - B[1] + pad * 2;
    const f = FMT[O2.fmt][1];
    if (f) {
      if (w / h < f) {
        x -= (h * f - w) / 2;
        w = h * f;
      } else {
        y -= (w / f - h) / 2;
        h = w / f;
      }
    }
    const H = Math.round((W * h) / w),
      rc = d
        .map((o) => {
          let s = shape({ ...o, w: o.t === "text" ? o.w : Math.max(3.4, o.w * 1.15) })
            .split(INK[o.col][1])
            .join(INKW[o.col]);
          if (o.t === "text")
            s = s
              .replace('font-family="Outfit"', 'font-family="Outfit, Segoe UI, Arial, sans-serif"')
              .replace('font-weight="300"', 'font-weight="500"');
          return s;
        })
        .join(""),
      nb = O2.nums
        ? parts(d)
            .map((p, i) => {
              const X0 = clamp(p.b[0] - 6, x + 20, x + w - 20),
                Y0 = clamp(p.b[1] - 6, y + 20, y + h - 20);
              return `<circle cx="${X0}" cy="${Y0}" r="15" fill="#141414"/><text x="${X0}" y="${Y0 + 5.6}" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="700" fill="#fff">${i + 1}</text>`;
            })
            .join("")
        : "";
    return {
      W,
      H,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${x} ${y} ${w} ${h}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff"/>${rc}${nb}</svg>`,
    };
  };
  const png = (d) =>
    new Promise((ok, no) => {
      const p = paper(d),
        im = new Image();
      im.onload = () => {
        const k = document.createElement("canvas");
        k.width = p.W;
        k.height = p.H;
        k.getContext("2d").drawImage(im, 0, 0);
        k.toBlob((b) => (b ? ok(b) : no(new Error("empty"))));
      };
      im.onerror = no;
      im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(p.svg);
    });
  const save = async (q) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(await png(q.doc));
    a.download = q.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".png";
    a.click();
    P.undo(`Saved ${a.download}`, null);
  };
  /* one press: the image is on the clipboard, and a small card says what was copied */
  let card, ct;
  const told = (q, ok) => {
    card && card.remove();
    const p = paper(q.doc, 640);
    card = E(
      "aside",
      "cc0 a-sm",
      $(".app"),
      `<div class="im0">${p.svg}</div><div class="a-g"><b>${ok ? "Copied as an image" : "The browser kept the clipboard closed"}</b><p>${ok ? `PNG, 1600 × ${paper(q.doc).H}, dark lines on white. Paste it into any AI.` : "Save the file instead, or press Copy again."}</p><div class="a-f">${ok ? c("Copy the words too", "copy", "data-w") : c("Save PNG", "down2", "data-s", "pr")}${c("Options", "settings", "data-o")}</div></div><button class="sx0" aria-label="Close">${ic("x")}</button>`,
    );
    card.setAttribute("role", "status");
    const off = () => {
        clearTimeout(ct);
        const e = card;
        if (!e) return;
        card = null;
        e.classList.add("of");
        setTimeout(() => e.remove(), 260);
      },
      arm = () => {
        clearTimeout(ct);
        ct = setTimeout(off, 9000);
      };
    card.onpointerenter = () => clearTimeout(ct);
    card.onpointerleave = arm;
    arm();
    $(".sx0", card).onclick = off;
    const w = $("[data-w]", card);
    if (w) w.onclick = () => txt(q, w);
    const s = $("[data-s]", card);
    if (s) s.onclick = () => save(q);
    $("[data-o]", card).onclick = () => {
      off();
      P.unsheet && P.unsheet(1);
      brief(q);
    };
  };
  const copy = (q, from) => {
      if (!q.doc.length) return P.undo("Draw something first", null);
      let w;
      try {
        w = navigator.clipboard.write([new ClipboardItem({ "image/png": png(q.doc) })]);
      } catch (e) {
        w = Promise.reject(e);
      }
      return w.then(
        () => {
          told(q, 1);
          from && !O.reduced && P.fly(from, $(".im0", card));
          return 1;
        },
        () => told(q, 0),
      );
    },
    txt = (q, b) =>
      navigator.clipboard.writeText(O2.words ?? words(q)).then(
        () => {
          b.innerHTML = ic("check") + "Copied";
          setTimeout(() => b.isConnected && (b.innerHTML = ic("copy") + "Copy the words"), 1600);
        },
        () => P.undo("The browser kept the clipboard closed", null),
      );
  E(
    "style",
    "",
    document.head,
    `.cc0{position:absolute;z-index:62;right:24px;bottom:22px;width:480px;display:flex;gap:18px;padding:16px;animation:sh-in .42s cubic-bezier(.2,1,.3,1);align-items:center} .cc0.of{opacity:0;transform:translateX(24px);transition:.24s} .cc0 .im0{width:148px;flex:none;border-radius:9px;overflow:hidden;box-shadow:0 8px 18px #0009} .cc0 svg:not([stroke]){display:block} .im0 svg{width:100%;height:auto;display:block} .cc0 b{font-weight:400;font-size:17.5px;color:#fff;display:block;padding-right:34px} .cc0 p{font-size:15px;line-height:1.4;color:var(--tx);margin:3px 0 10px} .bf0 .im0{border-radius:10px;overflow:hidden;box-shadow:0 12px 24px #000a;background:#fff;display:grid;place-items:center} .bf0 .im0 svg{max-height:270px;width:auto;max-width:100%} .bf0 textarea{min-height:150px;padding:14px 16px;font-size:15.5px;line-height:1.5} .bf0{display:flex;flex-direction:column;gap:12px} .bf0 .a-f .a-c{padding:0 12px} @media(prefers-reduced-motion:reduce){.cc0{animation:none}}`,
  );
  /* the brief: what the picture will look like for the AI, live */
  const briefUI = (h, get) => {
      h.classList.add("bf0");
      h.innerHTML = `<div class="im0"></div><div class="a-f w sy0">${STY.map((s, i) => c(s, "", `data-i="${i}"`)).join("")}</div><div class="a-f w fm0">${FMT.map((s, i) => c(s[0], "", `data-i="${i}"`)).join("")}</div>${P.tog("Number the parts", "So you can write: make 3 larger", O2.nums)}<textarea class="a-w a-sc a-g" aria-label="Words for the AI"></textarea><div class="a-f w">${c("Copy image", "image", "data-ci", "pr")}${c("Copy the words", "copy", "data-cw")}${c("", "down2", 'data-sv2 aria-label="Save PNG"')}</div>`;
      const t = $("textarea", h),
        dr = () => {
          const q = get();
          $(".im0", h).innerHTML = paper(q.doc, 800).svg;
          if (document.activeElement !== t && O2.words == null) t.value = words(q);
        };
      P.pick(
        $(".sy0", h),
        (i) => {
          O2.sty = i;
          O2.words = null;
          dr();
        },
        O2.sty,
      );
      P.pick(
        $(".fm0", h),
        (i) => {
          O2.fmt = i;
          dr();
        },
        O2.fmt,
      );
      P.togs(h, (_, v) => {
        O2.nums = v;
        dr();
      });
      t.oninput = () => (O2.words = t.value.trim() ? t.value : null);
      $("[data-ci]", h).onclick = (e) => copy(get(), $(".im0", h));
      $("[data-cw]", h).onclick = (e) => txt(get(), e.currentTarget);
      $("[data-sv2]", h).onclick = () => save(get());
      dr();
      return dr;
    },
    brief = (q) => {
      O2.words = null;
      P.sheet(`<h1 class="a-t">For the AI</h1><div class="hh0 a-g"></div>`, { wide: 1, on: (b) => briefUI($(".hh0", b), () => q) });
    };
  const cur = () => LIB[P.D.cur],
    fresh = () => {
      LIB.push({ id: LIB.length, name: "New sketch", note: "", doc: [], ago: 0 });
      return LIB.length - 1;
    },
    live = () => LIB.filter((q) => !q.off),
    when = (d) => (d ? (d === 1 ? "yesterday" : `${d} days ago`) : "today");
  const CP = (id = "") => P.b("Copy for AI", "image", `data-ai${id} title="Copy as an image, C"`, "pp"),
    keyC = (host, f) =>
      addEventListener("keydown", (e) => {
        if (
          e.key.toLowerCase() === "c" &&
          !e.ctrlKey &&
          !e.metaKey &&
          !e.altKey &&
          !/INPUT|TEXTAREA/.test(e.target.tagName) &&
          !e.target.isContentEditable &&
          host.offsetParent
        )
          f();
      });
  const wheel = P.V["Wheel at the pen"],
    rename = (b) =>
      P.menu(
        b,
        [
          ["Rename", "pen"],
          ["Duplicate", "copy"],
          ["Start an empty one", "plus"],
          ["Export SVG", "down2"],
        ],
        (i) => {
          const q = cur(),
            A = P.D.A;
          if (i === 0)
            P.sheet(`<h1 class="a-t">Name of the drawing</h1><input class="a-w" value="${esc(q.name)}" aria-label="Name" />`, {
              on: (h) => {
                const n = $("input", h);
                setTimeout(() => n.select(), 60);
                n.onkeydown = (e) => {
                  if (e.key === "Enter") {
                    q.name = n.value.trim() || q.name;
                    P.unsheet();
                    P.D.redo && P.D.redo();
                  }
                };
              },
            });
          if (i === 1) {
            LIB.push({ ...q, id: LIB.length, name: q.name + ", copy", doc: q.doc.map((o) => ({ ...o })), ago: 0 });
            A.show(LIB.length - 1);
            P.D.redo && P.D.redo();
          }
          if (i === 2) {
            A.show(fresh());
            P.D.redo && P.D.redo();
          }
          if (i === 3) A.save();
        },
      );

  /* the shelf */
  const shelf = {
    n: "Library",
    left: `<label class="a-w" style="display:flex;align-items:center;gap:10px;min-height:46px;width:290px">${ic("search")}<input placeholder="Search drawings" aria-label="Search drawings" style="flex:1;min-width:0;height:44px" /></label>`,
    mid: P.seg(["All", "Pinned", "In a note"]),
    right: P.b("New drawing", "plus", "data-new"),
    css: `.lb6{position:absolute;inset:2px 14px 0 24px;padding:4px 10px 24px 0;display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));grid-auto-rows:min-content;gap:14px} .it6{position:relative;border-radius:14px;overflow:hidden;background:linear-gradient(160deg,#26272a,#1b1c1f);box-shadow:0 12px 24px #0007,inset 0 1px 0 rgba(var(--warm),.12);transition:translate .4s cubic-bezier(.2,1,.3,1),box-shadow .3s} .it6:hover{translate:0 -4px;box-shadow:0 22px 36px #000a,inset 0 1px 0 rgba(var(--warm),.24)} .it6 .op6{display:block;width:100%;text-align:left} .it6 .pc6{display:block;aspect-ratio:1000/600;background:#141517;padding:12px} .it6 .pc6 svg{width:100%;height:100%} .it6:hover .pc6 svg>*{animation:rp6 .3s both;animation-delay:calc(var(--i)*38ms)} @keyframes rp6{from{opacity:0}} .it6 .tt6{display:block;padding:14px 18px 16px;color:var(--mu);font-size:15px} .it6 .tt6 b{display:block;font-weight:400;font-size:18px;color:#fff} .it6 .ac6{position:absolute;right:10px;top:10px;display:flex;gap:5px;opacity:0;translate:0 -6px;transition:.25s} .it6:is(:hover,:focus-within) .ac6{opacity:1;translate:0} .ac6 .a-c{background:#2d2e32;box-shadow:0 6px 12px #0008} .ac6 .a-c:hover{background:var(--pp);color:#1b1a18} .it6 .pi6{position:absolute;left:14px;top:14px;color:var(--pp);width:17px} .nw6{min-height:200px;border-radius:14px;box-shadow:inset 0 0 0 1.5px rgba(var(--warm),.14);color:var(--mu);display:grid;place-content:center;justify-items:center;gap:10px;font-size:16.5px;transition:.2s} .nw6:hover{color:#fff;background:rgba(var(--warm),.05)} @media(prefers-reduced-motion:reduce){.it6:hover .pc6 svg>*{animation:none}}`,
    html: `<div class="lb6 a-sc"></div>`,
    run(b, s, api) {
      let f = 0;
      const q = $("input", s),
        dr = () => {
          const t = q.value.trim().toLowerCase(),
            l = live()
              .filter((x) => (!f || (f === 1 ? x.keep : x.note)) && (x.name + x.note).toLowerCase().includes(t))
              .sort((x, y) => x.ago - y.ago);
          $(".lb6", b).innerHTML =
            l
              .map(
                (x) =>
                  `<article class="it6" data-id="${x.id}"><button class="op6" aria-label="Open ${esc(x.name)}"><span class="pc6">${P.D.thumb(x.doc)}</span><span class="tt6"><b>${esc(x.name)}</b>${x.note ? `In ${esc(x.note)}, ` : ""}${when(x.ago)}</span></button>${x.keep ? `<span class="pi6">${ic("flag")}</span>` : ""}<div class="ac6">${c("Copy for AI", "image", "data-a")}${c("", "more", 'data-m aria-label="More"')}</div></article>`,
              )
              .join("") + `<button class="nw6">${ic("plus")}${l.length ? "Empty sheet" : "Nothing found. Start a new one"}</button>`;
          $$(".pc6 svg", b).forEach((v) => [...v.children].forEach((k, i) => k.style.setProperty("--i", i)));
          $(".nw6", b).onclick = () => api.go("Draw", fresh());
          $$(".it6", b).forEach((e) => {
            const x = LIB[+e.dataset.id];
            $(".op6", e).onclick = () => api.go("Draw", x.id);
            $("[data-a]", e).onclick = () => copy(x, $(".pc6", e));
            $("[data-m]", e).onclick = (k) =>
              P.menu(
                k.currentTarget,
                [
                  ["What the AI will see", "eye"],
                  [x.keep ? "Unpin" : "Pin", "flag"],
                  ["Duplicate", "copy"],
                  ["Save PNG", "down2"],
                  ["Delete", "trash"],
                ],
                (i) => {
                  if (i === 0) brief(x);
                  if (i === 1) {
                    x.keep = !x.keep;
                    dr();
                  }
                  if (i === 2) {
                    LIB.push({ ...x, id: LIB.length, name: x.name + ", copy", doc: x.doc.map((o) => ({ ...o })), ago: 0, keep: 0 });
                    dr();
                  }
                  if (i === 3) save(x);
                  if (i === 4) {
                    x.off = 1;
                    dr();
                    P.undo(`${x.name} deleted`, () => {
                      x.off = 0;
                      dr();
                    });
                  }
                },
              );
          });
        };
      q.oninput = dr;
      P.sw($(".mid .a-sw", s), (v) => {
        f = v;
        dr();
      });
      $("[data-new]", s).onclick = () => api.go("Draw", fresh());
      dr();
      return dr;
    },
  };

  P.set("drawing", [
    {
      name: "Draw, copy, paste",
      why: "The canvas is empty except for the drawing. Tools open in a wheel at the pen, and one button puts a clean white image on the clipboard for any AI.",
      tip: "Hold the right mouse button or press Tab for the wheel. Copy for AI, or the letter C, copies a real PNG. Options add numbers, a style and a written description.",
      run(pg, bar) {
        const draw = {
          ...wheel,
          n: "Draw",
          left: `<div class="a-f"><button class="a-c nm6" data-nm></button></div>`,
          mid: "",
          right: `${c("Tools", "pen", 'data-wh title="Tab"')}${c("Options", "settings", "data-op")}${CP()}`,
          run(b, s, api) {
            const r = wheel.run(b, s, api),
              nm = () => ($(".nm6", s).innerHTML = `${esc(cur().name)}${ic("down")}`);
            P.D.redo = nm;
            nm();
            $("[data-nm]", s).onclick = (e) => rename(e.currentTarget);
            $("[data-wh]", s).onclick = () => P.D.A.wheel();
            $("[data-op]", s).onclick = () => brief(cur());
            const go = () => copy(cur(), $(".cv0", b));
            $("[data-ai]", s).onclick = go;
            keyC(b, go);
            return (a) => {
              r(a);
              nm();
            };
          },
        };
        const nv = P.V["Inside a note"],
          note = {
            ...nv,
            n: "In a note",
            mid: "",
            left: `<span class="a-m">The drawing in the text follows your pen</span>`,
            right: CP(1),
            run(b, s, api) {
              const r = nv.run(b, s, api);
              $("[data-ai1]", s).onclick = () => copy(LIB[0], $(".b4", b));
              keyC(b, () => copy(LIB[0], $(".b4", b)));
              return r;
            },
          };
        P.tabs(pg, bar, [draw, shelf, note]);
      },
    },
  ]);
})();
