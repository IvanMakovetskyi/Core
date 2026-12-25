/* Money, round two. The pace first, then limits, the book, the river and the numbers. Example data in euros, no bank is connected. */
(function () {
  const { ic, $, $$, clamp, mix, to } = O,
    { esc, c, g } = P,
    E = X.E,
    R = K.R,
    { C, m2, m0, TD, spent, inc, LIM, SUM } = P.M,
    MO = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  /* eleven made-up months, December comes from the payments themselves */
  const H = [...Array(11)].map((_, i) => ({
      c: [27000, 18200, 15200, 40100].map(
        (v, k) => Math.round((v * (0.74 + O.jitter(i, k + 3) * 0.5 + (k === 2 && i > 5 && i < 8 ? 0.7 : 0) + (k === 1 ? i * 0.012 : 0))) / 100) * 100,
      ),
      in: 182000 + Math.round(O.jitter(i, 9) * 4) * 12000,
    })),
    months = () => [...H, { c: C.map((_, k) => spent(D.tx, k)), in: inc(D.tx) }],
    sig = () => D.tx.map((t) => `${t.id}${t.cat}${t.amt}`).join() + LIM.join();
  const limits = { ...P.V.Limits, n: "Limits" },
    book = { ...P.V["The book"], n: "Book" },
    flow = P.fresh({ ...P.V["In and out"], n: "In and out" }, sig);

  /* MO7: pace with its payments beneath, and one bar that hands the salary out */
  const desk = {
    n: "Overview",
    css: `.l7{position:absolute;left:44px;right:520px;top:14px;z-index:3} .l7 h1{font-weight:200;font-size:72px;letter-spacing:-.055em;color:#fff;line-height:1.05} .l7 p{font-size:18.5px} .f7{position:absolute;left:44px;right:520px;top:150px;bottom:148px;touch-action:none;cursor:crosshair} .f7>span{position:absolute;color:var(--mu);font-size:15px;white-space:nowrap} .hr7{position:absolute;top:0;bottom:24px;width:1px;background:rgba(var(--warm),.45);opacity:0;pointer-events:none} .cs7{position:absolute;left:44px;right:520px;bottom:24px;display:grid;grid-template-columns:repeat(4,1fr);gap:8px} .cs7 button{padding:12px 14px;border-radius:11px;text-align:left;color:var(--mu);font-size:15px;transition:background .2s} .cs7 button:hover{background:rgba(var(--warm),.06)} .cs7 [aria-pressed=true]{background:rgba(var(--warm),.12);color:#fff} .cs7 b{display:block;font-weight:300;font-size:22px;color:#fff} .cs7 i{height:12px;margin-top:6px} .bk7{position:absolute;right:24px;top:4px;bottom:20px;width:452px;padding:18px 12px 12px;display:flex;flex-direction:column;gap:8px} .bk7 .a-sc{flex:1} .bk7 h3{font-weight:400;font-size:15px;color:var(--mu);padding:12px 14px 4px;display:flex;justify-content:space-between} .bk7 .a-r{min-height:48px;transition:background .15s,opacity .2s} .bk7 .a-r small.am{font-size:16.5px;color:var(--hi)} .bk7 .a-r.hi{background:rgba(var(--warm),.15);color:#fff}`,
    html: `<div class="l7"></div><div class="f7"><i class="hr7"></i></div><div class="cs7"></div><aside class="bk7 a-sl"><input class="a-w" placeholder="Write a payment: 12.50 lunch" aria-label="New payment" /><div class="a-sc"></div></aside>`,
    run(b, _, api) {
      let k = null,
        sh = Array(31).fill(0),
        M = 1,
        hd = null;
      const f = $(".f7", b),
        T = D.tx,
        lb = $(".bk7 .a-sc", b),
        tot = (d) => -T.filter((t) => t.amt < 0 && t.day <= d && (k == null || t.cat === k)).reduce((a, t) => a + t.amt, 0),
        lim = () => (k == null ? SUM(LIM) : LIM[k]),
        end = () => {
          const v = tot(TD),
            fx = -T.filter((t) => t.amt < 0 && t.rep && (k == null || t.cat === k)).reduce((a, t) => a + t.amt, 0);
          return v + ((v - fx) / TD) * (31 - TD) + (k == null || k === 3 ? 5400 : 0);
        },
        tg = () => [...Array(31)].map((_, i) => (i < TD ? tot(i + 1) : mix(tot(TD), end(), (i + 1 - TD) / (31 - TD))));
      const top = () => {
          const l = lim(),
            v = tot(TD),
            d = l - end();
          M = Math.max(l, end()) * 1.12;
          P.num($("h1", $(".l7", b)) || (($(".l7", b).innerHTML = "<h1></h1><p></p>"), $(".l7 h1", b)), l - v, m0);
          $(".l7 p", b).textContent =
            `left of ${m0(l)}${k == null ? "" : ` for ${C[k].toLowerCase()}`}. ${d >= 0 ? `At this pace ${m0(d)} stays.` : `At this pace it ends ${m0(d)} over.`}`;
        },
        draw = () => {
          top();
          $(".cs7", b).innerHTML = C.map(
            (n, i) =>
              `<button data-k="${i}" aria-pressed="${k === i}">${n}<b>${m0(LIM[i] - spent(T, i))}</b>left${g("fill", Math.min(1, spent(T, i) / LIM[i]), { n: 0.8 })}</button>`,
          ).join("");
          $$("[data-k]", b).forEach((e, i) => {
            e.onclick = () => {
              k = k === i ? null : i;
              draw();
              $(`[data-k="${i}"]`, b).focus({ preventScroll: true });
            };
          });
          const y = lb.scrollTop,
            ds = [...new Set(T.filter((t) => k == null || t.cat === k).map((t) => t.day))].sort((a, z) => z - a);
          lb.innerHTML = ds
            .map((d) => {
              const l = T.filter((t) => t.day === d && (k == null || t.cat === k));
              return `<h3><span>${d === TD ? "Today" : `${d} December`}</span>${l.length > 1 ? `<span>${m2(SUM(l.map((t) => t.amt)))}</span>` : ""}</h3>${l.map((t) => `<button class="a-r" data-d="${d}" data-id="${t.id}"><span>${esc(t.text)}</span><small>${t.cat < 0 ? "Income" : C[t.cat]}</small><small class="am">${t.amt > 0 ? "+" : ""}${m2(t.amt)}</small></button>`).join("")}`;
            })
            .join("");
          lb.scrollTop = y;
          $$("[data-id]", lb).forEach((e) => {
            e.onpointerenter = () => mark(+e.dataset.d, 0);
            e.onpointerleave = () => mark(null);
            e.onclick = () => {
              const t = T.find((q) => q.id === +e.dataset.id);
              P.menu(e, [...C.map((n) => [n, t.cat === C.indexOf(n) ? "check" : ""]), ["Open the book", "list"], ["Remove", "trash"]], (i) => {
                if (i === 4) return api.go("Book");
                if (i === 5) {
                  T.splice(T.indexOf(t), 1);
                  draw();
                  return P.undo(`${t.text} removed`, () => {
                    T.push(t);
                    draw();
                  });
                }
                const o = t.cat;
                t.cat = i;
                draw();
                P.undo(`${t.text}: ${C[i]}`, () => {
                  t.cat = o;
                  draw();
                });
              });
            };
          });
          $$(":scope>span", f).forEach((n) => n.remove());
          [
            [1, "1 Dec"],
            [TD, "Today"],
            [31, "31 Dec"],
          ].forEach(([d, t]) => {
            const n = E("span", "", f, t);
            n.style.cssText = `left:${((d - 1) / 30) * 100}%;bottom:-6px;translate:${d === 1 ? 0 : d === 31 ? "-100%" : "-50%"};${d === TD ? "color:var(--now)" : ""}`;
          });
          const q = E("span", "", f, `Limit ${m0(lim())}`);
          q.style.cssText = `left:0;top:${(1 - lim() / M) * (f.clientHeight - 24)}px;translate:0 -130%`;
          O.reduced && O.kick();
        },
        mark = (d, scroll) => {
          hd = d;
          const h = $(".hr7", f);
          h.style.opacity = d ? 1 : 0;
          if (d) h.style.left = ((d - 1) / 30) * 100 + "%";
          $$("[data-id]", lb).forEach((e) => e.classList.toggle("hi", +e.dataset.d === d));
          if (d && scroll) {
            const e = $(`[data-d="${d}"]`, lb);
            e && lb.scrollTo({ top: e.offsetTop - 120, behavior: O.reduced ? "auto" : "smooth" });
          }
        };
      Z.g(f, 8200, () => [0, 0, 0], {
        k: 6,
        part: 26,
        pre: (t, dt) => {
          const g0 = tg();
          sh = sh.map((v, i) => to(v, g0[i] / M, 7, dt));
        },
        mod: (i, o, t, w, h) => {
          const Q = h - 24,
            a = R(i, 1),
            q = R(i, 2),
            z = i % 10;
          if (!z) {
            o.x = a * w;
            o.y = (1 - lim() / M) * Q;
            o.b = 0.4;
            return;
          }
          const x = a * 30,
            j = Math.min(29, x | 0),
            v = mix(sh[j], sh[j + 1], x - j),
            fu = x > TD - 1,
            ln = z < 4;
          o.x = a * w;
          if (fu) {
            o.y = Q - v * Q + (q - 0.5) * ((x - TD + 1) / 9) * Q * 0.24;
            o.b = 0.4 * (1 - Math.abs(q - 0.5));
          } else {
            o.y = Q - (ln ? v : v * q) * Q + (ln ? (q - 0.5) * 2.5 : 0);
            o.b = (ln ? 0.95 : 0.1 + q * q * 0.38) * (hd && Math.abs(x - hd + 1) > 0.6 ? 0.45 : 1);
            if (Math.abs(x - TD + 1) < 0.09) {
              o.e = 1;
              o.b = 0.9;
            }
          }
        },
      });
      f.onpointermove = (e) => {
        const r = f.getBoundingClientRect();
        mark(clamp(Math.round(((e.clientX - r.left) / r.width) * 30) + 1, 1, 31), 1);
      };
      f.onpointerleave = () => mark(null);
      const ad = $(".bk7 input", b);
      ad.onkeydown = (e) => {
        if (e.key !== "Enter") return;
        const m = ad.value.match(/(\d+)(?:[.,](\d{1,2}))?/);
        if (!m) return P.undo("Add an amount, like 12.50 lunch", null);
        const tx = ad.value.replace(m[0], "").replace(/€/g, "").trim() || "Payment",
          lw = tx.toLowerCase(),
          t = {
            id: Math.max(...T.map((q) => q.id)) + 1,
            day: TD,
            text: tx[0].toUpperCase() + tx.slice(1),
            cat: /lunch|coffee|dinner|ramen|pizza/.test(lw) ? 1 : /bus|train|taxi|fuel/.test(lw) ? 2 : /rent|power|phone/.test(lw) ? 3 : 0,
            amt: -(+m[1] * 100 + +(m[2] || "0").padEnd(2, "0")),
            acc: "Card",
            rep: 0,
          };
        T.push(t);
        ad.value = "";
        draw();
        $(`[data-id="${t.id}"]`, lb)?.classList.add("pu0");
        lb.scrollTop = 0;
        P.undo(`${t.text}, ${m2(t.amt)}`, () => {
          T.splice(T.indexOf(t), 1);
          draw();
        });
      };
      draw();
      P.live($(".cs7", b), 700, { part: 0 });
      $(".cs7", b).style.position = "absolute";
      new ResizeObserver(draw).observe(f);
      return draw;
    },
  };

  const streams = {
    n: "Statistics",
    left: `<h1 class="a-t s7t"></h1>`,
    mid: P.seg(["This month", "Picked time", "In general"]),
    right: `${c("As shares", "cols", "data-sh aria-pressed=false")}`,
    css: `.sf7{position:absolute;left:44px;right:250px;top:20px;bottom:150px;touch-action:none} .sf7>u{position:absolute;top:0;bottom:0;width:1px;background:rgba(var(--warm),.4);opacity:0;text-decoration:none;pointer-events:none} .lg7{position:absolute;right:24px;width:214px;top:0;bottom:130px} .lg7 button{position:absolute;left:0;right:0;translate:0 -50%;text-align:left;padding:8px 14px;border-radius:11px;color:var(--mu);font-size:15.5px;min-height:64px;transition:background .2s,top .5s cubic-bezier(.2,1,.3,1)} .lg7 button:hover{background:rgba(var(--warm),.06)} .lg7 [aria-pressed=true]{background:rgba(var(--warm),.12);color:#fff} .lg7 b{display:block;font-weight:300;font-size:25px;letter-spacing:-.03em;color:#fff} .ax7{position:absolute;left:44px;right:250px;bottom:116px;height:22px;color:var(--mu);font-size:15px} .ax7 span{position:absolute;translate:-50%} .mb7{position:absolute;left:44px;right:250px;bottom:24px;height:72px;touch-action:none} .mb7 .bx7{position:absolute;top:-4px;bottom:-4px;border-radius:10px;background:rgba(var(--warm),.08);box-shadow:inset 0 0 0 1px rgba(var(--warm),.3);cursor:grab;transition:left .35s cubic-bezier(.2,1,.3,1),width .35s cubic-bezier(.2,1,.3,1)} .mb7.dg .bx7{transition:none} .bx7 b{position:absolute;top:0;bottom:0;width:28px;cursor:ew-resize} .bx7 b:first-child{left:-14px} .bx7 b:last-child{right:-14px} .bx7 b::after{content:"";position:absolute;left:12px;top:22px;bottom:22px;width:4px;border-radius:2px;background:var(--pp)}`,
    html: `<div class="sf7"><u></u></div><div class="lg7"></div><div class="ax7"></div><div class="mb7"><div class="bx7"><b role="slider" tabindex="0" aria-label="From"></b><b role="slider" tabindex="0" aria-label="Until"></b></div></div>`,
    run(b, s) {
      let lo = 0,
        hi = 11,
        sh = 0,
        k = null,
        hv = null,
        F = null,
        G = null,
        v = 2;
      const f = $(".sf7", b),
        mb = $(".mb7", b),
        bx = $(".bx7", b),
        N = 33;
      const month1 = () => lo === hi,
        cells = () => {
          const M = months();
          if (month1()) {
            const sc = lo === 11 ? null : M[lo].c;
            return [...Array(N)].map((_, j) => {
              const d = Math.round(1 + (j / (N - 1)) * 30);
              return C.map((_, i) =>
                sc ? (sc[i] * d) / 31 : -D.tx.filter((t) => t.cat === i && t.amt < 0 && t.day <= Math.min(d, TD)).reduce((a, t) => a + t.amt, 0),
              );
            });
          }
          return [...Array(N)].map((_, j) => {
            const x = lo + (j / (N - 1)) * (hi - lo),
              a = Math.min(hi - 1, Math.floor(x)),
              q = x - a,
              e = q * q * (3 - 2 * q);
            return C.map((_, i) => mix(M[a].c[i], M[a + 1].c[i], e));
          });
        },
        shape = () => {
          const c0 = cells(),
            mx = Math.max(...c0.map(SUM)) * 1.05 || 1;
          return c0.map((r) => {
            const t = SUM(r) || 1;
            let y = 0;
            return r.map((q) => {
              const h = sh ? q / t : q / mx,
                o = [y, h];
              y += h + (sh ? 0 : 0.012);
              return o;
            });
          });
        };
      const draw = () => {
        const M = months(),
          n = hi - lo + 1,
          T0 = shape(),
          col = hv ?? N - 1,
          x = month1() ? null : Math.round(lo + (col / (N - 1)) * (hi - lo)),
          val = C.map((_, i) => (month1() ? cells()[col][i] : hv != null ? M[x].c[i] : SUM(M.slice(lo, hi + 1).map((m) => m.c[i])))),
          all = SUM(val);
        $(".s7t", s).textContent =
          hv != null
            ? month1()
              ? `Up to ${Math.round(1 + (col / (N - 1)) * 30)} ${FULL[lo]}: ${m0(all)}`
              : `${FULL[x]}: ${m0(all)}`
            : `${month1() ? `${FULL[lo]}${lo === 11 ? " so far" : ""}` : `${FULL[lo]} to ${FULL[hi]}`}: ${m0(all)}`;
        const H0 = f.clientHeight,
          ys = T0[N - 1].map(([y, h]) => 20 + H0 - (y + h / 2) * H0);
        for (let i = 1; i < 4; i++) ys[i] = Math.min(ys[i], ys[i - 1] - 68);
        const over = 40 - ys[3];
        if (over > 0) for (let i = 3; i >= 0; i--) ys[i] = Math.max(ys[i], 40 + (3 - i) * 68);
        const L = $(".lg7", b);
        if (!L.children.length) {
          L.innerHTML = C.map((n0, i) => `<button data-k="${i}"><b></b><span></span></button>`).join("");
          $$("button", L).forEach(
            (e, i) =>
              (e.onclick = () => {
                k = k === i ? null : i;
                draw();
              }),
          );
        }
        $$("button", L).forEach((e, i) => {
          e.style.top = ys[i] + "px";
          e.setAttribute("aria-pressed", k === i);
          $("b", e).textContent = sh ? Math.round((val[i] / all) * 100) + "%" : m0(val[i]);
          $("span", e).textContent = C[i];
        });
        $(".ax7", b).innerHTML = (
          month1() ? [1, 8, 15, 22, 31].map((d) => [(d - 1) / 30, `${d}`]) : M.slice(lo, hi + 1).map((_, i) => [n > 1 ? i / (n - 1) : 0, MO[lo + i]])
        )
          .map(([p, t]) => `<span style="left:${p * 100}%">${t}</span>`)
          .join("");
        bx.style.left = (lo / 12) * 100 + "%";
        bx.style.width = (n / 12) * 100 + "%";
        $$("b", bx).forEach((h, i) => h.setAttribute("aria-valuetext", FULL[i ? hi : lo]));
        G = T0;
        O.reduced && O.kick();
      };
      Z.g(f, 11000, () => [0, 0, 0], {
        k: 7,
        part: 24,
        pre: (t, dt) => {
          if (!G) return;
          if (!F) F = G.map((r) => r.map((q) => [...q]));
          F.forEach((r, j) =>
            r.forEach((q, i) => {
              q[0] = to(q[0], G[j][i][0], 7, dt);
              q[1] = to(q[1], G[j][i][1], 7, dt);
            }),
          );
        },
        mod: (i, o, t, W, Q) => {
          if (!F) return;
          const a = R(i, 1),
            z = (i >> 1) % 4,
            u = R(i, 2),
            x = a * (N - 1),
            j = Math.min(N - 2, x | 0),
            q = x - j,
            y = mix(F[j][z][0], F[j + 1][z][0], q),
            h = mix(F[j][z][1], F[j + 1][z][1], q),
            ln = i % 5 === 0;
          o.x = a * W;
          o.y = Q - (y + h * (ln ? 0.985 : u)) * Q + (ln ? (u - 0.5) * 2 : 0);
          o.b = (ln ? 0.95 : [0.5, 0.34, 0.22, 0.42][z] * (0.55 + 0.6 * u)) * (k == null || k === z ? 1 : 0.16);
          if (ln && h < 0.004) o.b = 0.1;
        },
      });
      Z.g(mb, 1700, () => [0, 0, 0], {
        k: 8,
        part: 0,
        mod: (i, o, t, W, Q) => {
          const M = months(),
            j = (i >> 3) % 12,
            tt = SUM(M[j].c) / 150000,
            a = R(i, 1),
            u = R(i, 2);
          o.x = ((j + 0.5) / 12) * W + (a - 0.5) * (W / 12) * 0.6;
          o.y = Q - (i % 6 ? u : 1) * Math.min(1, tt) * Q;
          o.b = (i % 6 ? 0.35 : 0.9) * (j >= lo && j <= hi ? 1 : 0.3);
        },
      });
      f.onpointermove = (e) => {
        const r = f.getBoundingClientRect();
        hv = clamp(Math.round(((e.clientX - r.left) / r.width) * (N - 1)), 0, N - 1);
        if (!month1()) {
          const n = hi - lo;
          hv = Math.round((Math.round((hv / (N - 1)) * n) / n) * (N - 1));
        }
        const u = $("u", f);
        u.style.opacity = 1;
        u.style.left = (hv / (N - 1)) * 100 + "%";
        draw();
      };
      f.onpointerleave = () => {
        hv = null;
        $("u", f).style.opacity = 0;
        draw();
      };
      const seg = $$(".mid [data-i]", s),
        tell = () => {
          const i = lo === 11 && hi === 11 ? 0 : lo === 0 && hi === 11 ? 2 : 1;
          if (i !== v) {
            v = i;
            quiet = 1;
            seg[i].click();
            quiet = 0;
          }
        };
      let quiet = 0;
      const [A, B] = $$("b", bx);
      mb.onpointerdown = (p) => {
        p.preventDefault();
        const W = mb.clientWidth / 12,
          r = mb.getBoundingClientRect(),
          t = p.target,
          a = lo,
          z = hi,
          x0 = p.clientX,
          on = t.closest(".bx7");
        mb.classList.add("dg");
        if (!on) {
          lo = hi = clamp(Math.floor((p.clientX - r.left) / W), 0, 11);
        }
        const mv = (q) => {
            const d = Math.round((q.clientX - x0) / W);
            if (t === A) lo = clamp(a + d, 0, hi);
            else if (t === B) hi = clamp(z + d, lo, 11);
            else if (on) {
              lo = clamp(a + d, 0, 11 - (z - a));
              hi = lo + z - a;
            } else {
              const m = clamp(Math.floor((q.clientX - r.left) / W), 0, 11),
                s0 = clamp(Math.floor((x0 - r.left) / W), 0, 11);
              lo = Math.min(m, s0);
              hi = Math.max(m, s0);
            }
            draw();
          },
          up = () => {
            mb.classList.remove("dg");
            removeEventListener("pointermove", mv);
            removeEventListener("pointerup", up);
            tell();
          };
        addEventListener("pointermove", mv);
        addEventListener("pointerup", up);
        draw();
      };
      [A, B].forEach(
        (h, i) =>
          (h.onkeydown = (q) => {
            const d = { ArrowLeft: -1, ArrowRight: 1 }[q.key];
            if (!d) return;
            q.preventDefault();
            i ? (hi = clamp(hi + d, lo, 11)) : (lo = clamp(lo + d, 0, hi));
            draw();
            tell();
          }),
      );
      P.sw(
        $(".mid .a-sw", s),
        (i) => {
          v = i;
          if (quiet) return;
          [lo, hi] = [
            [11, 11],
            [5, 10],
            [0, 11],
          ][i];
          draw();
        },
        2,
      );
      $("[data-sh]", s).onclick = (e) => {
        sh ^= 1;
        e.currentTarget.setAttribute("aria-pressed", !!sh);
        draw();
      };
      new ResizeObserver(draw).observe(f);
      draw();
      return draw;
    },
  };
  P.set("money", [
    {
      name: "Money",
      tip: "Move along the line, or point at a payment. In Limits pull the paper line of a vessel. In Statistics drag across the small months below.",
      run(pg, bar) {
        P.tabs(pg, bar, [desk, limits, book, flow, streams]);
      },
    },
  ]);
})();
