/* Derived from handoffs/app/reference/shared/app.js by make.cjs. Do not edit. */
/* Page kit: approved components from the handoff become usable parts, plus the few things every page needs. */
(function () {
  const { $, $$, ic, clamp, mix, clock, dur, eur } = O,
    R = K.R,
    E = X.E,
    TAU = Math.PI * 2,
    P = (window.P = {});
  P.PAGES = [
    ["quicknote", "QN", "Quicknote", "inbox"],
    ["tasking", "TK", "Tasking", "tasks"],
    ["rings", "RG", "Rings", "rings"],
    ["calendar", "CA", "Calendar", "calendar"],
    ["notes", "ZK", "Zettelkasten", "notes"],
    ["graph", "KG", "Knowledge graph", "graph"],
    ["drawing", "DR", "Drawing", "draw"],
    ["agent", "AG", "Agent", "ai"],
    ["projects", "PR", "Projects and goals", "target"],
    ["money", "MO", "Money", "money"],
    ["review", "RV", "Review", "review"],
    ["settings", "SE", "Settings", "settings"],
  ];
  /* approved components by ID. Their files call X.set, which now only remembers them */
  const reg = {},
    sty = new Set(),
    IDS = X.IDS;
  X.set = ({ file }, l) => l.forEach((it, k) => (reg[IDS[file][k]] = it));
  P.use = (id, el) => {
    const [, , css, html, fn] = reg[id];
    if (css && !sty.has(id)) {
      sty.add(id);
      E("style", "", document.head, `.${id} { ${css} }`);
    }
    el.classList.add("v", id);
    el.style.setProperty("--hh", "100%");
    el.innerHTML = typeof html === "function" ? html(id) : html || "";
    fn && fn(el, id);
    return el;
  };
  P.esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  P.g = (kind, v = 1, { n = 1, e = 0, b = 0.7, p = "", cls = "", st = "", s = 0 } = {}) =>
    `<i data-g="${kind}" data-v="${v}" data-n="${n}" data-b="${b}" ${e ? "data-e" : ""} ${p !== "" ? `data-p="${p}"` : ""} data-s="${s}" class="${cls}" style="${st}"></i>`;
  P.c = (label, icon, attr = "", cls = "") =>
    `<button class="a-c ${cls} ${label ? "" : "ic"}" ${attr}>${icon ? ic(icon) : ""}${label || ""}</button>`;
  P.b = Z.b;
  /* One canvas over a whole area. Every element with data-g gets its share of the grains, and they travel when the elements change. */
  const shape = (P.shape = {
    fill: (o, l, a, b, c, i) => {
      const tr = i % 7 === 0;
      o.x = l.x + a * l.w * (tr ? 1 : l.v);
      o.y = l.y + l.h / 2 + (b - 0.5) * (tr ? 1.4 : l.h);
      o.b = tr ? 0.24 : l.b * (0.6 + 0.4 * c);
    },
    vess: (o, l, a, b, c, i, t) => {
      const top = l.y + l.h * (1 - l.v) + Math.sin(a * 7 + t * 1.3 + l.s) * 2;
      o.x = l.x + a * l.w;
      o.y = i % 6 === 0 ? top + c * 1.6 : mix(top, l.y + l.h, b);
      o.b = i % 6 === 0 ? 0.95 : l.b * (0.3 + 0.4 * c);
    },
    dust: (o, l, a, b, c) => {
      o.x = l.x + l.w / 2 + (a - 0.5) * l.w * l.v;
      o.y = l.y + l.h - b ** 2 * l.h;
      o.b = l.b * (0.5 + 0.5 * c);
    },
    blob: (o, l, a, b, c) => {
      const r = Math.min(l.w, l.h) * 0.5 * Math.sqrt(l.v) * Math.sqrt(b) * (c > 0.9 ? 1.25 : 1);
      o.x = l.x + l.w / 2 + Math.cos(a * TAU) * r;
      o.y = l.y + l.h / 2 + Math.sin(a * TAU) * r;
      o.b = l.b * (1.1 - b * 0.7);
    },
    ring: (o, l, a, b, c, i) => {
      const r = Math.min(l.w, l.h) / 2,
        tr = i % 5 === 0,
        an = a * TAU * (tr ? 1 : l.v) - TAU / 4,
        q = r * (tr ? 0.95 : 0.88 + b * 0.12);
      o.x = l.x + l.w / 2 + Math.cos(an) * q;
      o.y = l.y + l.h / 2 + Math.sin(an) * q;
      o.b = tr ? 0.2 : l.b * (0.6 + 0.4 * c);
    },
    wave: (o, l, a, b, c, i, t) => {
      o.x = l.x + a * l.w;
      const e = Math.sin(a * Math.PI);
      o.y =
        l.y +
        l.h / 2 +
        (Math.sin(a * 9 + t * 1.5 + l.s) * 0.5 + Math.sin(a * 23 - t * 2.1) * 0.22) * l.h * 0.5 * l.v * e +
        (b - 0.5) * l.h * 0.3 * l.v * e * c;
      o.b = l.b * (0.35 + 0.65 * e) * (1 - Math.abs(b - 0.5));
    },
    path: (o, l, a, b, c, i) => {
      const n = l.p.length - 1,
        u = a * n,
        k = Math.min(n - 1, u | 0),
        y = mix(l.p[k], l.p[k + 1], u - k),
        ln = i % 5 < 2;
      o.x = l.x + a * l.w;
      o.y = l.y + l.h - y * l.h * (ln ? 1 : b) + (ln ? (b - 0.5) * 1.6 : 0);
      o.b = ln ? 0.95 : l.b * 0.45 * c;
    },
    bars: (o, l, a, b, c) => {
      if (!l.p) {
        o.b = 0;
        return;
      }
      const n = l.p.length,
        k = Math.floor(a * n),
        u = a * n - k,
        v = l.p[k];
      o.x = l.x + ((k + 0.14 + u * 0.72) / n) * l.w;
      o.y = l.y + l.h - b * Math.max(0.03, v) * l.h;
      o.b = l.b * (b > 0.9 ? 1.4 : 0.4 + 0.45 * c);
      if (l.e && k === l.v) o.e = 1;
      else o.e = 0;
    },
    line: (o, l, a, b) => {
      o.x = l.x + a * l.w;
      o.y = l.y + l.h / 2 + (b - 0.5) * 2;
      o.b = l.b;
    },
    tick: (o, l, a, b, c, i) => {
      [o.x, o.y] = Z.tick(i, l.x + l.w / 2, l.y + l.h / 2, Math.min(l.w, l.h) * 0.36);
      o.b = l.v ? 1 : 0;
    },
    link: (o, l, a, b) => {
      const m = 1 - a,
        k = l.k;
      o.x = m * m * m * k[0] + 3 * m * m * a * k[2] + 3 * m * a * a * k[4] + a * a * a * k[6] + (b - 0.5) * l.w;
      o.y = m * m * m * k[1] + 3 * m * m * a * k[3] + 3 * m * a * a * k[5] + a * a * a * k[7] + (b - 0.5) * l.w;
      o.b = l.b;
    },
  });
  /* links: () => [[elA, elB, width, light, ember, "v" for vertical], ...] */
  P.live = (root, n = 4200, { k = 6, links, part = 24, top = 1 } = {}) => {
    let L = [],
      own = new Int16Array(n),
      sig = "",
      f = 0;
    const scan = () => {
      const q = root.getBoundingClientRect();
      L = $$("[data-g]", root)
        .filter((e) => e.offsetParent && getComputedStyle(e).visibility !== "hidden")
        .map((e) => {
          const r = e.getBoundingClientRect(),
            d = e.dataset,
            sc = e.closest(".a-sc"),
            s = sc && root.contains(sc) && sc !== root ? sc.getBoundingClientRect() : q;
          return {
            x: r.left - q.left,
            y: r.top - q.top,
            w: r.width,
            h: r.height,
            g: d.g,
            v: +d.v,
            n: +d.n || 1,
            b: +d.b,
            e: "e" in d,
            s: +d.s,
            p: d.p ? d.p.split(",").map(Number) : null,
            y0: s.top - q.top,
            y1: s.bottom - q.top,
            x0: s.left - q.left,
            x1: s.right - q.left,
          };
        });
      if (links)
        links().forEach(([a, b, w = 2, li = 0.5, e = 0, vert]) => {
          if (!a || !b || !a.offsetParent || !b.offsetParent) return;
          const p = a.getBoundingClientRect(),
            r = b.getBoundingClientRect(),
            x0 = vert ? p.left + p.width / 2 : p.right,
            y0 = vert ? p.bottom : p.top + p.height / 2,
            x1 = vert ? r.left + r.width / 2 : r.left,
            y1 = vert ? r.top : r.top + r.height / 2,
            d = (vert ? y1 - y0 : x1 - x0) * 0.5;
          L.push({
            g: "link",
            n: 0.5 + Math.hypot(x1 - x0, y1 - y0) / 260 + w / 12,
            w,
            b: li,
            e,
            k: (vert ? [x0, y0, x0, y0 + d, x1, y1 - d, x1, y1] : [x0, y0, x0 + d, y0, x1 - d, y1, x1, y1]).map(
              (v, i) => v - (i % 2 ? q.top : q.left),
            ),
          });
        });
      const g = L.map((l) => l.g + l.n).join();
      if (g !== sig) {
        sig = g;
        const sum = L.reduce((a, l) => a + l.n, 0) || 1;
        for (let i = 0; i < n; i++) {
          let q = R(i, 41) * sum,
            j = 0;
          while (j < L.length - 1 && (q -= L[j].n) > 0) j++;
          own[i] = j;
        }
      }
    };
    const z = Z.g(root, n, (i, w, h) => [w / 2, h / 2, 0], {
      k,
      part,
      drift: 0.35,
      pre: () => {
        if (f++ % 5 === 0 || O.reduced) scan();
      },
      mod: (i, o, t) => {
        const l = L[own[i]];
        if (!l) {
          o.b = 0;
          return;
        }
        o.e = l.e ? 1 : 0;
        shape[l.g](o, l, R(i, 1), R(i, 2), R(i, 3), i, t);
        if (l.y1 != null && (o.y < l.y0 || o.y > l.y1 || o.x < l.x0 || o.x > l.x1)) o.b = 0;
      },
    });
    z.c.style.zIndex = top;
    return z;
  };
  /* labels that would cover each other step apart, up or down, whichever is shorter */
  P.apart = (els, gap = 5) => {
    const B = els.map((e) => ({
      e,
      x: e.offsetLeft - e.offsetWidth / 2,
      y: e.offsetTop - e.offsetHeight / 2,
      w: e.offsetWidth,
      h: e.offsetHeight,
      d: 0,
    }));
    const H = els[0]?.offsetParent?.clientHeight || 1e4;
    for (let k = 0; k < 60; k++) {
      let hit = 0;
      for (let i = 0; i < B.length; i++)
        for (let j = i + 1; j < B.length; j++) {
          const a = B[i],
            b = B[j],
            ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x),
            oy = Math.min(a.y + a.d + a.h, b.y + b.d + b.h) - Math.max(a.y + a.d, b.y + b.d) + gap;
          if (ox > -gap && oy > 0) {
            hit = 1;
            const s = a.y + a.d + a.h / 2 <= b.y + b.d + b.h / 2 ? -1 : 1;
            a.d += (s * oy) / 2;
            b.d -= (s * oy) / 2;
          }
        }
      B.forEach((b) => {
        b.d = clamp(b.y + b.d, 0, H - b.h) - b.y;
      });
      if (!hit) break;
    }
    B.forEach((b) => (b.e.style.marginTop = b.d + "px"));
  };
  /* notes as text: paragraphs, lists and [[links]] */
  P.md = (t) =>
    esc2(t)
      .split(/\n\n/)
      .map((p) =>
        /^- /.test(p)
          ? `<ul>${p
              .split("\n")
              .map((l) => `<li>${l.slice(2)}</li>`)
              .join("")}</ul>`
          : `<p>${p}</p>`,
      )
      .join("")
      .replace(/\[\[(.+?)\]\]/g, (_, n) => {
        const k = D.notes.findIndex((q) => q.title === n);
        return `<button class="a-lk" data-note="${k}">${n}</button>`;
      });
  const esc2 = (s) => P.esc(s);
  /* text switch with grain under the choice */
  P.seg = (names, id = "") => `<div class="a-sw" role="group" ${id}>${names.map((n, i) => `<button data-i="${i}">${n}</button>`).join("")}</div>`;
  P.sw = (el, fn, start = 0) => {
    let v = start;
    Z.g(el, 520, () => [0, 0, 0], {
      k: 9,
      part: 0,
      mod: (i, o, t, w, h) => {
        const b = $$("[data-i]", el)[v];
        if (!b) return;
        o.x = b.offsetLeft + 12 + R(i, 1) * (b.offsetWidth - 24);
        o.y = h - 4 - R(i, 2) ** 3 * 9;
        o.b = 0.95 - R(i, 2) * 0.5;
      },
    });
    return X.sw(
      el,
      (k) => {
        v = k;
        fn && fn(k);
        O.reduced && O.kick();
      },
      start,
    );
  };
  /* plain pick inside a group, no grain */
  P.pick = X.sw;
  /* menu for dropdowns, right-click and "move to" */
  P.menu = (at, items, fn) => {
    P.shut && P.shut();
    const back = document.activeElement,
      m = E(
        "div",
        "a-mn",
        $(".app"),
        items.map(([n, i, s]) => `<button role="menuitem">${i ? ic(i) : ""}${n}${s ? `<small>${s}</small>` : ""}</button>`).join(""),
      ),
      r = at.getBoundingClientRect ? at.getBoundingClientRect() : { left: at.x, bottom: at.y, top: at.y };
    m.setAttribute("role", "menu");
    const l = $$("button", m);
    m.style.left = clamp(r.left, 10, innerWidth - m.offsetWidth - 10) + "px";
    m.style.top = (r.bottom + m.offsetHeight + 60 > innerHeight ? Math.max(10, r.top - m.offsetHeight - 6) : r.bottom + 6) + "px";
    const shut = (f) => {
        m.remove();
        P.shut = null;
        removeEventListener("pointerdown", out, true);
        f && back && back.focus({ preventScroll: true });
      },
      out = (e) => {
        if (!m.contains(e.target)) shut();
      };
    P.shut = shut;
    setTimeout(() => addEventListener("pointerdown", out, true));
    l.forEach(
      (b, i) =>
        (b.onclick = () => {
          shut(1);
          fn(i, items[i][0]);
        }),
    );
    m.onkeydown = (e) => {
      const i = l.indexOf(document.activeElement);
      if (e.key === "Escape") {
        e.stopPropagation();
        shut(1);
      }
      if (/Arrow(Up|Down)/.test(e.key)) {
        e.preventDefault();
        l[(i + (e.key === "ArrowDown" ? 1 : -1) + l.length) % l.length].focus();
      }
      if (e.key === "Tab") shut();
    };
    l[0].focus({ preventScroll: true });
  };
  /* M30, one for the page */
  let un;
  P.undo = (text, back) => {
    const app = $(".app");
    if (!un) {
      const el = E("div", "a-un off", app, `<span role="status"></span>${P.c("Undo", "undo", "", "pr")}`);
      un = { el, k: 1, near: 0 };
      el.onpointerenter = () => (un.near = 1);
      el.onpointerleave = () => (un.near = 0);
      Z.g(el, 1000, () => [0, 0, 0], {
        k: 10,
        part: 0,
        mod: (i, o, t, w, h) => {
          const a = R(i, 1),
            on = a < un.k;
          o.x = a * w;
          o.y = on ? h - 2 - R(i, 2) ** 2.5 * 11 : h + 8;
          o.b = on ? 0.75 : 0;
        },
      });
      setInterval(() => {
        if (el.classList.contains("off") || un.near || el.contains(document.activeElement)) return;
        un.k -= 0.1 / 7;
        if (un.k <= 0) el.classList.add("off");
        O.reduced && O.kick();
      }, 100);
    }
    un.k = 1;
    $("span", un.el).textContent = text;
    const b = $("button", un.el);
    b.hidden = !back;
    b.style.display = back ? "" : "none";
    b.onclick = () => {
      un.el.classList.add("off");
      b.blur();
      back();
    };
    un.el.classList.remove("off");
  };
  /* M26: grains travel from one thing to another */
  let fly;
  P.fly = (a, b, done) => {
    const q = (e) => {
        const r = e.getBoundingClientRect ? e.getBoundingClientRect() : e;
        return { x: r.left ?? r.x, y: r.top ?? r.y, w: r.width || 1, h: r.height || 1 };
      },
      A = q(a),
      B = q(b);
    if (O.reduced) return done && done();
    if (!fly) {
      const el = E("div", "a-fly", document.body);
      fly = { t0: -9 };
      X.cv(el, (x, w, h) => {
        const s = (performance.now() - fly.t0) / 1000;
        if (s > 1.15) return;
        for (let i = 0; i < 700; i++) {
          const u = clamp((s - R(i, 1) * 0.34) / 0.75, 0, 1),
            e = u * u * (3 - 2 * u),
            { A, B } = fly;
          const px = mix(A.x + R(i, 2) * A.w, B.x + R(i, 3) * B.w, e),
            py = mix(A.y + R(i, 4) * A.h, B.y + R(i, 5) * B.h, e) - Math.sin(e * Math.PI) * 60 * R(i, 6);
          x.fillStyle = `rgba(255,246,232,${(u >= 1 ? 1 - s / 1.15 : 0.25 + 0.65 * R(i, 7)).toFixed(2)})`;
          x.fillRect(px, py, 1.4, 1.4);
        }
      });
    }
    Object.assign(fly, { A, B, t0: performance.now() });
    setTimeout(() => done && done(), 850);
  };
  /* drag cards onto [data-drop]. Shift and arrows do the same from the keyboard */
  P.drag = (root, sel, { drop, over, free, click } = {}) => {
    root.addEventListener("pointerdown", (e) => {
      const c = e.target.closest(sel);
      if (!c || !root.contains(c) || e.button || e.target.closest("input,textarea,[data-no]")) return;
      const r = c.getBoundingClientRect(),
        dx = e.clientX - r.left,
        dy = e.clientY - r.top,
        x0 = e.clientX,
        y0 = e.clientY;
      let gh, zone;
      const move = (m) => {
          if (!gh) {
            if (Math.hypot(m.clientX - x0, m.clientY - y0) < 6) return;
            gh = c.cloneNode(true);
            gh.classList.add("a-gh");
            gh.style.cssText += `;width:${r.width}px;height:${r.height}px`;
            $$("[data-g]", gh).forEach((g) => g.removeAttribute("data-g"));
            /* it stays inside its view, so it keeps the look of the card */
            (c.closest(".vb,.pg") || $(".app")).append(gh);
            c.classList.add("a-lift");
          }
          gh.style.left = m.clientX - dx + "px";
          gh.style.top = m.clientY - dy + "px";
          const zn = document
            .elementsFromPoint(m.clientX, m.clientY)
            .map((n) => n.closest("[data-drop]"))
            .find(Boolean);
          if (zn !== zone) {
            zone && zone.classList.remove("ov");
            zone = zn;
            zone && zone.classList.add("ov");
          }
          over && over(c, zone, m);
        },
        up = (m) => {
          removeEventListener("pointermove", move);
          removeEventListener("pointerup", up);
          removeEventListener("pointercancel", up);
          c.classList.remove("a-lift");
          zone && zone.classList.remove("ov");
          if (!gh) return m.type === "pointerup" && click && click(c);
          gh.remove();
          /* the click that ends a drag is not a press. It is only ignored for a moment, so the next real click counts */
          const mute = (k) => {
            k.stopPropagation();
            k.preventDefault();
          };
          addEventListener("click", mute, { capture: true, once: true });
          setTimeout(() => removeEventListener("click", mute, { capture: true }), 60);
          setTimeout(() => dispatchEvent(new Event("a-end")), 0);
          if (m.type === "pointerup" && (zone || free)) drop(c, zone, m, dx, dy);
        };
      addEventListener("pointermove", move);
      addEventListener("pointerup", up);
      addEventListener("pointercancel", up);
    });
    root.addEventListener("keydown", (e) => {
      const c = e.target.closest(sel);
      if (!c) return;
      if (click && /^(Enter| )$/.test(e.key) && e.target === c) {
        e.preventDefault();
        return click(c);
      }
      if (!e.shiftKey || !/^Arrow/.test(e.key)) return;
      const zs = $$("[data-drop]", root).filter((z) => z.offsetParent),
        i = zs.indexOf(c.closest("[data-drop]")),
        t = zs[clamp(i + (/Right|Down/.test(e.key) ? 1 : -1), 0, zs.length - 1)];
      if (t && zs.indexOf(t) !== i) {
        e.preventDefault();
        drop(c, t, null);
      }
    });
  };
  /* G16 and G15 */
  P.tog = (n, s, on, a = "") =>
    `<button class="a-tg" role="switch" aria-checked="${!!on}" ${a}><span>${n}${s ? `<small>${s}</small>` : ""}</span><i><b></b></i></button>`;
  P.togs = (el, fn) =>
    $$(".a-tg", el).forEach((t) => {
      if (t.wired) return;
      t.wired = 1;
      const on = () => t.getAttribute("aria-checked") === "true";
      const g = Z.g($("i", t), 300, () => [0, 0, 0], {
        k: 8,
        part: 0,
        mod: (i, q, s, w, h) => {
          const a = R(i, 1),
            o = on();
          q.x = o ? 5 + a * 32 : 40 + a * 20;
          q.y = h - 4 - R(i, 2) ** (o ? 1.1 : 3) * (h - 9);
          q.b = o ? 0.75 : 0.18;
        },
      });
      t.addEventListener("click", () => {
        t.setAttribute("aria-checked", !on());
        g.burst(32, 17, 110);
        fn && fn(t, on());
        O.reduced && O.kick();
      });
    });
  P.sli = (el, { v = 0.5, label = "Value", say = (x) => Math.round(x * 100) + "%", on }) => {
    el.classList.add("rt1");
    el.style.cssText += ";position:relative;height:46px;touch-action:none;cursor:pointer";
    const h = E("i", "", el);
    h.style.cssText =
      "position:absolute;bottom:1px;width:16px;height:32px;margin-left:-8px;border-radius:8px;background:#ece6db;box-shadow:0 5px 10px #000a";
    const ln = E("u", "", el);
    ln.style.cssText = "position:absolute;left:0;right:0;bottom:8px;height:2px;background:rgba(255,243,226,.15)";
    Object.entries({ role: "slider", tabindex: 0, "aria-label": label, "aria-valuemin": 0, "aria-valuemax": 100 }).forEach(([a, b]) =>
      el.setAttribute(a, b),
    );
    const up = () => {
        h.style.left = v * 100 + "%";
        el.setAttribute("aria-valuenow", Math.round(v * 100));
        el.setAttribute("aria-valuetext", say(v));
        on && on(v);
        O.reduced && O.kick();
      },
      at = (e) => {
        const r = el.getBoundingClientRect();
        v = clamp((e.clientX - r.left) / r.width, 0, 1);
        up();
      };
    let d = 0;
    el.onpointerdown = (e) => {
      d = 1;
      el.setPointerCapture(e.pointerId);
      at(e);
    };
    el.onpointermove = (e) => d && at(e);
    el.onpointerup = el.onpointercancel = () => (d = 0);
    el.onkeydown = (e) => {
      const q = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (q) {
        e.preventDefault();
        v = clamp(v + q * 0.02, 0, 1);
        up();
      }
    };
    Z.g(el, 700, () => [0, 0, 0], {
      k: 11,
      part: 0,
      mod: (i, q, t, w, H) => {
        const a = R(i, 1);
        q.x = a ** 0.7 * v * w;
        q.y = H - 10 - R(i, 2) ** 2.2 * (6 + a ** 3 * 13);
        q.b = 0.95 - R(i, 2) * 0.6;
      },
    });
    up();
    return {
      set: (x) => {
        v = x;
        up();
      },
    };
  };
  P.done = (el) => Z.wire(el, "rise");
  /* capture and find, opened from any page */
  const over = (id) => {
    const o = E("div", "a-ov", $(".app"), "<div></div>"),
      box = o.firstChild;
    let made, back;
    const shut = () => {
      o.classList.remove("on");
      back && back.focus({ preventScroll: true });
    };
    o.addEventListener("pointerdown", (e) => {
      if (e.target === o || (e.target === box && id === "N25")) shut();
    });
    o.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        shut();
      }
    });
    return () => {
      back = document.activeElement;
      o.classList.add("on");
      if (!made) {
        made = 1;
        P.use(id, box);
      }
      setTimeout(() => $("textarea,input", box).focus({ preventScroll: true }), 40);
    };
  };
  P.open = (file, it) => {
    const pi = P.PAGES.findIndex((p) => p[0] === file),
      [, code, name] = P.PAGES[pi] || [0, "OV", "Overview"],
      id = code,
      still = new URLSearchParams(location.search).has("still") ? "?still" : "";
    P.page = file;
    document.title = `${name}, core`;
    const app = E("div", "app", document.body),
      bar = E(
        "header",
        "bar",
        app,
        `<nav aria-label="Pages"><a href="overview.html${still}" aria-label="Overview" ${pi < 0 ? 'aria-current="page"' : ""}>${ic("dashboard")}<span><b>Overview</b></span></a>${P.PAGES.map((p, i) => `<a href="${p[0]}.html${still}" aria-label="${p[2]}" ${i === pi ? 'aria-current="page"' : ""}>${ic(p[3])}<span><b>${p[2]}</b></span></a>`).join("")}</nav><div class="mid">${it.mid || ""}</div><div class="aa"><button class="wr" aria-label="Write">${ic("plus")}Write</button><button class="fi" aria-label="Find anything, Ctrl K">${ic("search")}</button><button class="cl" aria-label="Clear the screen" aria-pressed="false">${ic("focus")}</button></div>`,
      );
    E("style", "", document.head, `.${id} { ${it.css || ""} }`);
    const pg = E("main", `pg v ${id}`, app, typeof it.html === "function" ? it.html() : it.html);
    pg.setAttribute("aria-label", name);
    try {
      it.run && it.run(pg, bar);
    } catch (e) {
      console.error(id + ": " + e.stack);
    }
    Z.wire(pg, "rise");
    if (pi < 0) P.cover($(".o-day", pg), file, "", P.state);
    if (pi < 0 && P.state) app.classList.add("st-" + P.state);
    /* pages whose tabs are one body (Rings, Zettelkasten) get one cover that follows the tab */
    if (pi >= 0 && P.state && !$(".cov0", pg)) {
      const bt = $$(".mid .a-sw button", bar),
        put = (i) => {
          const o = $(":scope > .cov0", pg);
          o && o.remove();
          P.cover(pg, file, bt[i] ? bt[i].textContent : "", P.state);
        };
      put(Math.max(0, (+new URLSearchParams(location.search).get("tab") || 1) - 1));
      bt.forEach((b, i) => b.addEventListener("click", () => put(i)));
    }
    const wr = over("N25"),
      fi = over("G05");
    $(".wr", bar).onclick = wr;
    $(".fi", bar).onclick = fi;
    const cl = $(".cl", bar);
    cl.onclick = () => {
      const on = app.classList.toggle("clear");
      cl.setAttribute("aria-pressed", on);
      cl.innerHTML = ic(on ? "expand" : "focus");
      cl.setAttribute("aria-label", on ? "Bring the bar back" : "Clear the screen");
    };
    addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        fi();
      }
      if (/INPUT|TEXTAREA/.test(e.target.tagName) || e.target.isContentEditable || e.ctrlKey || e.metaKey) return;
      if (e.key.toLowerCase() === "n") {
        e.preventDefault();
        wr();
      }
    });
  };
})();
