/* Rings, round two. Today is a ring of the next 24 hours, Repeating is everything that comes back. */
(function () {
  const { ic, $, $$, clamp, clock, mix, now, to } = O,
    { esc, c, g } = P,
    { at, inn, snooze, STEP } = P.R,
    E = X.E,
    R = K.R,
    TAU = Z.TAU,
    L = D.rings,
    REP = ["Once", "Every day", "Every week", "Every month", "Every year"],
    LOUD = [
      ["Silent", "A light on the ring"],
      ["Browser", "A soft sound here"],
      ["Telegram too", "After five minutes"],
      ["Until answered", "Again every ten minutes"],
    ];
  const DW = ["M", "T", "W", "T", "F", "S", "S"];
  let quiet = [1350, 420];
  L.forEach((r) => {
    r.days = r.rep === "Every day" ? [1, 1, 1, 1, 1, 1, 1] : /Sunday|week/.test(r.rep) ? [0, 0, 0, 0, 0, 0, 1] : null;
    r.kept = [0, 0, 11, 0, 5, 3, 0, 4, 2][r.id] || 0;
    r.of2 = [0, 0, 14, 0, 6, 4, 0, 5, 2][r.id] || 0;
  });
  const add = (t, m, rep = "Once") => {
      const r = {
        id: L.length,
        title: t,
        in: m,
        rep,
        of: "",
        step: 1,
        keep: 0,
        kept: 0,
        of2: 0,
        days: rep === "Every day" ? Array(7).fill(1) : null,
      };
      L.push(r);
      return r;
    },
    parse = (t) => {
      const a = t.match(/\bat (\d{1,2})(?::(\d{2}))?/i),
        i = t.match(/\bin (\d+)\s?(m|h|d)/i),
        rep = /every day/i.test(t)
          ? "Every day"
          : /every (week|sunday|monday)/i.test(t)
            ? "Every week"
            : /every month/i.test(t)
              ? "Every month"
              : "Once",
        tm = /tomorrow/i.test(t);
      let m = i ? +i[1] * { m: 1, h: 60, d: 1440 }[i[2].toLowerCase()] : a ? (+a[1] * 60 + +(a[2] || 0) - now + 1440) % 1440 || 1440 : 60;
      if (tm && a && +a[1] * 60 > now) m += 1440;
      return {
        t: t
          .replace(/\b(remind me to|remind me)\b/i, "")
          .replace(/\bat \d{1,2}(:\d{2})?|\bin \d+\s?(m|h|d)\w*|\btomorrow\b|\btoday\b|every (day|week|month|sunday|monday)/gi, "")
          .replace(/\s+/g, " ")
          .trim(),
        m,
        rep,
      };
    };
  /* one reminder in the side sheet: when, how often, how loud, and how it went before */
  P.ring = (r, redraw) => {
    let B;
    const set = (o, w) => {
        const old = Object.fromEntries(Object.keys(o).map((k) => [k, r[k]]));
        Object.assign(r, o);
        redraw();
        dr();
        w &&
          P.undo(`${r.title}: ${w}`, () => {
            Object.assign(r, old);
            redraw();
          });
      },
      dr = () => {
        if (!B?.isConnected) return;
        B.innerHTML = `<p class="a-m">${r.of ? `Belongs to ${r.of}` : "On its own"}</p><input class="a-t" value="${esc(r.title)}" aria-label="Title" style="font-size:27px;width:calc(100% - 40px)" /><p style="margin-top:-6px">${at(r)}, in ${inn(r)}</p><div class="a-f">${P.b("Done", "check", "data-ok", "pp")}${c("Snooze", "clock", "data-sn")}${c("", "trash", 'data-dl aria-label="Delete"')}</div><h3>How often</h3><div class="a-f w">${REP.map((n) => c(n, "", `data-r="${n}" aria-pressed="${r.rep === n || (n === "Every week" && /Sunday/.test(r.rep))}"`)).join("")}</div>${r.days ? `<div class="a-f" style="gap:5px">${DW.map((d, i) => `<button class="a-c" data-d="${i}" aria-pressed="${!!r.days[i]}" aria-label="${D.days[i]}" style="flex:1;padding:0;justify-content:center">${d}</button>`).join("")}</div>` : ""}<h3>How loud</h3><div style="position:relative;height:74px">${g("wave", 0.12 + r.step * 0.29, { n: 3, b: 0.95, st: "position:absolute;inset:0" })}</div><div>${LOUD.map(([n, s], i) => `<button class="a-r" data-l="${i}" aria-pressed="${r.step === i}" style="min-height:50px"><span>${n}</span><small>${s}</small></button>`).join("")}</div>${r.of2 ? `<h3>Answered ${r.kept} of the last ${r.of2}</h3>${g("bars", 1, { p: [...Array(r.of2)].map((_, i) => (i % Math.ceil(r.of2 / Math.max(1, r.of2 - r.kept)) === 2 ? 0.12 : 0.6 + O.jitter(i, r.id) * 0.4)).join(), n: 2, st: "height:46px" })}` : ""}`;
        Z.wire(B);
        const on = (k, f) => $$(`[data-${k}]`, B).forEach((b) => (b.onclick = () => f(b)));
        $("input", B).onchange = (e) => {
          r.title = e.target.value.trim() || r.title;
          redraw();
        };
        on("ok", () => {
          P.unsheet();
          done(r, redraw);
        });
        on("sn", (b) =>
          snooze(
            r,
            () => {
              redraw();
              dr();
            },
            b,
          ),
        );
        on("dl", () => {
          P.unsheet();
          const o = r.in;
          r.in = -1;
          r.off = 1;
          redraw();
          P.undo(`${r.title} deleted`, () => {
            r.in = o;
            r.off = 0;
            redraw();
          });
        });
        on("r", (b) =>
          set(
            { rep: b.dataset.r, days: b.dataset.r === "Every day" ? Array(7).fill(1) : b.dataset.r === "Every week" ? [0, 0, 0, 0, 0, 0, 1] : null },
            b.dataset.r.toLowerCase(),
          ),
        );
        on("d", (b) => {
          r.days[+b.dataset.d] ^= 1;
          if (!r.days.some(Boolean)) r.days[+b.dataset.d] = 1;
          redraw();
          dr();
        });
        on("l", (b) => {
          r.step = +b.dataset.l;
          redraw();
          dr();
          $(`[data-l="${r.step}"]`, B).focus();
        });
      };
    P.sheet("", {
      on: (b) => {
        B = b;
        dr();
      },
    });
  };
  const PER = (r) => (/day$/.test(r.rep) && !/Sunday/.test(r.rep) ? 1440 : /month/.test(r.rep) ? 43200 : /year/.test(r.rep) ? 525600 : 10080),
    done = (r, redraw) => {
      const o = r.in;
      r.in = r.rep === "Once" ? -1 : r.in + PER(r);
      if (r.of2) {
        r.kept++;
        r.of2++;
      }
      redraw();
      P.undo(r.rep === "Once" ? `Done: ${r.title}` : `Done. Next one ${at(r)}`, () => {
        r.in = o;
        redraw();
      });
    };
  /* writing a new one is a sentence with its time read out of it */
  const compose = (redraw) => {
    let B;
    P.sheet(
      `<h1 class="a-t">New reminder</h1><textarea class="a-w" rows="3" placeholder="Remind me to stretch at 16:30 every day" aria-label="Reminder" style="font-size:23px;font-weight:300;padding:16px 18px;line-height:1.35"></textarea><div class="pv" style="min-height:120px"></div><span class="a-g"></span>${P.b("Set it", "check", "data-ok", "pp")}`,
      {
        on: (b) => {
          B = b;
          const t = $("textarea", b),
            see = () => {
              const q = parse(t.value);
              $(".pv", b).innerHTML = t.value.trim()
                ? `<div class="lns">${P.line("What", esc(q.t || "Something"), "a", "bell")}${P.line("When", at({ in: q.m }), "b", "clock")}${P.line("Again", q.rep, "c", "repeat")}</div>`
                : `<p class="a-m">Write it as you would say it. The time and the rhythm are read from the words.</p>`;
            },
            ok = () => {
              const q = parse(t.value);
              if (!q.t) return t.focus();
              const r = add(q.t, q.m, q.rep);
              P.unsheet();
              redraw(r);
              P.undo(`${r.title}: ${at(r)}`, () => {
                r.in = -1;
                r.off = 1;
                redraw();
              });
            };
          t.oninput = see;
          see();
          t.onkeydown = (e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              ok();
            }
          };
          $("[data-ok]", b).onclick = ok;
          setTimeout(() => t.focus(), 60);
        },
      },
    );
  };
  const wrap = (v, left) => ({
    ...P.V[v],
    mid: "",
    left: `<p class="hd6">${left}</p>`,
    right: P.b("New reminder", "plus", "data-new", "pp"),
    run(b, s, api) {
      const d0 = P.V[v].run(b, s, api),
        d = (r) => {
          d0();
          const n = L.filter((q) => !q.off && q.in > 0 && q.in < 580).length;
          $(".hd6", s).textContent =
            v === "Distance"
              ? `${L.filter((q) => q.rep !== "Once" && !q.off).length} things come back. Near ones are large.`
              : `${n} more before midnight`;
        };
      $("[data-new]", s).onclick = () => compose(d);
      d();
      return d;
    },
  });
  const rep = { ...wrap("Distance"), n: "Repeating" };

  P.set("rings", [
    {
      name: "The ring unrolls",
      why: "Both tabs are one field of grain. Today is a ring you can click to place something, Repeating unrolls it into a lane for each habit with its marks for the next weeks.",
      tip: "Point at the ring and click an empty place to set a reminder there. In Repeating, open a lane to change its days, time and loudness in place.",
      run(pg, bar) {
        E(
          "style",
          "",
          document.head,
          `.f7{position:absolute;inset:0;touch-action:none} .hub7{position:absolute;left:50%;top:50%;translate:-50% -50%;text-align:center;display:grid;gap:8px;justify-items:center;width:340px;transition:opacity .3s,scale .5s cubic-bezier(.2,1,.3,1)} .hub7 b{font-weight:200;font-size:78px;letter-spacing:-.05em;line-height:1;color:#fff} .hub7 h1{font-weight:300;font-size:25px;color:var(--hi);line-height:1.2} .hub7 input{width:100%;text-align:center;font-size:26px;font-weight:300;color:#fff;border-bottom:1.5px solid rgba(var(--warm),.4);padding:8px} .pt7{position:absolute;width:48px;height:48px;translate:-50% -50%;border-radius:50%;cursor:grab;touch-action:none;transition:opacity .3s} .pt7::before{content:"";position:absolute;inset:17px;border-radius:50%;background:#fff;box-shadow:0 0 0 7px rgba(var(--warm),.13);transition:.25s} .pt7:is(:hover,.on)::before{box-shadow:0 0 0 13px rgba(var(--warm),.22)} .pt7 span{position:absolute;top:50%;translate:0 -50%;white-space:nowrap;text-align:left;font-size:17px;color:var(--hi)} .pt7 span small{display:block;color:var(--mu);font-size:14.5px} .pt7.r span{left:50px} .pt7.l span{right:50px;text-align:right} .gh7{position:absolute;translate:-50% -50%;pointer-events:none;color:#fff;background:#2a2b2e;border-radius:9px;padding:8px 13px;opacity:0;transition:opacity .15s;white-space:nowrap;box-shadow:0 8px 16px #0009} .ln7{position:absolute;inset:64px 24px 20px;overflow:auto;transition:opacity .35s} .la7{display:grid;grid-template-columns:270px minmax(0,1fr) 150px;align-items:center;border-top:1px solid rgba(var(--warm),.07)} .la7>button:first-child{text-align:left;min-height:74px;padding:0 12px;border-radius:11px;color:#fff;font-size:18.5px;font-weight:300} .la7>button:first-child:hover{background:rgba(var(--warm),.05)} .la7 small{display:block;color:var(--mu);font-size:15px;font-weight:400;margin-top:2px} .la7 .tr{position:relative;height:74px} .la7 .kp{text-align:right;color:var(--mu);font-size:15px;padding-right:10px} .ed7{grid-column:1/4;display:grid;grid-template-rows:0fr;transition:grid-template-rows .45s cubic-bezier(.2,1,.3,1)} .ed7>div{overflow:hidden;min-height:0} .la7.op .ed7{grid-template-rows:1fr} .in7{display:flex;gap:8px 26px;flex-wrap:wrap;padding:6px 12px 20px;align-items:center} .in7 .a-f{gap:5px} .hs7{position:absolute;left:294px;right:174px;top:12px;height:44px;color:var(--mu);font-size:15px} .hs7 span{position:absolute;top:14px;translate:-50% 0;white-space:nowrap} .tp7{position:absolute;left:24px;right:24px;top:4px;display:flex;justify-content:space-between;align-items:center;z-index:5} .rg7 .ln7,.rg7 .hs7{opacity:0;pointer-events:none;visibility:hidden} .rp7 :is(.hub7,.pt7,.gh7){opacity:0;pointer-events:none;visibility:hidden} .rp7 .hub7{scale:.8} .rp7 .sm7{visibility:hidden}`,
        );
        const w = E(
          "div",
          "rg7",
          pg,
          `<div class="f7"><div class="gh7"></div></div><div class="hub7"></div><div class="hs7"></div><div class="ln7 a-sc"></div><div class="tp7"><p class="a-m sm7"></p>${P.b("New reminder", "plus", "data-new", "pp")}</div>`,
        );
        w.style.cssText = "position:absolute;inset:0";
        const f = $(".f7", w);
        let v = 0,
          m = 0,
          s = 0,
          mk = null,
          op = null,
          hv = null;
        const DAYS = 28,
          G = () => ({ x: f.clientWidth / 2, y: f.clientHeight / 2 + 4, r: Math.min(f.clientWidth * 0.62, f.clientHeight - 60) * 0.44 }),
          an = (t) => ((t % 1440) / 1440) * TAU - TAU / 4,
          td = () => L.filter((r) => !r.off && r.in > 0 && r.in < 1440).sort((a, b) => a.in - b.in),
          rp = () => L.filter((r) => !r.off && r.rep !== "Once"),
          inQ = (t) => t % 1440 >= quiet[0] || t % 1440 < quiet[1],
          occ = (r) => {
            const out = [],
              p = PER(r);
            for (let d = 0; d < DAYS; d++) {
              const wd = (1 + d) % 7;
              if (r.days ? r.days[wd] : (d * 1440 - (r.in + now - ((r.in + now) % 1440))) % p === 0 && d * 1440 >= r.in - 1440) out.push(d);
            }
            return out;
          };
        let OC = [],
          ROW = [];
        Z.g(f, 9000, () => [0, 0, 0], {
          k: 5,
          part: 26,
          pre: (t, dt) => {
            m = to(m, v, 6, dt);
            if (((f.fr = (f.fr || 0) + 1), f.fr % 5 === 0 || O.reduced)) {
              const z = f.getBoundingClientRect();
              ROW = $$(".la7", w).map((e) => {
                const q = $(".tr", e).getBoundingClientRect();
                return [q.left - z.left, q.top - z.top + q.height / 2, q.width, +e.dataset.id];
              });
            }
          },
          mod: (i, o, t, W, H) => {
            const a = R(i, 1),
              b = R(i, 2),
              q = G(),
              M = a * 1440,
              sel = L[s];
            let x,
              y,
              l,
              em = 0;
            if (i % 6 === 0 && sel && sel.in > 0 && sel.in < 1440) {
              const p = (t * (0.12 + sel.step * 0.08) + b) % 1,
                A = an(now + sel.in);
              x = q.x + Math.cos(A) * q.r + Math.cos(a * TAU) * p * (34 + sel.step * 22);
              y = q.y + Math.sin(A) * q.r + Math.sin(a * TAU) * p * (34 + sel.step * 22);
              l = 0.85 * (1 - p);
            } else {
              const nq = inQ(M),
                un = sel && (M - now + 1440) % 1440 < sel.in;
              const rr = q.r * (1 - b * (nq ? 0.15 : 0.05));
              x = q.x + Math.cos(an(M)) * rr;
              y = q.y + Math.sin(an(M)) * rr;
              l = nq ? 0.22 : un ? 0.8 : 0.36;
              if (Math.abs(M - now) < 5) {
                em = 1;
                l = 1;
              }
            }
            if (m > 0.004) {
              let X2 = a * W,
                Y2 = H / 2,
                L2 = 0;
              const n = ROW.length;
              if (n) {
                const k = (i >> 2) % n,
                  [rx, ry, rw, id] = ROW[k],
                  oc = OC[id] || [];
                if (i % 7 === 0 || !oc.length) {
                  X2 = rx + a * rw;
                  Y2 = ry + 15;
                  L2 = 0.2;
                } else {
                  const d = oc[Math.floor(R(i, 5) * oc.length)],
                    r = 13 * Math.sqrt(b);
                  X2 = rx + ((d + 0.5) / DAYS) * rw + Math.cos(R(i, 6) * TAU) * r;
                  Y2 = ry + Math.sin(R(i, 6) * TAU) * r * 0.9;
                  L2 = (id === op ? 1 : 0.75) - b * 0.35;
                  if (d === 0) {
                    em = m > 0.5;
                  } else if (m > 0.5) em = 0;
                }
                if (Y2 < 64) L2 = 0;
              }
              const u = clamp(m * 1.5 - R(i, 7) * 0.5, 0, 1),
                e = u * u * (3 - 2 * u);
              x = mix(x, X2, e);
              y = mix(y, Y2, e);
              l = mix(l, L2, e);
            }
            o.x = x;
            o.y = y;
            o.b = l;
            o.e = em;
          },
        });
        const hub = () => {
          const r = L[s],
            h = $(".hub7", w);
          if (mk != null) {
            h.innerHTML = `<span class="a-m">${at({ in: mk })}</span><input placeholder="Remind me to" aria-label="Remind me to" /><div class="a-f">${c("Set it", "check", "data-y", "pr")}${c("", "x", 'data-n aria-label="Cancel"')}</div>`;
            const i = $("input", h),
              ok = () => {
                if (!i.value.trim()) return i.focus();
                const q = add(i.value.trim(), mk);
                mk = null;
                s = q.id;
                draw();
                P.undo(`${q.title}: ${at(q)}`, () => {
                  q.off = 1;
                  q.in = -1;
                  draw();
                });
              };
            $("[data-y]", h).onclick = ok;
            $("[data-n]", h).onclick = () => {
              mk = null;
              hub();
            };
            i.onkeydown = (e) => {
              if (e.key === "Enter") ok();
              if (e.key === "Escape") {
                e.stopPropagation();
                mk = null;
                hub();
              }
            };
            return i.focus({ preventScroll: true });
          }
          if (!r || r.in < 0 || r.in > 1440) {
            h.innerHTML = `<h1>Nothing more today</h1><p>Click the ring to place something.</p>`;
            return;
          }
          h.innerHTML = `<h1>${esc(r.title)}</h1><b>${inn(r)}</b><span class="a-m">${at(r)}. ${LOUD[r.step][0]}</span><div class="a-f">${c("Done", "check", "data-ok", "pr")}${c("Snooze", "clock", "data-sn")}${c("", "pen", 'data-op aria-label="Open"')}</div>`;
          $("[data-ok]", h).onclick = () => done(r, draw);
          $("[data-sn]", h).onclick = (e) => snooze(r, draw, e.currentTarget);
          $("[data-op]", h).onclick = () => P.ring(r, draw);
        };
        const pts = () => {
            const q = G();
            $$(".pt7", f).forEach((n) => n.remove());
            let ly = { l: [], r: [] };
            td().forEach((r) => {
              const A = an(now + r.in),
                x = q.x + Math.cos(A) * q.r,
                y = q.y + Math.sin(A) * q.r,
                sd = Math.cos(A) >= 0 ? "r" : "l",
                b = E("button", `pt7 ${sd} ${r.id === s ? "on" : ""}`, f, `<span>${esc(r.title)}<small>${clock((now + r.in) % 1440)}</small></span>`);
              b.dataset.id = r.id;
              b.setAttribute("aria-label", `${r.title}, ${at(r)}`);
              b.style.left = x + "px";
              b.style.top = y + "px";
              const n = ly[sd].filter((z) => Math.abs(z - y) < 46).length;
              if (n) $("span", b).style.marginTop = -46 * n + "px";
              ly[sd].push(y - 46 * n);
            });
          },
          lanes = () => {
            L.forEach((r) => (OC[r.id] = r.rep === "Once" ? [] : occ(r)));
            $(".hs7", w).innerHTML = [0, 7, 14, 21]
              .map((d) => `<span style="left:${((d + 0.5) / DAYS) * 100}%;${d ? "" : "color:var(--now)"}">${d ? P.date(d) : "Today"}</span>`)
              .join("");
            const sc = $(".ln7", w).scrollTop;
            $(".ln7", w).innerHTML = rp()
              .map(
                (r) =>
                  `<section class="la7 ${op === r.id ? "op" : ""}" data-id="${r.id}"><button aria-expanded="${op === r.id}">${esc(r.title)}<small>${
                    r.days && r.rep !== "Every day"
                      ? r.days
                          .map((x, i) => x && D.days[i])
                          .filter(Boolean)
                          .join(", ")
                      : r.rep
                  }, ${clock((now + r.in) % 1440)}</small></button><div class="tr"></div><span class="kp">${r.of2 ? `${r.kept} of ${r.of2} kept` : "new"}</span><div class="ed7"><div><div class="in7">${r.days ? `<div class="a-f">${DW.map((d, i) => `<button class="a-c" data-d="${i}" aria-label="${D.days[i]}" aria-pressed="${!!r.days[i]}" style="width:44px;padding:0;justify-content:center">${d}</button>`).join("")}</div>` : ""}<div class="a-f">${c("", "minus", 'data-t="-15" aria-label="15 minutes earlier"')}<b class="a-l" style="font-weight:400;min-width:58px;text-align:center">${clock((now + r.in) % 1440)}</b>${c("", "plus", 'data-t="15" aria-label="15 minutes later"')}</div><div class="a-f">${LOUD.map((x, i) => c(x[0], "", `data-l="${i}" aria-pressed="${r.step === i}"`)).join("")}</div><div class="a-f">${c("Done", "check", "data-ok")}${c("", "trash", 'data-dl aria-label="Delete"')}</div></div></div></div></section>`,
              )
              .join("");
            $(".ln7", w).scrollTop = sc;
            $$(".la7", w).forEach((e) => {
              const r = L[+e.dataset.id];
              e.firstElementChild.onclick = () => {
                op = op === r.id ? null : r.id;
                $$(".la7", w).forEach((z) => {
                  z.classList.toggle("op", +z.dataset.id === op);
                  z.firstElementChild.setAttribute("aria-expanded", +z.dataset.id === op);
                });
              };
              const on = (k, fn) =>
                $$(`[data-${k}]`, e).forEach(
                  (b) =>
                    (b.onclick = () => {
                      fn(b);
                      O.reduced && O.kick();
                    }),
                );
              on("d", (b) => {
                r.days[+b.dataset.d] ^= 1;
                if (r.days.every(Boolean)) r.rep = "Every day";
                else if (r.rep === "Every day") r.rep = "Every week";
                if (!r.days.some(Boolean)) r.days[+b.dataset.d] = 1;
                lanes();
                $(`.la7[data-id="${r.id}"] [data-d="${b.dataset.d}"]`, w).focus();
              });
              on("t", (b) => {
                r.in = Math.max(5, r.in + +b.dataset.t);
                lanes();
              });
              on("l", (b) => {
                r.step = +b.dataset.l;
                lanes();
              });
              on("ok", () => done(r, draw));
              on("dl", () => {
                r.off = 1;
                draw();
                P.undo(`${r.title} deleted`, () => {
                  r.off = 0;
                  draw();
                });
              });
            });
          };
        const draw = (n) => {
          const l = td();
          if (n) {
            s = n.id;
            if (n.rep !== "Once" && v) op = n.id;
          }
          if (!l.includes(L[s])) s = l[0] ? l[0].id : -1;
          hub();
          pts();
          lanes();
          $(".sm7", w).textContent = v ? "The next four weeks. Open a lane to change it." : "The next 24 hours. The dim part is quiet time.";
          O.reduced && O.kick();
        };
        const mm = (e) => {
            const z = f.getBoundingClientRect(),
              q = G(),
              dx = e.clientX - z.left - q.x,
              dy = e.clientY - z.top - q.y;
            return [((((Math.atan2(dy, dx) + TAU / 4) / TAU + 1) % 1) * 1440 - now + 1440) % 1440 || 1, Math.hypot(dx, dy) / q.r];
          },
          gh = $(".gh7", f);
        f.onpointermove = (e) => {
          if (v) return;
          const [t, r] = mm(e),
            on = r > 0.8 && r < 1.16 && !e.target.closest(".pt7");
          gh.style.opacity = on ? 1 : 0;
          f.style.cursor = on ? "copy" : "";
          if (on) {
            const q = G(),
              k = Math.round(t / 5) * 5,
              A = an(now + k);
            gh.style.left = q.x + Math.cos(A) * q.r * 0.82 + "px";
            gh.style.top = q.y + Math.sin(A) * q.r * 0.82 + "px";
            gh.textContent = clock((now + k) % 1440);
            hv = k;
          } else hv = null;
        };
        f.onpointerleave = () => (gh.style.opacity = 0);
        f.addEventListener("pointerdown", (e) => {
          const b = e.target.closest(".pt7");
          if (v || e.button) return;
          if (!b) {
            if (hv != null) {
              e.preventDefault();
              mk = hv;
              hub();
            }
            return;
          }
          s = +b.dataset.id;
          mk = null;
          const r = L[s],
            o = r.in;
          let mv = 0;
          const M = (q) => {
              if (!mv && Math.hypot(q.clientX - e.clientX, q.clientY - e.clientY) < 5) return;
              mv = 1;
              r.in = Math.max(5, Math.round(mm(q)[0] / 5) * 5);
              hub();
              pts();
            },
            u = () => {
              removeEventListener("pointermove", M);
              removeEventListener("pointerup", u);
              draw();
              if (mv && r.in !== o)
                P.undo(`${r.title}: ${at(r)}`, () => {
                  r.in = o;
                  draw();
                });
            };
          addEventListener("pointermove", M);
          addEventListener("pointerup", u);
        });
        f.addEventListener("keydown", (e) => {
          const b = e.target.closest(".pt7");
          if (!b) return;
          s = +b.dataset.id;
          const d = { ArrowRight: 5, ArrowLeft: -5 }[e.key];
          if (d) {
            e.preventDefault();
            L[s].in = clamp(L[s].in + d, 5, 1435);
            draw();
            $(`.pt7[data-id="${s}"]`, f).focus();
          }
          if (e.key === "Enter") {
            draw();
          }
        });
        $("[data-new]", w).onclick = () => compose(draw);
        $(".mid", bar).innerHTML = P.seg(["Today", "Repeating"]);
        const q0 = +new URLSearchParams(location.search).get("tab") === 2 ? 1 : 0;
        P.sw(
          $(".mid .a-sw", bar),
          (i) => {
            v = i;
            w.className = i ? "rp7" : "rg7";
            pg.dataset.tab = i;
            P.unsheet && P.unsheet();
            draw();
          },
          q0,
        );
        v = q0;
        w.className = v ? "rp7" : "rg7";
        draw();
        new ResizeObserver(draw).observe(f);
        addEventListener("keydown", (e) => {
          if (/^[12]$/.test(e.key) && !/INPUT|TEXTAREA/.test(e.target.tagName)) $$(".mid .a-sw button", bar)[+e.key - 1].click();
        });
      },
    },
  ]);
})();
