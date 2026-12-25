/* Component engine. One grain material and one set of behaviours, used by every component on these pages. */
(function () {
  const { $, $$, clamp, to, ic, clock } = O,
    R = K.R,
    TAU = Math.PI * 2,
    Z = (window.Z = { TAU, P: "#ece6db", INK: "#1b1a18", W: "rgba(255,243,226," });
  const TAB = [0, 1, 2].flatMap((c) =>
    [...Array(10)].map((_, i) =>
      c ? (c > 1 ? `rgba(27,26,24,${0.05 + i * 0.068})` : `rgba(255,122,60,${0.3 + i * 0.078})`) : `rgba(255,246,232,${0.04 + i * 0.106})`,
    ),
  );
  /* Living grains. gen(i,w,h) gives a resting place [x, y, light, ember]; mod(i, o, t, w, h) may bend it every frame. */
  Z.g = (el, n, gen, { k = 6, size = 1.25, drift = 0.6, mod = null, pre = null, part = 26, dark = 0, pad = 0 } = {}) => {
    const A = () => new Float32Array(n),
      px = A(),
      py = A(),
      vx = A(),
      vy = A(),
      tx = A(),
      ty = A(),
      tb = A(),
      te = A(),
      pb = A(),
      nx = new Int32Array(n),
      hd = new Int32Array(30),
      o = { x: 0, y: 0, b: 0, e: 0 },
      z = { gen, mod, dark, part, k };
    let W = 0,
      H = 0,
      first = true;
    const aim = () => {
      if (!W) return;
      for (let i = 0; i < n; i++) {
        const g = z.gen(i, W, H);
        tx[i] = g[0];
        ty[i] = g[1];
        tb[i] = g[2] ?? 0.6;
        te[i] = g[3] ? 1 : 0;
        if (first) {
          px[i] = g[0] + (R(i, 71) - 0.5) * W * 0.25;
          py[i] = O.reduced ? g[1] : g[1] + H * 0.3 * R(i, 72);
          if (O.reduced) px[i] = g[0];
          pb[i] = O.reduced ? tb[i] : 0;
        }
      }
      first = false;
    };
    z.show = (g) => {
      if (g) z.gen = g;
      aim();
      if (O.reduced) O.kick();
    };
    z.burst = (x, y, f = 260, r = 1e9) => {
      if (O.reduced) return;
      for (let i = 0; i < n; i++) {
        const dx = px[i] - x,
          dy = py[i] - y,
          d = Math.hypot(dx, dy) || 1;
        if (d > r) continue;
        const q = f * (0.3 + R(i, 77));
        vx[i] += (dx / d) * q + (R(i, 78) - 0.5) * f * 0.5;
        vy[i] += (dy / d) * q + (R(i, 79) - 0.5) * f * 0.5;
      }
    };
    const q = X.cv(el, (x, w0, h0, t, dt, m) => {
      const w = w0 - pad * 2,
        h = h0 - pad * 2;
      if (w <= 0 || h <= 0) return;
      if (Math.abs(w - W) > 0.5 || Math.abs(h - H) > 0.5) {
        W = w;
        H = h;
        aim();
      }
      z.t = t;
      pre && pre(t, dt, w, h);
      hd.fill(-1);
      const mx = m.x - pad,
        my = m.y - pad,
        P2 = z.part * z.part,
        fv = Math.exp(-dt * 4.5);
      for (let i = 0; i < n; i++) {
        o.x = tx[i];
        o.y = ty[i];
        o.b = tb[i];
        o.e = te[i];
        if (z.mod) z.mod(i, o, t, w, h);
        if (drift) {
          o.x += Math.sin(t * 0.9 + i) * drift;
          o.y += Math.cos(t * 0.8 + i * 1.7) * drift;
        }
        if (z.part && m.in) {
          const dx = o.x - mx,
            dy = o.y - my,
            d = dx * dx + dy * dy;
          if (d < P2) {
            const s = ((1 - d / P2) * z.part * 0.34) / (Math.sqrt(d) + 1);
            o.x += dx * s;
            o.y += dy * s;
          }
        }
        const f = O.reduced ? 1 : 1 - Math.exp(-dt * z.k * (0.55 + R(i, 73) * 0.9));
        vx[i] *= fv;
        vy[i] *= fv;
        px[i] += (o.x - px[i]) * f + vx[i] * dt;
        py[i] += (o.y - py[i]) * f + vy[i] * dt;
        pb[i] += (o.b - pb[i]) * (O.reduced ? 1 : Math.min(1, dt * 9));
        if (pb[i] < 0.02) continue;
        const c = clamp(Math.round(pb[i] * 9), 0, 9) + (o.e ? 10 : z.dark ? 20 : 0);
        nx[i] = hd[c];
        hd[c] = i;
      }
      for (let c = 0; c < 30; c++)
        if (hd[c] >= 0) {
          x.fillStyle = TAB[c];
          for (let i = hd[c]; i >= 0; i = nx[i]) x.fillRect(px[i] + pad, py[i] + pad, size, size);
        }
    });
    if (pad) Object.assign(q.c.style, { inset: `${-pad}px`, width: `calc(100% + ${pad * 2}px)`, height: `calc(100% + ${pad * 2}px)` });
    document.fonts.load("400 20px Outfit").then(() => z.show());
    z.m = q.m;
    z.c = q.c;
    return z;
  };
  /* with reduced motion nothing moves, but timed changes still have to be drawn */
  if (O.reduced) setInterval(O.kick, 500);
  /* a tick in grains */
  Z.tick = (i, cx, cy, s = 9) => {
    const u = R(i, 5) * 1.6,
      a = u < 0.5 ? [-1 + u * 1.3, u * 1.3 - 0.05] : [-0.35 + (u - 0.5) * 1.25, 0.6 - (u - 0.5) * 1.45];
    return [cx + a[0] * s + R(i, 6) * 1.8, cy + a[1] * s + R(i, 7) * 1.8];
  };

  /* Buttons. mode decides how grains live inside; states are shared: hover, working, done, holding. */
  Z.btn = (b, mode = "rise", n) => {
    const s = { h: 0, on: 0, bz: 0, ok: 0, p: 0, run: 0, x: 0 };
    b.st = s;
    const dark = b.classList.contains("pp"),
      N = n || (b.classList.contains("sq") ? 420 : 950);
    const g = Z.g(b, N, () => [0, 0, 0], {
      k: 9,
      drift: 0.4,
      pad: 26,
      dark,
      part: 0,
      pre: (t, dt) => {
        s.h = to(s.h, s.on, 7, dt);
      },
      mod: (i, o, t, w, h) => {
        const a = R(i, 1),
          q = R(i, 2),
          c = R(i, 3);
        if (s.bz) {
          const an = a * TAU + t * (3.4 + q * 1.6),
            r = 10 + c * 5;
          o.x = w / 2 + Math.cos(an) * r;
          o.y = h / 2 + Math.sin(an) * r;
          o.b = i % 3 ? 0 : 0.9;
          return;
        }
        if (s.ok) {
          [o.x, o.y] = Z.tick(i, w / 2 + (s.ok === 2 ? w : 0) * 0, h / 2, 10);
          o.b = i % 3 ? 0 : 0.95;
          return;
        }
        if (s.run) {
          const u = (s.run / 60) % 1;
          o.x = 9 + a * (w - 18) * Math.max(0.03, u);
          o.y = h - 3 - q ** 3 * 7;
          o.b = 0.9;
          o.e = 1;
          return;
        }
        if (mode === "smoke") {
          o.x = 6 + ((a + t * 0.012 * (0.4 + q)) % 1) * (w - 12);
          o.y = h * (0.5 + (q - 0.5) * 0.8) + Math.sin(a * 9 + t * 0.7 + q * 3) * 5;
          o.b = 0.1 + 0.5 * c * (0.25 + s.h * 0.75);
        } else if (mode === "edge") {
          const per = 2 * (w + h - 12),
            d = ((a + t * 0.02 * s.h) % 1) * per,
            W1 = w - 6,
            H1 = h - 6,
            e = q ** 2 * (2 + s.h * 7);
          let x, y;
          if (d < W1) {
            x = 3 + d;
            y = 3 + e;
          } else if (d < W1 + H1) {
            x = w - 3 - e;
            y = 3 + d - W1;
          } else if (d < W1 * 2 + H1) {
            x = w - 3 - (d - W1 - H1);
            y = h - 3 - e;
          } else {
            x = 3 + e;
            y = h - 3 - (d - 2 * W1 - H1);
          }
          o.x = x;
          o.y = y;
          o.b = (0.15 + 0.7 * s.h) * (1 - q * 0.6);
        } else if (mode === "pool") {
          const lv = 0.2 + s.h * 0.58,
            top = h * (1 - lv) + Math.sin(a * 8 + t * 2) * (1.4 + s.h * 2);
          o.x = 4 + a * (w - 8);
          o.y = q < 0.22 ? top + c * 1.6 : top + (h - 4 - top) * c;
          o.b = q < 0.22 ? 0.95 : 0.22 + s.h * 0.1;
        } else if (mode === "light") {
          o.x = 4 + a * (w - 8);
          o.y = 4 + q * (h - 8);
          const d = Math.hypot(o.x - s.x, (o.y - (s.y || 0)) * 1.3);
          o.b = 0.06 + s.h * 0.8 * Math.exp(-(d * d) / 1500);
        } else {
          const u = s.h;
          o.x = 4 + a * (w - 8);
          o.y = O.mix(h - 3 - q ** 4 * 11, 4 + q * (h - 8), u);
          o.b = O.mix(0.6, 0.12 + 0.42 * c, u);
        }
        if (s.p) {
          const f = 6 + s.p * (w - 12);
          if (o.x > f) o.b *= 0.6;
          else {
            o.b = 0.35 + 0.6 * c;
            o.y += (R(i, 8) - 0.5) * 8 * s.p;
          }
        }
      },
    });
    b.grain = g;
    const on = (v) => () => {
      s.on = v;
      if (O.reduced) O.kick();
    };
    b.addEventListener("pointerenter", on(1));
    b.addEventListener("pointerleave", on(0));
    b.addEventListener("focus", on(1));
    b.addEventListener("blur", on(0));
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      s.x = e.clientX - r.left;
      s.y = e.clientY - r.top;
    });
    b.addEventListener("pointerdown", (e) => {
      const r = b.getBoundingClientRect();
      if (!b.classList.contains("hd")) g.burst(e.clientX - r.left, e.clientY - r.top, 170, 70);
    });
    return g;
  };
  const lab = (b) => $("span", b);
  /* working: grains circle, become a tick, then the label says what happened */
  Z.work = (b, word = b.dataset.work || "Done", done, ms = 1100) => {
    const s = b.st || (b.st = {}),
      l = lab(b),
      t0 = l.textContent;
    b.addEventListener("click", () => {
      if (s.busy) return;
      s.busy = 1;
      s.bz = 1;
      b.style.minWidth = b.offsetWidth + "px";
      b.classList.add("bz");
      b.setAttribute("aria-busy", true);
      setTimeout(() => {
        s.bz = 0;
        s.ok = 1;
        O.kick();
        setTimeout(() => {
          s.ok = 0;
          b.classList.remove("bz");
          b.setAttribute("aria-busy", false);
          l.textContent = word;
          done && done();
          setTimeout(() => {
            l.textContent = t0;
            s.busy = 0;
          }, 1300);
        }, 650);
      }, ms);
    });
  };
  /* hold: fills while pressed, shakes near the end, breaks into grains */
  Z.hold = (b, done, { ms = 950, word = "Deleted", back = 1500, paint } = {}) => {
    const l = lab(b),
      t0 = l && l.textContent;
    let h = false,
      p = 0,
      fin = false;
    const set = () => {
        b.style.setProperty("--p", p);
        b.classList.toggle("shk", h && p > 0.55 && !O.reduced);
        if (b.st) b.st.p = p;
        paint && paint(p);
      },
      end = () => {
        fin = true;
        h = false;
        p = 0;
        set();
        if (b.grain) b.grain.burst(b.offsetWidth / 2, b.offsetHeight / 2, 620);
        if (l && word) l.textContent = word;
        done && done(b);
        if (back)
          setTimeout(() => {
            fin = false;
            if (l) l.textContent = t0;
          }, back);
      };
    let last = 0;
    const step = (n) => {
        const dt = Math.min(60, n - last);
        last = n;
        if (h) p = Math.min(1, p + dt / ms);
        else p = Math.max(0, p - dt / 260);
        set();
        if (p >= 1) return end();
        if (h || p > 0) requestAnimationFrame(step);
        else b.going = 0;
        if (O.reduced) O.kick();
      },
      go = () => {
        if (fin || h) return;
        h = true;
        last = performance.now();
        requestAnimationFrame(step);
      },
      up = () => {
        h = false;
      };
    b.classList.add("hd");
    b.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      go();
    });
    ["pointerup", "pointerleave", "pointercancel", "blur"].forEach((n) => b.addEventListener(n, up));
    b.addEventListener("keydown", (e) => {
      if (/^(Enter| )$/.test(e.key)) {
        e.preventDefault();
        e.repeat || go();
      }
    });
    b.addEventListener("keyup", up);
    b.addEventListener("contextmenu", (e) => e.preventDefault());
    b.free = () => {
      fin = false;
      if (l) l.textContent = t0;
    };
  };
  /* lamp: a button that stays lit while something runs */
  Z.lamp = (b, word = "Focus") => {
    const l = lab(b),
      t0 = l.textContent,
      s = b.st || (b.st = {});
    let a = 0;
    b.setAttribute("aria-pressed", false);
    b.addEventListener("click", () => {
      a = a ? 0 : performance.now();
      b.setAttribute("aria-pressed", !!a);
      l.textContent = a ? `${word} 0:00` : t0;
      s.run = a ? 0.01 : 0;
    });
    setInterval(() => {
      if (!a) return;
      const n = (performance.now() - a) / 1000;
      s.run = Math.max(0.01, n);
      const q = `${word} ${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, "0")}`;
      if (l.textContent !== q) l.textContent = q;
    }, 200);
  };
  /* wire everything inside a cell from its data attributes */
  Z.wire = (el, mode) => {
    $$(".gb", el).forEach((b) => {
      Z.btn(b, b.dataset.m || mode);
      if (b.dataset.work) Z.work(b);
      if (b.dataset.lamp) Z.lamp(b, b.dataset.lamp);
      if (b.dataset.hold) Z.hold(b, null, { word: b.dataset.hold });
    });
  };
  Z.b = (label, icon, attr = "", cls = "") => `<button class="gb ${cls}" ${attr}>${icon ? ic(icon) : ""}<span>${label}</span></button>`;
  Z.uf = (l, sel = -1, cls = "") =>
    `<div class="uf ${cls}">${l.map(([i, n, a = ""], k) => `<button aria-label="${n}" ${sel === -1 ? "" : `data-i="${k}"`} ${a}>${ic(i)}<span><b>${n}</b></span></button>`).join("")}</div>`;

  /* scrub: point to read, click to pin, arrows to step, leave to return to now */
  Z.scrub = (el, { u = 0, v = 0.5, step = 0.01, vstep = 0.2, on, label = "Position" }) => {
    const z = { u, v, tu: u, tv: v, on: 0, a: 0, pin: false },
      u0 = u,
      v0 = v,
      em = () => {
        el.setAttribute("aria-valuenow", Math.round(z.tu * 100));
        const s = on && on(z.tu, z.tv, z);
        if (s) el.setAttribute("aria-valuetext", s);
        if (O.reduced) O.kick();
      };
    Object.entries({ role: "slider", tabindex: 0, "aria-label": label, "aria-valuemin": 0, "aria-valuemax": 100 }).forEach(([a, b]) =>
      el.setAttribute(a, b),
    );
    el.addEventListener("pointermove", (e) => {
      if (z.pin && !e.buttons) return;
      const r = el.getBoundingClientRect();
      z.tu = clamp((e.clientX - r.left) / r.width, 0, 1);
      z.tv = clamp((e.clientY - r.top) / r.height, 0, 1);
      z.on = 1;
      em();
    });
    el.addEventListener("pointerleave", () => {
      if (z.pin) return;
      z.on = 0;
      z.tu = u0;
      z.tv = v0;
      em();
    });
    el.addEventListener("click", () => {
      z.pin = !z.pin;
      el.classList.toggle("pin", z.pin);
    });
    el.addEventListener("focus", () => {
      if (el.matches(":focus-visible")) {
        z.on = 1;
        em();
      }
    });
    el.addEventListener("blur", () => {
      if (!el.matches(":hover")) {
        z.pin = false;
        el.classList.remove("pin");
        z.on = 0;
        z.tu = u0;
        z.tv = v0;
        em();
      }
    });
    el.addEventListener("keydown", (e) => {
      const d = { ArrowRight: [step, 0], ArrowLeft: [-step, 0], ArrowDown: [0, vstep], ArrowUp: [0, -vstep] }[e.key];
      if (d) {
        e.preventDefault();
        z.on = 1;
        z.tu = clamp(z.tu + d[0], 0, 1);
        z.tv = clamp(z.tv + d[1], 0, 1);
        em();
      }
      if (e.key === "Escape") {
        z.pin = false;
        z.on = 0;
        z.tu = u0;
        z.tv = v0;
        em();
      }
    });
    z.tick = (dt) => {
      z.u = to(z.u, z.tu, 14, dt);
      z.v = to(z.v, z.tv, 14, dt);
      z.a = to(z.a, z.on, 8, dt);
    };
    z.em = em;
    return z;
  };

  /* the day: later open tasks make room, finished ones stay, nothing lands in the past */
  Z.day = () => {
    const T = O.tasks.map((t) => {
        const now = t.id === "t5",
          j = O.jitter(t.s, 2) * 26;
        return {
          id: t.id,
          title: t.title,
          short: t.short,
          area: t.area,
          s: t.s,
          e: t.e,
          a: t.s,
          b: t.e,
          u: t.urgency,
          done: t.done,
          now,
          ps: t.s,
          pe: t.e,
          rs: t.done ? t.s + j * 0.6 : now ? t.s + 4 : null,
          re: t.done ? t.e + j * 1.3 : now ? O.now : null,
        };
      }),
      D = { T, last: null };
    D.snap = () => T.map((t) => [t, t.s, t.e]);
    D.back = (S) => {
      S.forEach(([t, s, e]) => {
        t.s = s;
        t.e = e;
      });
    };
    const push = (t) => {
      let c = t.e;
      T.filter((k) => k !== t && !k.done && !k.now && k.s + k.e > t.s + t.e)
        .sort((a, b) => a.s - b.s)
        .forEach((k) => {
          const L = k.e - k.s;
          if (k.s < c) {
            k.s = c;
            k.e = c + L;
          }
          c = k.e;
        });
      return c <= 1440;
    };
    D.move = (t, s, S, st = 5) => {
      D.back(S);
      const L = t.e - t.s;
      t.s = clamp(Math.round(s / st) * st, 930, 1440 - L);
      t.e = t.s + L;
      if (!push(t)) D.back(D.ok || S);
      else D.ok = D.snap();
    };
    D.size = (t, e, S, st = 5) => {
      D.back(S);
      t.e = clamp(Math.round(e / st) * st, Math.max(t.s + 5, t.now ? O.now + 5 : 0), 1440);
      if (!push(t)) D.back(D.ok || S);
      else D.ok = D.snap();
    };
    D.gaps = (min = 20) => {
      let c = O.now,
        g = [];
      T.filter((t) => !t.done)
        .sort((a, b) => a.s - b.s)
        .forEach((t) => {
          if (t.s - c >= min) g.push([c, t.s]);
          c = Math.max(c, t.e);
        });
      if (O.bed - c >= min) g.push([c, O.bed]);
      return g;
    };
    D.add = (s, L = 30, title = "New task") => {
      const t = { id: "n" + T.length, title, short: title, area: "Mind", s, e: s + L, a: s + L / 2, b: s + L / 2, ps: s, pe: s + L, u: 3, fresh: 1 };
      T.push(t);
      push(t);
      return t;
    };
    D.tick = (dt) =>
      T.forEach((t) => {
        t.a = to(t.a, t.s, 16, dt);
        t.b = to(t.b, t.e, 16, dt);
      });
    return D;
  };
  Z.at = (T, m) => T.find((t) => m >= t.s && m < t.e);
  /* pull a generator out of a round 1 diagram */
  Z.old = (name) => {
    const it = X.old.find((d) => d[0] === name),
      k = X.gr;
    let g;
    X.gr = (_, n, gen) => ((g = gen), {});
    it[4](document.createElement("div"));
    X.gr = k;
    return g;
  };
})();
