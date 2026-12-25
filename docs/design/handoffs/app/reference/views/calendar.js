/* Calendar: the shape of days, and where new things fit. Events marked as calendar are examples, nothing is connected. */
(function () {
  const { ic, $, $$, clamp, dur, clock, now } = O,
    { esc, c, g } = P,
    E = X.E,
    SH = D.week.map((l, d) => l.map((e) => ({ ...e, d, id: d + "-" + e.id }))).flat(),
    copy = () => SH,
    load = (L, d) => L.filter((e) => e.d === d && e.k !== "deadline").reduce((a, e) => a + e.e - e.s, 0),
    hit = (L, e) => L.find((o) => o !== e && o.d === e.d && o.k !== "deadline" && e.k !== "deadline" && o.s < e.e && o.e > e.s),
    NM = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const nav = `<div class="a-f">${c("", "left", 'aria-label="Week before" data-wk="-1"')}<span class="a-l wkn">21 to 27 December</span>${c("", "right", 'aria-label="Next week" data-wk="1"')}</div>`,
    wk = (bar) => $$("[data-wk]", bar).forEach((b) => (b.onclick = () => O.toast("This reference holds one week")));
  const EV = `.e0{position:absolute;left:4px;right:4px;border-radius:9px;padding:6px 11px;overflow:hidden;color:var(--hi);font-size:15px;line-height:1.2;background:linear-gradient(160deg,#36373c,#27282c);box-shadow:0 6px 12px #0008,inset 0 1px 0 rgba(var(--warm),.2);cursor:grab;touch-action:none;text-align:left;display:block;z-index:2;transition:background .2s} .e0:hover{background:#3d3e44} .e0 small{display:block;color:#aaa69e;font-size:13.5px;margin-top:2px;white-space:nowrap} .e0.event{background:#151618;box-shadow:inset 0 0 0 1px rgba(var(--warm),.3)} .e0.block{background:#17181a80;box-shadow:inset 0 0 0 1px rgba(var(--warm),.16)} .e0.deadline{border-radius:0;background:none;box-shadow:none;border-top:2px solid var(--pp);padding:4px 6px} .e0.nw{box-shadow:0 6px 12px #0008,inset 3px 0 0 var(--now)} .e0.cf{box-shadow:inset 0 0 0 1.5px #c9674b} .e0.gh{z-index:9} .e0.xs{padding-top:0;padding-bottom:0;white-space:nowrap;font-size:14px;display:flex;align-items:center;gap:8px} .e0.xs small{margin:0} .rs0{position:absolute;left:0;right:0;bottom:0;height:9px;cursor:ns-resize} .nl0{position:absolute;left:0;right:0;height:1.5px;background:var(--now);z-index:1;pointer-events:none} .hr1{position:absolute;color:var(--mu);font-size:14px;translate:0 -50%} `;
  /* one time grid for a set of day columns. Drag moves between days, the lower edge changes the length, empty time adds */
  const grid = (root, L, { from = 420, to = 1380, cols, on, narrow }) => {
    const y = (m, h) => ((m - from) / (to - from)) * h;
    const draw = () =>
      cols().forEach((z) => {
        const d = +z.dataset.day,
          h = z.clientHeight,
          thin = narrow && narrow(d);
        $$(".e0,.nl0", z).forEach((n) => n.remove());
        L.filter((e) => e.d === d).forEach((e) => {
          const H = Math.max(e.k === "deadline" ? 28 : 21, y(e.e, h) - y(e.s, h) - 3),
            b = E(
              "div",
              `e0 ${e.k} ${H < 50 ? "xs" : ""} ${hit(L, e) ? "cf" : ""} ${d === 1 && e.s <= now && e.e > now ? "nw" : ""}`,
              z,
              thin
                ? ""
                : `${esc(e.t)}${H < 21 ? "" : `<small>${e.k === "deadline" ? clock(e.s) : H < 50 ? clock(e.s) : clock(e.s) + " to " + clock(e.e)}</small>`}<i class="rs0"></i>`,
            );
          b.style.top = y(e.s, h) + "px";
          b.style.height = H + "px";
          b.dataset.id = e.id;
          if (!thin) {
            b.tabIndex = 0;
            b.setAttribute("role", "button");
            b.setAttribute("aria-label", `${e.t}, ${NM[d]} ${clock(e.s)} to ${clock(e.e)}. Arrows move it, shift and up or down change its length.`);
          }
        });
        if (d === 1 && now >= from) {
          const n = E("i", "nl0", z);
          n.style.top = y(now, h) + "px";
        }
      });
    const done = () => {
      draw();
      on && on();
    };
    root.addEventListener("pointerdown", (ev) => {
      const z = ev.target.closest("[data-day]"),
        b = ev.target.closest(".e0");
      if (!z || ev.button || (narrow && narrow(+z.dataset.day))) return;
      const h = z.clientHeight,
        m = (p) => from + ((p.clientY - z.getBoundingClientRect().top) / h) * (to - from),
        m0 = m(ev);
      let e = b && L.find((q) => q.id === b.dataset.id),
        fresh = 0,
        size = ev.target.classList.contains("rs0");
      const o = e && { ...e };
      let mv = 0;
      if (e && e.k === "event") return on && on(e);
      const move = (p) => {
          if (!mv && Math.abs(p.clientY - ev.clientY) + Math.abs(p.clientX - ev.clientX) < 5) return;
          if (!mv && !e) {
            e = { id: "n" + Math.random(), t: "New block", k: "task", d: +z.dataset.day, s: Math.floor(m0 / 15) * 15, e: 0 };
            fresh = 1;
            size = 1;
            L.push(e);
          }
          mv = 1;
          const st = p.shiftKey ? 1 : 15,
            q = m(p);
          if (size) e.e = clamp(Math.round(q / st) * st, e.s + 15, to);
          else {
            const l = o.e - o.s;
            e.s = clamp(Math.round((o.s + q - m0) / st) * st, from, to - l);
            e.e = e.s + l;
            const t = document
              .elementsFromPoint(p.clientX, p.clientY)
              .map((n) => n.closest("[data-day]"))
              .find(Boolean);
            if (t && !(narrow && narrow(+t.dataset.day) && 0)) e.d = +t.dataset.day;
          }
          done();
        },
        up = () => {
          removeEventListener("pointermove", move);
          removeEventListener("pointerup", up);
          removeEventListener("pointercancel", up);
          if (!mv) return on && on(e || null);
          done();
          const x = hit(L, e);
          P.undo(`${e.t}: ${NM[e.d]}, ${clock(e.s)} to ${clock(e.e)}${x ? `. Overlaps ${x.t}` : ""}`, () => {
            fresh ? L.splice(L.indexOf(e), 1) : Object.assign(e, o);
            done();
          });
        };
      addEventListener("pointermove", move);
      addEventListener("pointerup", up);
      addEventListener("pointercancel", up);
    });
    root.addEventListener("keydown", (ev) => {
      const b = ev.target.closest(".e0"),
        e = b && L.find((q) => q.id === b.dataset.id),
        k = ev.key;
      if (!e) return;
      if (k === "Enter") return on && on(e);
      if (!/^Arrow/.test(k) || e.k === "event") return;
      ev.preventDefault();
      const v = /Up|Left/.test(k) ? -1 : 1;
      if (/Left|Right/.test(k)) e.d = clamp(e.d + v, 0, 6);
      else if (ev.shiftKey) e.e = clamp(e.e + v * 15, e.s + 15, to);
      else {
        e.s += v * 15;
        e.e += v * 15;
      }
      done();
      $(`.e0[data-id="${e.id}"]`, root)?.focus();
    });
    new ResizeObserver(draw).observe(root);
    draw();
    return { draw, y };
  };
  const free = (L, d, min, a = 480, b = 1320) => {
    let t = d === 1 ? Math.max(a, now) : a;
    const out = [];
    L.filter((e) => e.d === d && e.k !== "deadline")
      .sort((p, q) => p.s - q.s)
      .forEach((e) => {
        if (e.s - t >= min) out.push([t, Math.min(e.s, b)]);
        t = Math.max(t, e.e);
      });
    if (b - t >= min) out.push([t, b]);
    return out;
  };
  P.cal = { SH, EV, grid, free, hit, load, NM };
  P.keep("calendar", [
    {
      name: "One day wide",
      why: "The day you are in takes most of the space and the others fold to thin strips. Press a strip and the week slides.",
      mid: nav,
      tip: "Press a thin day to open it. Drag a block onto a thin day to move it there. Left and right arrows change the day.",
      css: `${EV} .w2{position:absolute;inset:6px 24px 22px;display:flex;gap:9px} .dy2{position:relative;flex:1;min-width:0;border-radius:14px;overflow:hidden;transition:flex .6s var(--e);background:#141517;box-shadow:inset 2px 4px 12px #0009} .dy2.op{flex:7.5;background:linear-gradient(160deg,#242528,#1a1b1e);box-shadow:0 16px 30px #0008,inset 0 1px 0 rgba(var(--warm),.12)} .hb2{position:absolute;inset:0;width:100%;z-index:6;padding:16px 4px;text-align:center;color:var(--mu);font-size:16px;display:flex;flex-direction:column;align-items:center} .hb2 b{font-weight:300;font-size:26px;color:var(--hi)} .td .hb2,.td .hb2 b{color:var(--now)} .dy2:not(.op):hover{background:#1f2023} .op .hb2{display:none} .dy2 [data-day]{position:absolute;left:4px;right:4px;top:92px;bottom:12px} .op [data-day]{left:86px;right:300px;top:20px;bottom:20px} .dy2:not(.op) .e0{left:8px;right:8px;pointer-events:none;border-radius:4px;box-shadow:none;background:#45464b} .dy2:not(.op) .e0.event{background:none;box-shadow:inset 0 0 0 1px rgba(var(--warm),.32)} .dy2:not(.op) .e0.deadline{background:none;border-radius:0} .sd2{position:absolute;right:22px;top:22px;bottom:22px;width:252px;display:none;flex-direction:column;gap:12px;animation:a-in .6s .15s both var(--e)} .op .sd2{display:flex} .hrs2{display:none} .op .hrs2{display:block;position:absolute;left:22px;top:20px;bottom:20px;width:50px} .op .e0{font-size:17px} .op .e0:not(.xs){padding:9px 14px} .di2{height:150px}`,
      html: () =>
        `<div class="w2">${D.days.map((d, i) => `<section class="dy2 ${i === 1 ? "td" : ""}" data-n="${i}"><button class="hb2" aria-label="Open ${NM[i]}">${d}<b>${21 + i}</b></button><div class="hrs2">${[8, 10, 12, 14, 16, 18, 20, 22].map((h) => `<span class="hr1" style="top:${((h * 60 - 420) / 960) * 100}%">${clock(h * 60)}</span>`).join("")}</div><div data-day="${i}"></div><aside class="sd2"></aside></section>`).join("")}</div>`,
      run(pg, bar, api) {
        wk(bar);
        const L = copy();
        let o = 1;
        const w = $(".w2", pg),
          side = () => {
            const l = L.filter((e) => e.d === o),
              m = load(L, o),
              f = free(L, o, 30),
              sd = $(".op .sd2", w);
            sd.innerHTML = `<h1 class="a-h" style="font-size:34px">${o === 1 ? "Today" : NM[o]}</h1><p>${dur(m)} planned, ${f.length ? `free from ${clock(Math.ceil(f[0][0] / 5) * 5)}` : "no room left"}.</p>${g("path", 1, { n: 5, b: 0.6, cls: "di2", p: [...Array(25)].map((_, i) => O.field.energy(o, 7 + i * 0.67).toFixed(2)).join() })}<p class="a-m">Usual energy, 07:00 to 23:00 (example)</p><span class="a-g"></span>`;
          };
        const op = (d) => {
          o = clamp(d, 0, 6);
          $$(".dy2", w).forEach((n, i) => n.classList.toggle("op", i === o));
          T.draw();
          side();
          setTimeout(T.draw, 620);
          P.find && P.find(pg, o, null, op);
        };
        $$(".dy2", w)[1].classList.add("op");
        const T = grid(w, L, {
          cols: () => $$("[data-day]", w),
          narrow: (d) => d !== o,
          on: (e) => {
            side();
            hook();
            e &&
              e.t &&
              P.event(e, () => {
                T.draw();
                side();
                hook();
              });
          },
        });
        const hook = () =>
          P.find &&
          P.find(
            pg,
            o,
            () => {
              T.draw();
              side();
              hook();
            },
            op,
          );
        op(1);
        $$(".hb2", w).forEach((b, i) => (b.onclick = () => op(i)));
        addEventListener("keydown", (e) => {
          if (/INPUT|TEXTAREA/.test(e.target.tagName) || e.target.closest(".e0")) return;
          if (e.key === "ArrowRight") op(o + 1);
          if (e.key === "ArrowLeft") op(o - 1);
        });
        P.live(pg, 2600);
        return (a) => {
          op(a ?? o);
          hook();
        };
      },
    },
    {
      name: "Month and day",
      why: "The month as sand. Heavy days hold more grain, and the chosen one is written out beside it.",
      mid: `<div class="a-f">${c("", "left", 'aria-label="Month before" data-m="-1"')}<span class="a-l mn3" style="min-width:150px;text-align:center"></span>${c("", "right", 'aria-label="Next month" data-m="1"')}</div>`,
      tip: "Click a day. Drag an entry from the right onto another day.",
      css: `.mo3{position:absolute;left:24px;right:420px;top:4px;bottom:22px;display:grid;grid-template-rows:auto 1fr} .wd3{display:grid;grid-template-columns:repeat(7,1fr);color:var(--mu);font-size:15px;padding:4px 12px 10px} .gd3{display:grid;grid-template-columns:repeat(7,1fr);grid-auto-rows:1fr;gap:7px} .x3{position:relative;border-radius:11px;background:#1d1e21;text-align:left;padding:10px 13px;color:var(--hi);font-size:20px;font-weight:300;overflow:hidden;display:flex;flex-direction:column;align-items:flex-start;transition:background .2s,box-shadow .2s} .x3:hover{background:#28292d} .x3.o{color:#6f6d68;background:none} .x3.td{color:var(--now)} .x3[aria-pressed=true]{box-shadow:inset 0 0 0 1.5px var(--pp)} .x3 i{position:absolute;left:0;right:0;bottom:0;top:36%} .x3 small{margin-top:auto;font-size:14px;font-weight:400;color:var(--hi);z-index:2;position:relative;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-shadow:0 0 5px #101113,0 0 3px #101113,0 0 8px #101113} .sd3{position:absolute;right:24px;top:6px;bottom:22px;width:372px;padding:28px 18px 18px;display:flex;flex-direction:column;gap:14px} .sd3>:is(h1,p){padding:0 12px} .sd3 .a-r{min-height:62px} .sd3 .a-r small{min-width:46px}`,
      html: () =>
        `<div class="mo3"><div class="wd3">${D.days.map((d) => `<span>${d}</span>`).join("")}</div><div class="gd3"></div></div><aside class="sd3 a-sl"></aside>`,
      run(pg, bar, api) {
        const W = 864e5,
          base = Date.UTC(2026, 11, 21);
        let m = 11,
          s = Date.UTC(2026, 11, 22);
        const mem = {},
          key = (t) => {
            if (mem[t]) return mem[t];
            const d = Math.round((t - base) / W);
            let l;
            if (d >= 0 && d < 7) return SH.filter((e) => e.d === d);
            else {
              const n = Math.floor(O.jitter(d, 4) * 4),
                N = ["Gym", "Seminar", "core, planner", "Lunch with Ola", "Library", "Velvet call", "Long run", "Groceries"];
              l =
                d > 24 && d % 7
                  ? []
                  : [...Array(n)].map((_, i) => {
                      const st = 540 + i * 170 + Math.floor(O.jitter(d, i) * 5) * 15;
                      return {
                        t: N[Math.floor(O.jitter(d, i + 9) * 8)],
                        s: st,
                        e: st + 45 + Math.floor(O.jitter(d, i + 3) * 5) * 15,
                        k: i % 3 ? "task" : "event",
                      };
                    });
            }
            return (mem[t] = l);
          },
          sum = (l) => l.reduce((a, e) => a + e.e - e.s, 0),
          dw = (t) => {
            const d = Math.round((t - base) / W);
            return d >= 0 && d < 7 ? d : null;
          },
          nm = (t, o) => new Date(t).toLocaleString("en-GB", { ...o, timeZone: "UTC" });
        const draw = () => {
          const f = Date.UTC(2026, m, 1),
            st = f - ((new Date(f).getUTCDay() + 6) % 7) * W,
            n = Math.ceil((((new Date(f).getUTCDay() + 6) % 7) + new Date(Date.UTC(2026, m + 1, 0)).getUTCDate()) / 7) * 7;
          $(".mn3", bar).textContent = nm(f, { month: "long", year: "numeric" });
          $(".gd3", pg).innerHTML = [...Array(n)]
            .map((_, i) => {
              const t = st + i * W,
                l = key(t),
                v = clamp(sum(l) / 480, 0, 1),
                o = new Date(t).getUTCMonth() !== new Date(f).getUTCMonth(),
                dl = l.find((e) => e.k === "deadline");
              return `<button class="x3 ${o ? "o" : ""} ${t === base + W ? "td" : ""}" data-t="${t}" data-drop="${t}" aria-pressed="${t === s}" aria-label="${nm(t, { day: "numeric", month: "long" })}, ${dur(sum(l))} planned">${new Date(t).getUTCDate()}${g("vess", o ? 0 : v * 0.95, { n: o ? 0.02 : 0.05 + v * 1.6, b: t < base + W ? 0.4 : 0.65, s: i })}${dl ? `<small>${dl.t}</small>` : ""}</button>`;
            })
            .join("");
          $$(".x3", pg).forEach(
            (b) =>
              (b.onclick = () => {
                s = +b.dataset.t;
                draw();
                $(`[data-t="${s}"]`, pg)?.focus({ preventScroll: true });
              }),
          );
          const l = key(s).sort((a, b) => a.s - b.s);
          $(".sd3", pg).innerHTML =
            `<h1 class="a-h">${s === base + W ? "Today" : nm(s, { weekday: "long" })}</h1><p>${nm(s, { day: "numeric", month: "long" })}${l.length ? `, ${dur(sum(l))} planned` : ""}</p><div class="a-g a-sc">${l.map((e, i) => `<div class="a-r a-dr" tabindex="0" data-e="${i}"><small>${clock(e.s)}</small><span>${esc(e.t)}</span><small>${e.k === "deadline" ? "deadline" : dur(e.e - e.s)}</small></div>`).join("") || `<p class="a-m" style="padding:0 12px">Nothing planned. A good day to leave alone.</p>`}</div><div class="a-f">${P.b("Add", "plus", "data-add")}${dw(s) != null ? c("Open the day", "arrow", "data-dy") : ""}</div>`;
          const dy = $("[data-dy]", pg);
          if (dy) dy.onclick = () => api && api.go("Day", dw(s));
          Z.wire($(".sd3", pg), "rise");
          $("[data-add]", pg).onclick = () => {
            const d = dw(s),
              e = { id: "a" + Math.random(), t: "New block", k: "task", d, s: 1080, e: 1140 };
            if (d != null) SH.push(e);
            else key(s).push(e);
            draw();
            P.event(e, draw);
          };
          $$(".x3", pg).forEach((n) => (n.ondblclick = () => dw(+n.dataset.t) != null && api && api.go("Day", dw(+n.dataset.t))));
        };
        draw();
        P.live(pg, 7000, { part: 20 });
        $$("[data-m]", bar).forEach(
          (b) =>
            (b.onclick = () => {
              m += +b.dataset.m;
              draw();
            }),
        );
        P.drag(pg, ".a-dr", {
          click: (el) => P.event(key(s).sort((a, b) => a.s - b.s)[+el.dataset.e], draw),
          drop: (el, z) => {
            const a = key(s),
              b = key(+z.dataset.drop),
              e = a[+el.dataset.e];
            const dn = (t) => Math.round((t - base) / W),
              from = s,
              tt = +z.dataset.drop,
              put = (x, y) => {
                const p = dn(x),
                  q = dn(y);
                if (p >= 0 && p < 7) SH.splice(SH.indexOf(e), 1);
                else {
                  const k = key(x);
                  k.splice(k.indexOf(e), 1);
                }
                if (q >= 0 && q < 7) {
                  e.d = q;
                  e.id ||= "m" + Math.random();
                  SH.push(e);
                } else key(y).push(e);
              };
            if (from === tt) return;
            put(from, tt);
            draw();
            P.undo(`${e.t}: ${nm(+z.dataset.drop, { weekday: "long", day: "numeric", month: "long" })}`, () => {
              put(tt, from);
              draw();
            });
          },
        });
        $(".gd3", pg).onkeydown = (e) => {
          const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key],
            l = $$(".x3", pg),
            i = l.indexOf(e.target);
          if (d && l[i + d]) {
            e.preventDefault();
            l[i + d].focus();
          }
        };
        return typeof draw === "function" ? draw : 0;
      },
    },
  ]);
})();
