/* Drawing: one small working drawing engine, dressed in five ways. Every stroke stays an object that can be picked, recoloured, moved and exported. */
(function () {
  const { ic, $, $$, clamp } = O,
    { esc, c } = P,
    E = X.E,
    NS = "http://www.w3.org/2000/svg",
    INK = [
      ["Paper", "#ece6db"],
      ["Ash", "#8f8b84"],
      ["Sand", "#c9b28a"],
      ["Rust", "#c9674b"],
      ["Moss", "#93a184"],
      ["Steel", "#8a9ab0"],
    ],
    W = [2, 4, 8, 16],
    TOOLS = [
      ["pick", "Select", "point", "V"],
      ["pen", "Pen", "pen", "P"],
      ["line", "Line", "line1", "L"],
      ["arrow", "Arrow", "shaft", "A"],
      ["box", "Box", "box", "B"],
      ["oval", "Oval", "oval", "O"],
      ["text", "Text", "type", "T"],
      ["erase", "Eraser", "erase", "E"],
    ];
  /* sample drawings, 1000 x 620 */
  const curve = (f, a, b, n = 60) =>
      [...Array(n + 1)].map((_, i) => {
        const x = a + ((b - a) * i) / n;
        return [x, f(x), 0.35 + 0.5 * Math.sin((i / n) * Math.PI)];
      }),
    bell = (m, s, h) => (x) => 500 - h * Math.exp(-((x - m) ** 2) / (2 * s * s)),
    wob = (l, k) => l.map(([x, y, p], i) => [x + (O.jitter(i, k) - 0.5) * 1.4, y + (O.jitter(i, k + 5) - 0.5) * 1.8, p]);
  const it = (t, layer, col, w, o) => ({ t, layer, col, w, ...o }),
    DOCS = [
      [
        "Sampling error",
        "Law of large numbers",
        () => [
          it("line", 1, 1, 2, {
            pts: [
              [110, 500],
              [900, 500],
            ],
          }),
          it("pen", 0, 1, 4, { pts: wob(curve(bell(500, 165, 170), 130, 880), 2) }),
          it("pen", 0, 0, 5, { pts: wob(curve(bell(500, 66, 350), 270, 730), 3) }),
          ...[
            [430, 474],
            [462, 481],
            [489, 470],
            [508, 483],
            [531, 472],
            [559, 480],
            [595, 476],
          ].map(([x, y], i) =>
            it("oval", 1, 2, 2, {
              pts: [
                [x - 6, y - 6],
                [x + 6, y + 6],
              ],
            }),
          ),
          it("line", 1, 2, 2, {
            pts: [
              [500, 128],
              [500, 530],
            ],
          }),
          it("arrow", 1, 3, 2, {
            pts: [
              [760, 210],
              [590, 270],
            ],
          }),
          it("text", 2, 3, 2, { pts: [[772, 206]], text: "many samples" }),
          it("arrow", 1, 1, 2, {
            pts: [
              [196, 300],
              [330, 398],
            ],
          }),
          it("text", 2, 1, 2, { pts: [[110, 286]], text: "few samples" }),
          it("text", 2, 2, 2, { pts: [[478, 562]], text: "mean" }),
        ],
      ],
      [
        "Two peaks",
        "Focus has a tide",
        () => [
          it("line", 1, 1, 2, {
            pts: [
              [100, 500],
              [910, 500],
            ],
          }),
          it("pen", 0, 0, 5, {
            pts: wob(
              curve((x) => 490 - 300 * Math.exp(-((x - 340) ** 2) / 9000) - 210 * Math.exp(-((x - 690) ** 2) / 7000), 120, 890, 90),
              5,
            ),
          }),
          it("text", 2, 2, 2, { pts: [[300, 150]], text: "10:30" }),
          it("text", 2, 2, 2, { pts: [[652, 240]], text: "17:20" }),
          it("box", 1, 3, 2, {
            pts: [
              [262, 180],
              [420, 500],
            ],
          }),
          it("text", 2, 3, 2, { pts: [[272, 546]], text: "protect this" }),
        ],
      ],
      [
        "Unit circle",
        "Statistics",
        () => [
          it("line", 1, 1, 2, {
            pts: [
              [200, 310],
              [800, 310],
            ],
          }),
          it("line", 1, 1, 2, {
            pts: [
              [500, 50],
              [500, 570],
            ],
          }),
          it("oval", 1, 0, 4, {
            pts: [
              [290, 100],
              [710, 520],
            ],
          }),
          it("arrow", 1, 2, 4, {
            pts: [
              [500, 310],
              [648, 161],
            ],
          }),
          it("line", 1, 3, 4, {
            pts: [
              [648, 161],
              [648, 310],
            ],
          }),
          it("text", 2, 2, 2, { pts: [[548, 212]], text: "1" }),
          it("text", 2, 3, 2, { pts: [[664, 246]], text: "sin a" }),
          it("text", 2, 1, 2, { pts: [[558, 346]], text: "cos a" }),
        ],
      ],
      [
        "The agent loop",
        "Rules for the agent",
        () =>
          [
            ["ask", 120, 240],
            ["look", 390, 240],
            ["propose", 660, 240],
          ]
            .flatMap(([t, x, y], i) => [
              it("box", 1, i === 2 ? 2 : 0, 4, {
                pts: [
                  [x, y],
                  [x + 190, y + 110],
                ],
              }),
              it("text", 2, i === 2 ? 2 : 0, 2, { pts: [[x + (i === 2 ? 38 : 62), y + 65]], text: t }),
            ])
            .concat([
              it("arrow", 1, 1, 2, {
                pts: [
                  [316, 295],
                  [384, 295],
                ],
              }),
              it("arrow", 1, 1, 2, {
                pts: [
                  [586, 295],
                  [654, 295],
                ],
              }),
              it("pen", 0, 3, 4, {
                pts: wob(
                  curve((x) => 366 + 130 * Math.sin(((x - 215) / 540) * Math.PI), 215, 755),
                  8,
                ),
              }),
              it("text", 2, 3, 2, { pts: [[410, 540]], text: "you decide" }),
            ]),
      ],
      [
        "Room by the window",
        "Life",
        () => [
          it("box", 1, 0, 4, {
            pts: [
              [180, 110],
              [820, 510],
            ],
          }),
          it("line", 1, 2, 8, {
            pts: [
              [380, 110],
              [620, 110],
            ],
          }),
          it("box", 1, 1, 4, {
            pts: [
              [400, 150],
              [600, 240],
            ],
          }),
          it("oval", 1, 1, 4, {
            pts: [
              [470, 262],
              [530, 322],
            ],
          }),
          it("box", 1, 1, 4, {
            pts: [
              [210, 350],
              [400, 480],
            ],
          }),
          it("text", 2, 1, 2, { pts: [[452, 205]], text: "desk" }),
          it("text", 2, 1, 2, { pts: [[274, 424]], text: "bed" }),
          it("pen", 0, 3, 4, {
            pts: wob(
              curve((x) => 440 - (x - 560) * 0.5 + 24 * Math.sin(x / 20), 560, 760),
              4,
            ),
          }),
        ],
      ],
      [
        "Grain study",
        "Grain and light",
        () =>
          [...Array(9)].flatMap((_, k) => [
            it("pen", 0, k % 3 ? 1 : 0, 2 + (k % 4) * 2, {
              pts: wob(
                curve((x) => 140 + k * 42 + 34 * Math.sin(x / (60 + k * 9) + k), 150, 850),
                k,
              ),
            }),
          ]),
      ],
    ];
  const outline = (pts, w) => {
    if (pts.length < 2) {
      const [x, y] = pts[0];
      return `M${x - w / 2} ${y}a${w / 2} ${w / 2} 0 1 0 ${w} 0a${w / 2} ${w / 2} 0 1 0 ${-w} 0Z`;
    }
    const L = [],
      R = [];
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)],
        b = pts[Math.min(pts.length - 1, i + 1)],
        d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        r = (w * (0.35 + (p[2] ?? 0.5))) / 2,
        nx = (-(b[1] - a[1]) / d) * r,
        ny = ((b[0] - a[0]) / d) * r;
      L.push([p[0] + nx, p[1] + ny]);
      R.push([p[0] - nx, p[1] - ny]);
    });
    const q = (l) =>
      l
        .map((p, i) =>
          i
            ? `Q${l[i - 1][0].toFixed(1)} ${l[i - 1][1].toFixed(1)} ${((l[i - 1][0] + p[0]) / 2).toFixed(1)} ${((l[i - 1][1] + p[1]) / 2).toFixed(1)}`
            : "",
        )
        .join("");
    R.reverse();
    return `M${L[0][0].toFixed(1)} ${L[0][1].toFixed(1)}${q(L)}L${R[0][0].toFixed(1)} ${R[0][1].toFixed(1)}${q(R)}Z`;
  };
  const shape = (o) => {
    const k = INK[o.col][1],
      [a, b = a] = o.pts,
      x = Math.min(a[0], b[0]),
      y = Math.min(a[1], b[1]),
      w = Math.abs(a[0] - b[0]),
      h = Math.abs(a[1] - b[1]),
      S = `fill="none" stroke="${k}" stroke-width="${o.w}" stroke-linecap="round" stroke-linejoin="round"`;
    if (o.t === "pen") return `<path d="${outline(o.pts, o.w)}" fill="${k}"/>`;
    if (o.t === "line") return `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" ${S}/>`;
    if (o.t === "arrow") {
      const d = Math.atan2(b[1] - a[1], b[0] - a[0]),
        l = 12 + o.w * 2;
      return `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}M${b[0] - Math.cos(d - 0.5) * l} ${b[1] - Math.sin(d - 0.5) * l}L${b[0]} ${b[1]}L${b[0] - Math.cos(d + 0.5) * l} ${b[1] - Math.sin(d + 0.5) * l}" ${S}/>`;
    }
    if (o.t === "box") return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" ${S}/>`;
    if (o.t === "oval") return `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w / 2}" ry="${h / 2}" ${S}/>`;
    return `<text x="${a[0]}" y="${a[1]}" fill="${k}" font-family="Outfit" font-size="${18 + o.w * 3}" font-weight="300">${esc(o.text || "")}</text>`;
  };
  const thumb = (l, on) =>
      `<svg viewBox="${on == null ? "70 40 860 560" : "0 0 1000 620"}" aria-hidden="true">${l
        .filter((o) => on == null || o.layer === on)
        .map(shape)
        .join("")}</svg>`,
    svgFile = (l) => `<svg xmlns="${NS}" viewBox="0 0 1000 620">${l.map(shape).join("")}</svg>`;
  const board = (el, doc, on) => {
    el.classList.add("bd0");
    el.innerHTML = `<svg class="cv0" role="application" aria-label="Drawing. Pick a tool, then draw." tabindex="0"><g class="vw0"></g><g class="tp0"></g></svg>`;
    const sv = $("svg", el),
      vw = $(".vw0", sv),
      tp = $(".tp0", sv);
    let n = 0;
    const A = {
      doc: doc.map((o) => ({ ...o, id: n++ })),
      tool: "pen",
      col: 0,
      w: 4,
      layer: 0,
      hide: new Set(),
      solo: null,
      sel: new Set(),
      x: 0,
      y: 0,
      z: 1,
      un: [],
      re: [],
    };
    const snap = () => JSON.stringify(A.doc),
      push = (b) => {
        A.un.push(b);
        A.un.length > 80 && A.un.shift();
        A.re = [];
      },
      chg = () => {
        draw();
        on && on(A);
      };
    const bb = (id) => {
        const e = vw.querySelector(`[data-o="${id}"]`);
        if (!e) return null;
        const b = e.getBBox();
        return b;
      },
      tr = () => {
        vw.setAttribute("transform", `translate(${A.x} ${A.y}) scale(${A.z})`);
        tp.setAttribute("transform", `translate(${A.x} ${A.y}) scale(${A.z})`);
      },
      draw = () => {
        tr();
        vw.innerHTML = [0, 1, 2]
          .map((l) =>
            A.hide.has(l)
              ? ""
              : `<g opacity="${A.solo != null && A.solo !== l ? 0.13 : 1}">${A.doc
                  .filter((o) => o.layer === l)
                  .map((o) => `<g data-o="${o.id}" class="ob0">${shape(o)}</g>`)
                  .join("")}</g>`,
          )
          .join("");
        mark();
      },
      mark = () => {
        tp.innerHTML = [...A.sel]
          .map((id) => {
            const b = bb(id);
            return b
              ? `<rect class="sl0" x="${b.x - 7}" y="${b.y - 7}" width="${b.width + 14}" height="${b.height + 14}" rx="5" vector-effect="non-scaling-stroke"/>`
              : "";
          })
          .join("");
      };
    const pt = (e) => {
        const r = sv.getBoundingClientRect();
        return [(e.clientX - r.left - A.x) / A.z, (e.clientY - r.top - A.y) / A.z, e.pointerType === "pen" ? e.pressure : 0.5];
      },
      live = (o) => {
        tp.innerHTML = shape(o);
      };
    let d = null,
      sp = 0;
    const hitAt = (e) => {
      for (const [dx, dy] of [
        [0, 0],
        [5, 0],
        [-5, 0],
        [0, 5],
        [0, -5],
        [8, 8],
        [-8, -8],
      ]) {
        const h = document.elementFromPoint(e.clientX + dx, e.clientY + dy)?.closest?.(".ob0");
        if (h && vw.contains(h)) return +h.dataset.o;
      }
      return null;
    };
    sv.onpointerdown = (e) => {
      if (e.button === 2) return;
      e.preventDefault();
      sv.focus({ preventScroll: true });
      sv.setPointerCapture(e.pointerId);
      const p = pt(e),
        b = snap();
      if (e.button === 1 || sp) return (d = { m: "pan", x: e.clientX - A.x, y: e.clientY - A.y });
      if (A.tool === "pick") {
        const h = hitAt(e);
        if (h == null) {
          if (!e.shiftKey) A.sel.clear();
          d = { m: "box", p };
        } else {
          if (e.shiftKey) A.sel.has(h) ? A.sel.delete(h) : A.sel.add(h);
          else if (!A.sel.has(h)) A.sel = new Set([h]);
          d = { m: "move", p, b, o: A.doc.filter((o) => A.sel.has(o.id)).map((o) => [o, o.pts.map((q) => [...q])]) };
        }
        mark();
        return on && on(A);
      }
      if (A.tool === "erase") {
        d = { m: "erase", b };
        const h = hitAt(e);
        if (h != null) {
          A.doc = A.doc.filter((o) => o.id !== h);
          draw();
        }
        return;
      }
      if (A.tool === "text") {
        d = null;
        const t = E("input", "tx0", el);
        t.style.left = e.clientX - el.getBoundingClientRect().left + "px";
        t.style.top = e.clientY - el.getBoundingClientRect().top - 24 + "px";
        t.style.color = INK[A.col][1];
        t.setAttribute("aria-label", "Text on the drawing");
        setTimeout(() => t.focus());
        let k = 0;
        const end = () => {
          if (k++) return;
          const v = t.value.trim();
          t.remove();
          if (v) {
            push(b);
            A.doc.push({ id: n++, t: "text", layer: 2, col: A.col, w: A.w, pts: [p], text: v });
            chg();
          }
        };
        t.onblur = end;
        t.onkeydown = (q) => {
          q.stopPropagation();
          if (q.key === "Enter") end();
          if (q.key === "Escape") {
            t.value = "";
            end();
          }
        };
        return;
      }
      d = { m: "draw", b, o: { id: n++, t: A.tool, layer: A.tool === "pen" ? A.layer : Math.max(A.layer, 1), col: A.col, w: A.w, pts: [p] }, v: 0.5 };
      live(d.o);
    };
    sv.onpointermove = (e) => {
      if (!d) return;
      if (d.m === "pan") {
        A.x = e.clientX - d.x;
        A.y = e.clientY - d.y;
        return tr();
      }
      if (d.m === "erase") {
        const h = hitAt(e);
        if (h != null) {
          A.doc = A.doc.filter((o) => o.id !== h);
          draw();
        }
        return;
      }
      const p = pt(e);
      if (d.m === "move") {
        d.mv = 1;
        d.o.forEach(([o, q]) => {
          o.pts = q.map((k) => [k[0] + p[0] - d.p[0], k[1] + p[1] - d.p[1], k[2]]);
        });
        return draw();
      }
      if (d.m === "box") {
        const [x, y] = [Math.min(p[0], d.p[0]), Math.min(p[1], d.p[1])],
          w = Math.abs(p[0] - d.p[0]),
          h = Math.abs(p[1] - d.p[1]);
        A.sel = new Set(
          A.doc
            .filter((o) => !A.hide.has(o.layer))
            .filter((o) => {
              const b = bb(o.id);
              return b && b.x < x + w && b.x + b.width > x && b.y < y + h && b.y + b.height > y;
            })
            .map((o) => o.id),
        );
        mark();
        tp.insertAdjacentHTML("beforeend", `<rect class="mq0" x="${x}" y="${y}" width="${w}" height="${h}" vector-effect="non-scaling-stroke"/>`);
        return;
      }
      const o = d.o;
      if (o.t === "pen") {
        (e.getCoalescedEvents?.() || [e]).forEach((q) => {
          const k = pt(q),
            l = o.pts.at(-1),
            s = Math.hypot(k[0] - l[0], k[1] - l[1]);
          if (s < 1.6) return;
          if (q.pointerType !== "pen") {
            d.v += (clamp(0.95 - s / 42, 0.2, 0.95) - d.v) * 0.25;
            k[2] = d.v;
          }
          o.pts.push([l[0] + (k[0] - l[0]) * 0.75, l[1] + (k[1] - l[1]) * 0.75, k[2]]);
        });
      } else {
        let q = p;
        if (e.shiftKey) {
          const a = o.pts[0],
            dx = p[0] - a[0],
            dy = p[1] - a[1];
          if (o.t === "box" || o.t === "oval") {
            const s = Math.max(Math.abs(dx), Math.abs(dy));
            q = [a[0] + Math.sign(dx) * s, a[1] + Math.sign(dy) * s];
          } else {
            const an = Math.round(Math.atan2(dy, dx) / (Math.PI / 12)) * (Math.PI / 12),
              s = Math.hypot(dx, dy);
            q = [a[0] + Math.cos(an) * s, a[1] + Math.sin(an) * s];
          }
        }
        o.pts[1] = q;
      }
      live(o);
    };
    sv.onpointerup = sv.onpointercancel = () => {
      if (!d) return;
      const k = d;
      d = null;
      tp.innerHTML = "";
      if (k.m === "draw" && (k.o.t === "pen" || k.o.pts.length > 1)) {
        push(k.b);
        A.doc.push(k.o);
        chg();
      } else if (k.m === "move" && k.mv) {
        push(k.b);
        chg();
      } else if (k.m === "erase" && k.b !== snap()) {
        push(k.b);
        chg();
      } else {
        draw();
        on && on(A);
      }
    };
    sv.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        if (!e.ctrlKey && Math.abs(e.deltaX) > 0) {
          A.x -= e.deltaX;
          A.y -= e.deltaY;
          return tr();
        }
        const r = sv.getBoundingClientRect(),
          k = clamp(A.z * Math.exp(-e.deltaY * 0.0014), 0.2, 6),
          f = k / A.z,
          mx = e.clientX - r.left,
          my = e.clientY - r.top;
        A.x = mx - (mx - A.x) * f;
        A.y = my - (my - A.y) * f;
        A.z = k;
        tr();
        on && on(A);
      },
      { passive: false },
    );
    sv.oncontextmenu = (e) => e.preventDefault();
    Object.assign(A, {
      el,
      sv,
      draw,
      thumb: () => thumb(A.doc),
      fit: (pad = 0.9) => {
        const w = el.clientWidth,
          h = el.clientHeight;
        A.z = Math.min(w / 1000, h / 620) * pad;
        A.x = (w - 1000 * A.z) / 2;
        A.y = (h - 620 * A.z) / 2;
        tr();
        on && on(A);
      },
      undo: () => {
        if (!A.un.length) return;
        A.re.push(snap());
        A.doc = JSON.parse(A.un.pop());
        A.sel.clear();
        chg();
      },
      redo: () => {
        if (!A.re.length) return;
        A.un.push(snap());
        A.doc = JSON.parse(A.re.pop());
        A.sel.clear();
        chg();
      },
      del: () => {
        if (!A.sel.size) return;
        push(snap());
        A.doc = A.doc.filter((o) => !A.sel.has(o.id));
        A.sel.clear();
        chg();
      },
      paint: (i) => {
        A.col = i;
        if (A.sel.size) {
          push(snap());
          A.doc.forEach((o) => A.sel.has(o.id) && (o.col = i));
          draw();
        }
        on && on(A);
      },
      wide: (v) => {
        A.w = v;
        if (A.sel.size) {
          push(snap());
          A.doc.forEach((o) => A.sel.has(o.id) && (o.w = v));
          draw();
        }
        on && on(A);
      },
      set: (t) => {
        A.tool = t;
        if (t !== "pick") A.sel.clear();
        sv.dataset.tool = t;
        mark();
        on && on(A);
      },
      load: (l) => {
        A.doc = l.map((o) => ({ ...o, id: n++ }));
        A.un = [];
        A.re = [];
        A.sel.clear();
        chg();
      },
      save: () => {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([svgFile(A.doc)], { type: "image/svg+xml" }));
        a.download = "drawing.svg";
        a.click();
        P.undo("Saved drawing.svg", null);
      },
      pt,
    });
    addEventListener("keydown", (e) => {
      if (/INPUT|TEXTAREA/.test(e.target.tagName) || e.target.isContentEditable || !el.offsetParent) return;
      if (e.key === " " && (e.target === sv || e.target === document.body)) {
        sp = 1;
        sv.style.cursor = "grab";
        return e.preventDefault();
      }
      if (e.ctrlKey || e.metaKey) {
        if (e.key === "z") {
          e.preventDefault();
          e.shiftKey ? A.redo() : A.undo();
        }
        if (e.key === "y") {
          e.preventDefault();
          A.redo();
        }
        if (e.key === "a" && A.tool === "pick") {
          e.preventDefault();
          A.sel = new Set(A.doc.map((o) => o.id));
          mark();
          on && on(A);
        }
        return;
      }
      if (e.altKey) return;
      const t = TOOLS.find((q) => q[3] === e.key.toUpperCase());
      if (t) return A.set(t[0]);
      if (e.key === "Delete" || e.key === "Backspace") A.del();
      const mv = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[e.key];
      if (mv && A.sel.size && e.target === sv) {
        e.preventDefault();
        push(snap());
        A.doc.forEach((o) => A.sel.has(o.id) && (o.pts = o.pts.map((p) => [p[0] + mv[0], p[1] + mv[1], p[2]])));
        draw();
      }
    });
    addEventListener("keyup", (e) => {
      if (e.key === " ") {
        sp = 0;
        sv.style.cursor = "";
      }
    });
    A.set("pen");
    draw();
    return A;
  };
  const CSS = `.bd0{position:absolute;inset:0;overflow:hidden} .cv0{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair;outline:0} .cv0[data-tool=pick]{cursor:default} .cv0[data-tool=text]{cursor:text} .cv0[data-tool=pick] .ob0{cursor:move} .cv0[data-tool=erase] .ob0:hover{opacity:.3} .sl0{fill:rgba(236,230,219,.05);stroke:#ece6db;stroke-width:1.5;stroke-dasharray:4 4;pointer-events:none} .mq0{fill:rgba(236,230,219,.06);stroke:#ece6db80;stroke-width:1;pointer-events:none} .tx0{position:absolute;font-size:26px;font-weight:300;min-width:200px;border-bottom:1px dashed currentColor;z-index:3} .in0{position:relative;width:44px;height:44px;display:grid;place-items:center;border-radius:10px;flex:none} .in0::before{content:"";width:20px;height:20px;border-radius:50%;background:var(--k);transition:.25s var(--e);box-shadow:0 2px 6px #0008} .in0:hover{background:rgba(var(--warm),.07)} .in0[aria-pressed=true]::before{width:26px;height:26px;box-shadow:0 0 0 3px #232427,0 0 0 4.5px var(--k)} .wd0{width:44px;height:44px;display:grid;place-items:center;border-radius:10px;flex:none} .wd0 i{width:22px;border-radius:9px;background:var(--mu)} .wd0:hover i{background:#fff} .wd0[aria-pressed=true]{background:rgba(var(--warm),.12)} .wd0[aria-pressed=true] i{background:#fff} .tl0{width:46px;height:46px;border-radius:11px;display:grid;place-items:center;color:var(--tx);flex:none;position:relative} .tl0 svg{width:21px;height:21px} .tl0:hover{background:rgba(var(--warm),.08);color:#fff} .tl0[aria-pressed=true]{background:var(--pp);color:#1b1a18} .sp0{width:1px;height:26px;background:rgba(var(--warm),.14);flex:none;margin:0 4px} `;
  const tools = (l = TOOLS) =>
      l.map(([k, n, i, h]) => `<button class="tl0" data-tl="${k}" aria-label="${n}" title="${n}, ${h}">${ic(i)}</button>`).join(""),
    inks = () => INK.map(([n, k], i) => `<button class="in0" data-k="${i}" style="--k:${k}" aria-label="${n}" title="${n}"></button>`).join(""),
    wides = () =>
      W.map(
        (w, i) =>
          `<button class="wd0" data-w="${w}" aria-label="${["Fine", "Normal", "Bold", "Very bold"][i]} line"><i style="height:${Math.max(1.5, w * 0.7)}px"></i></button>`,
      ).join(""),
    hist = `<button class="tl0" data-u aria-label="Undo" title="Undo, Ctrl Z">${ic("undo")}</button><button class="tl0" data-r aria-label="Redo" title="Redo, Ctrl Y">${ic("redo")}</button>`;
  const bind = (r, get) => {
      r.addEventListener("click", (e) => {
        const b = e.target.closest("[data-tl],[data-k],[data-w],[data-u],[data-r],[data-sv]"),
          A = get();
        if (!b || !A) return;
        const s = b.dataset;
        if (s.tl) A.set(s.tl);
        else if (s.k) A.paint(+s.k);
        else if (s.w) A.wide(+s.w);
        else if ("u" in s) A.undo();
        else if ("r" in s) A.redo();
        else A.save();
      });
    },
    paintUI = (r, A) => {
      $$("[data-tl]", r).forEach((b) => b.setAttribute("aria-pressed", b.dataset.tl === A.tool));
      $$("[data-k]", r).forEach((b) => b.setAttribute("aria-pressed", +b.dataset.k === A.col));
      $$("[data-w]", r).forEach((b) => b.setAttribute("aria-pressed", +b.dataset.w === A.w));
      $$("[data-u]", r).forEach((b) => (b.style.opacity = A.un.length ? 1 : 0.3));
      $$("[data-r]", r).forEach((b) => (b.style.opacity = A.re.length ? 1 : 0.3));
    };
  /* a small bar that stands over the selection */
  const over = (pg, host) => {
    const b = E(
      "div",
      "ov0 a-sm",
      pg,
      `${INK.map(([n, k], i) => `<button class="in0" data-oc="${i}" style="--k:${k}" aria-label="Make it ${n.toLowerCase()}"></button>`).join("")}<i class="sp0"></i><button class="tl0" data-cp aria-label="Copy">${ic("copy")}</button><button class="tl0" data-dl aria-label="Delete">${ic("trash")}</button>`,
    );
    b.style.cssText = "position:absolute;z-index:8;display:none;align-items:center;padding:5px;transform:translate(-50%,-100%)";
    let A;
    b.onclick = (e) => {
      const k = e.target.closest("button");
      if (!k) return;
      if (k.dataset.oc) A.paint(+k.dataset.oc);
      else if ("dl" in k.dataset) A.del();
      else {
        const l = A.doc.filter((o) => A.sel.has(o.id));
        A.un.push(JSON.stringify(A.doc));
        const m = Math.max(...A.doc.map((o) => o.id));
        A.sel = new Set();
        l.forEach((o, i) => {
          const q = { ...o, id: m + 1 + i, pts: o.pts.map((p) => [p[0] + 24, p[1] + 24, p[2]]) };
          A.doc.push(q);
          A.sel.add(q.id);
        });
        A.draw();
        at(A);
      }
    };
    const at = (a) => {
      A = a;
      const l = $$(".sl0", a.sv);
      if (!l.length) return (b.style.display = "none");
      b.style.display = "flex";
      const R = l.map((q) => q.getBoundingClientRect()),
        z = pg.getBoundingClientRect(),
        h = host().getBoundingClientRect(),
        x = (Math.min(...R.map((r) => r.left)) + Math.max(...R.map((r) => r.right))) / 2 - z.left,
        y = Math.min(...R.map((r) => r.top)) - z.top - 10;
      b.style.left = clamp(x, h.left - z.left + 215, h.right - z.left - 215) + "px";
      b.style.top = Math.max(y, h.top - z.top + 66) + "px";
    };
    return at;
  };
  /* the shelf of saved drawings, shared by every view */
  const LIB = DOCS.map(([name, note, f], i) => ({ id: i, name, note, doc: f(), ago: [3, 6, 12, 0, 9, 20][i] ?? 2, keep: i === 3 }));
  P.D = { board, over, bind, paintUI, tools, inks, wides, hist, INK, W, TOOLS, shape, thumb, CSS, LIB, cur: Math.min(3, LIB.length - 1), A: null };
  P.keep("drawing", [
    {
      name: "Inside a note",
      why: "Thinking in words and lines at once. The drawing lives in the text, and the text lives on in the drawing.",
      mid: `<span class="a-m">Law of large numbers</span>`,
      tip: "Draw on the right and the small copy in the text follows. Click a word in bold to point at its part of the drawing.",
      css: `${CSS} .nt4{position:absolute;left:24px;top:4px;bottom:20px;width:42%;padding:38px 48px 20px} .fg4{display:block;width:100%;margin:22px 0;border-radius:12px;background:#151618;box-shadow:inset 2px 3px 10px #0009;position:relative;aspect-ratio:1000/560;overflow:hidden;text-align:left} .fg4 svg{width:100%;height:100%} .cp4{font-size:15px;color:var(--mu)} .b4{position:absolute;left:calc(42% + 38px);right:24px;top:4px;bottom:20px;border-radius:14px;background-color:#18191b;background-image:radial-gradient(rgba(var(--warm),.13) 1px,#0000 1.4px);background-size:26px 26px;box-shadow:inset 3px 5px 18px #0009;overflow:hidden} .t4{position:absolute;left:14px;top:14px;right:14px;display:flex;gap:2px;z-index:4;align-items:center} .k4{position:absolute;left:14px;bottom:12px;display:flex;z-index:4;align-items:center} .hl4{color:#fff;border-bottom:1.5px solid var(--k);font-size:inherit;display:inline;line-height:1.2}`,
      html: () =>
        `<article class="nt4 a-sl a-sc"><h1 class="a-h">Law of large numbers</h1><div class="a-tx" style="margin-top:20px"><p>The mean of many samples settles. One day of data says nothing, a month says a lot.</p><p>With <button class="hl4" data-hl="1" style="--k:#8f8b84">few samples</button> the curve is wide. With <button class="hl4" data-hl="3" style="--k:#c9674b">many samples</button> it stands close to the <button class="hl4" data-hl="2" style="--k:#c9b28a">mean</button>.</p></div><button class="fg4" aria-label="Fit the drawing on the right"></button><p class="cp4">Sampling error. Kept as SVG, so it stays sharp and can be edited.</p></article><section class="b4"><div class="bb4"></div><div class="t4">${tools()}<span class="a-g"></span>${hist}</div><div class="k4">${inks()}<i class="sp0"></i>${wides()}</div></section>`,
      run(pg) {
        const at = over(pg, () => $(".b4", pg)),
          ui = (a) => {
            LIB[0].doc = a.doc;
            paintUI(pg, a);
            at(a);
            $(".fg4", pg).innerHTML = thumb(a.doc);
          };
        const A = board($(".bb4", pg), LIB[0].doc, ui);
        P.D.note = A;
        bind(pg, () => A);
        ui(A);
        requestAnimationFrame(() => A.fit(0.9));
        $(".fg4", pg).onclick = () => A.fit(0.9);
        $$("[data-hl]", pg).forEach(
          (b) =>
            (b.onclick = () => {
              A.set("pick");
              A.sel = new Set(A.doc.filter((o) => o.col === +b.dataset.hl).map((o) => o.id));
              A.draw();
              ui(A);
            }),
        );
        return () => {
          A.load(LIB[0].doc);
          A.fit(0.9);
        };
      },
    },
    {
      name: "Wheel at the pen",
      why: "No bars at all. Hold the right button, or press Tab, and the tools open in a ring around your hand.",
      mid: `<span class="a-m nm5"></span>`,
      tip: "Hold the right mouse button, move to a tool, let go. Tab opens the same ring for the keyboard.",
      css: `${CSS} .wh5{position:absolute;width:0;height:0;z-index:9;display:none} .wh5.on{display:block} .wh5 .bg5{position:absolute;left:-172px;top:-172px;width:344px;height:344px;border-radius:50%;background:#1d1e21f7;box-shadow:0 26px 60px #000b,inset 0 1px 0 rgba(var(--warm),.2);animation:wh5 .28s var(--e)} @keyframes wh5{from{transform:scale(.6);opacity:0}} .wh5 button{position:absolute;left:0;top:0;translate:-50% -50%;animation:wh5b .3s both var(--e)} @keyframes wh5b{from{opacity:0;left:0;top:0}} .wh5 .tl0[aria-pressed=true]:not(.hv){background:none;color:#fff;box-shadow:inset 0 0 0 1.5px var(--pp)} .wh5 .hv{background:var(--pp);color:#1b1a18} .wh5 .in0.hv{background:rgba(var(--warm),.2)} .wh5 b{position:absolute;translate:-50% -50%;font-weight:400;color:#fff;font-size:15px;white-space:nowrap;text-align:center} .ct5{position:absolute;left:24px;bottom:22px;display:flex;gap:6px;z-index:5} .cu5{position:absolute;right:30px;bottom:30px;display:flex;align-items:center;gap:12px;color:var(--mu);font-size:15.5px;z-index:5} .cu5 i{width:26px;border-radius:9px}`,
      html: () =>
        `<div class="b5"></div><div class="wh5" role="menu" aria-label="Tools"></div><div class="ct5">${hist}${c("Export SVG", "down2", "data-sv")}</div><div class="cu5"></div>`,
      run(pg, bar) {
        const at = over(pg, () => $(".b5", pg)),
          ui = (a) => {
            paintUI(pg, a);
            at(a);
            const t = TOOLS.find((q) => q[0] === a.tool);
            const q = LIB[P.D.cur];
            if (a.own === q) q.doc = a.doc;
            const nm = $(".nm5", bar);
            if (nm) nm.textContent = q.name;
            P.D.ui && P.D.ui(a);
            $(".cu5", pg).innerHTML =
              `${t[1]}, ${INK[a.col][0].toLowerCase()}<i style="height:${Math.max(2, a.w)}px;background:${INK[a.col][1]}"></i>`;
          };
        const A = board($(".b5", pg), LIB[P.D.cur].doc, ui),
          wh = $(".wh5", pg);
        P.D.A = A;
        A.own = LIB[P.D.cur];
        A.show = (i) => {
          P.D.cur = i;
          A.own = null;
          A.load(LIB[i].doc);
          A.own = LIB[i];
          A.fit(0.88);
        };
        bind($(".ct5", pg), () => A);
        ui(A);
        requestAnimationFrame(() => A.fit(0.88));
        let on = 0,
          px = 0,
          py = 0,
          hv = null,
          kb = 0;
        const IT = [
          ...TOOLS.map((t, i) => ({
            a: -90 + i * 45,
            r: 142,
            h: `<button class="tl0" role="menuitem" data-tl="${t[0]}" aria-label="${t[1]}">${ic(t[2])}</button>`,
            n: t[1],
            f: () => A.set(t[0]),
          })),
          ...INK.map(([n, k], i) => ({
            a: -90 + i * 60,
            r: 84,
            h: `<button class="in0" role="menuitem" data-k="${i}" style="--k:${k}" aria-label="${n}"></button>`,
            n,
            f: () => A.paint(i),
          })),
        ];
        const open = (x, y) => {
            on = 1;
            hv = null;
            px = clamp(x, 180, pg.clientWidth - 180);
            py = clamp(y, 176, pg.clientHeight - 176);
            wh.style.left = px + "px";
            wh.style.top = py + "px";
            wh.classList.add("on");
            wh.innerHTML = `<i class="bg5"></i>${IT.map((o) => o.h).join("")}<b></b>`;
            $$("button", wh).forEach((b, i) => {
              const o = IT[i],
                a = (o.a * Math.PI) / 180;
              b.style.left = Math.cos(a) * o.r + "px";
              b.style.top = Math.sin(a) * o.r + "px";
              b.style.animationDelay = i * 12 + "ms";
              b.onclick = (e) => {
                e.stopPropagation();
                o.f();
                shut();
              };
              b.onfocus = () => set(i);
            });
            paintUI(wh, A);
            set(null);
          },
          set = (i) => {
            hv = i;
            $$("button", wh).forEach((b, k) => b.classList.toggle("hv", k === i));
            $("b", wh).textContent = i == null ? "" : IT[i].n;
          },
          shut = () => {
            on = 0;
            wh.classList.remove("on");
            if (kb) A.sv.focus();
            kb = 0;
          },
          at2 = (e) => {
            const r = pg.getBoundingClientRect(),
              dx = e.clientX - r.left - px,
              dy = e.clientY - r.top - py,
              d = Math.hypot(dx, dy);
            if (d < 44) return set(null);
            const l = d > 113 ? [0, 8] : [8, 14],
              a = (Math.atan2(dy, dx) * 180) / Math.PI;
            let b = null,
              m = 999;
            for (let i = l[0]; i < l[1]; i++) {
              const q = Math.abs(((a - IT[i].a + 540) % 360) - 180);
              if (q < m) {
                m = q;
                b = i;
              }
            }
            set(b);
          };
        const B = $(".b5", pg);
        B.addEventListener("pointerdown", (e) => {
          if (e.button !== 2) return;
          const r = pg.getBoundingClientRect();
          open(e.clientX - r.left, e.clientY - r.top);
          const up = (q) => {
            removeEventListener("pointermove", at2);
            removeEventListener("pointerup", up);
            if (hv != null) {
              IT[hv].f();
              shut();
            }
          };
          addEventListener("pointermove", at2);
          addEventListener("pointerup", up);
        });
        addEventListener("pointerdown", (e) => {
          if (on && e.button === 0 && !wh.contains(e.target)) shut();
        });
        addEventListener("contextmenu", (e) => pg.contains(e.target) && e.preventDefault());
        addEventListener(
          "keydown",
          (e) => {
            if (e.key === "Tab" && !on && e.target === A.sv) {
              e.preventDefault();
              kb = 1;
              open(pg.clientWidth / 2, pg.clientHeight / 2);
              $("button", wh).focus();
            } else if (on && e.key === "Escape") shut();
            else if (on && /Arrow/.test(e.key)) {
              e.preventDefault();
              e.stopPropagation();
              const i = hv ?? 0,
                ou = i < 8,
                v = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
              const j = v ? (ou ? (i + v + 8) % 8 : 8 + ((i - 8 + v + 6) % 6)) : ou ? 8 : 0;
              $$("button", wh)[j].focus();
            }
          },
          true,
        );
        A.wheel = () => {
          kb = 1;
          open(pg.clientWidth / 2, pg.clientHeight / 2);
        };
        return (a) => {
          if (a != null) A.show(a);
        };
      },
    },
  ]);
})();
