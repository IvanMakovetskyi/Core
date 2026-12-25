/* Calendar, round two. Week for planning with a finder for free time, month for the shape, day for the exact minute. */
(function () {
  const { ic, $, $$, clamp, dur, clock, now } = O,
    { esc, c, g } = P,
    { SH, EV, grid, free, hit, load, NM } = P.cal,
    E = X.E,
    R = K.R,
    TAU = Z.TAU,
    KN = { task: "Task", event: "From a calendar (example)", block: "Protected time", deadline: "Deadline" };
  const dn = (d) => (d === 1 ? "Today" : NM[d]),
    openings = ({ len, a, b, best, we }) => {
      const ops = [],
        sc = (d, t) => 2 - Math.abs(t - 990) / 600 - load(SH, d) / 500 - d * 0.05 - (t % 30 ? 0.3 : 0);
      for (let d = 1; d < 7; d++) {
        if (!we && d > 4) continue;
        free(SH, d, len, a, b).forEach(([p, q]) =>
          (best && p < 720 && q > 600
            ? [
                [p, 600],
                [720, q],
              ]
            : [[p, q]]
          ).forEach(([x, y]) => {
            x = Math.ceil(x / 15) * 15;
            if (y - x < len) return;
            let bt = x,
              v = -9;
            for (let t = x; t <= y - len; t += 15) {
              const k = sc(d, t);
              if (k > v) {
                v = k;
                bt = t;
              }
            }
            ops.push({ d, a: x, b: y, t: bt, v });
          }),
        );
      }
      return ops.sort((x, y) => y.v - x.v);
    };
  const book = (o, title, re, len) => {
    const e = { id: "b" + Math.random(), t: title || "Busy", k: "task", d: o.d, s: o.t, e: o.t + len };
    SH.push(e);
    re(e);
    P.undo(`${e.t}: ${NM[e.d]} ${clock(e.s)}`, () => {
      SH.splice(SH.indexOf(e), 1);
      re();
    });
    return e;
  };
  /* one block of time in the side sheet */
  P.event = (e, re) => {
    let B;
    const ro = e.k === "event",
      set = (o, w) => {
        const old = Object.fromEntries(Object.keys(o).map((k) => [k, e[k]]));
        Object.assign(e, o);
        re();
        dr();
        w &&
          P.undo(`${e.t}: ${w}`, () => {
            Object.assign(e, old);
            re();
          });
      },
      st = (k, by) => c("", by < 0 ? "minus" : "plus", `data-n="${k}" data-by="${by}" aria-label="${k} ${by < 0 ? "earlier" : "later"}"`),
      dr = () => {
        if (!B?.isConnected) return;
        const x = e.d != null && hit(SH, e);
        B.innerHTML = `<p class="a-m">${KN[e.k]}</p><input class="a-t" value="${esc(e.t)}" ${ro ? "readonly" : ""} aria-label="Title" style="font-size:27px;width:calc(100% - 40px)" /><p style="margin-top:-6px">${e.d != null ? `${dn(e.d)}, ` : ""}${clock(e.s)}${e.k === "deadline" ? "" : ` to ${clock(e.e)}, ${dur(e.e - e.s)}`}</p>${x ? `<div class="a-r" style="background:#c9674b26;color:#fff">${ic("warn")}<span>Overlaps ${esc(x.t)}</span>${c("Move it", "", "data-mv")}</div>` : ""}${ro ? `<p>Change this in the calendar it comes from.</p>` : `<div style="display:grid;grid-template-columns:1fr auto auto auto;gap:8px 6px;align-items:center;font-size:16.5px"><span>Starts</span>${st("s", -5)}<b style="font-weight:300;font-size:22px;color:#fff;min-width:64px;text-align:center">${clock(e.s)}</b>${st("s", 5)}<span>Length</span>${st("e", -5)}<b style="font-weight:300;font-size:22px;color:#fff;min-width:64px;text-align:center">${dur(e.e - e.s)}</b>${st("e", 5)}</div><div class="lns">${e.d != null ? P.line("Day", dn(e.d), "d", "calendar") : ""}${P.line("Kind", KN[e.k], "k", "tag")}${P.line("Repeats", e.rep || "Once", "r", "repeat")}${P.line("Reminder", e.rem || "10 minutes before", "m", "bell")}</div>`}<h3>That day</h3><div style="position:relative;height:26px;background:#101113;border-radius:7px">${SH.filter(
          (q) => q.d === e.d && q.k !== "deadline",
        )
          .map(
            (q) =>
              `<i style="position:absolute;top:3px;bottom:3px;border-radius:4px;left:${((q.s - 420) / 960) * 100}%;width:${Math.max(0.8, ((q.e - q.s) / 960) * 100)}%;background:${q === e ? "#ece6db" : "#494a50"}"></i>`,
          )
          .join(
            "",
          )}</div><span class="a-g"></span>${ro ? "" : `<div class="a-f">${P.b("Start now", "focus", 'data-work="Timer started"', "pp")}${c("Delete", "trash", "data-dl")}</div>`}`;
        Z.wire(B);
        $("input", B).onchange = (v) => {
          e.t = v.target.value.trim() || e.t;
          re();
        };
        let h;
        $$("[data-n]", B).forEach((b) => {
          const go = () => {
            const v = +b.dataset.by;
            if (b.dataset.n === "s") {
              e.s = clamp(e.s + v, 0, 1380);
              e.e = e.e + v;
            } else e.e = Math.max(e.s + 5, e.e + v);
            re();
          };
          b.onclick = () => {
            go();
            dr();
            $(`[data-n="${b.dataset.n}"][data-by="${b.dataset.by}"]`, B).focus();
          };
        });
        P.lines(B, {
          d: [D.days.map((_, i) => dn(i)), (i) => set({ d: i }, NM[i])],
          k: [["Task", "Protected time", "Deadline"], (i) => set({ k: ["task", "block", "deadline"][i] })],
          r: [["Once", "Every day", "Every week", "Weekdays"], (_, x) => set({ rep: x })],
          m: [["None", "At the start", "10 minutes before", "1 hour before"], (_, x) => set({ rem: x })],
        });
        const mv = $("[data-mv]", B);
        if (mv)
          mv.onclick = () => {
            const o = openings({ len: e.e - e.s, a: 480, b: 1320, best: 0, we: 1 })[0];
            o && set({ d: o.d, s: o.t, e: o.t + e.e - e.s }, `${NM[o.d]} ${clock(o.t)}`);
          };
        const dl = $("[data-dl]", B);
        if (dl)
          dl.onclick = () => {
            const i = SH.indexOf(e);
            P.unsheet();
            if (i >= 0) SH.splice(i, 1);
            re();
            P.undo(`${e.t} deleted`, () => {
              SH.push(e);
              re();
            });
          };
      };
    P.sheet("", {
      on: (b) => {
        B = b;
        dr();
      },
    });
  };

  /* CA6: finding time opens inside the week, and every free place starts to glow */
  const F = { on: 0, len: 60, a: 540, b: 1260, best: 1, we: 1, s: 0, what: "Coffee with Ola" };
  let ops = [],
    RE,
    OP;
  const week6 = {
    ...P.V["One day wide"],
    n: "Week",
    mid: P.V["One day wide"].mid,
    right: P.b("Find a time", "search", "data-fd", "pp"),
    css:
      P.V["One day wide"].css +
      ` .w2{transition:left .55s cubic-bezier(.2,1,.3,1)} .fd .w2{left:368px} .q6{position:absolute;left:24px;top:6px;bottom:22px;width:330px;padding:24px 20px 16px;display:flex;flex-direction:column;gap:16px;translate:-370px 0;opacity:0;transition:translate .55s cubic-bezier(.2,1,.3,1),opacity .3s;visibility:hidden} .fd .q6{translate:0;opacity:1;visibility:visible} .q6 .ln{display:flex;gap:4px} .q6 .ln .a-c{flex:1;justify-content:center;padding:0} .q6 h2{margin-bottom:-6px} .q6 .a-r em{font-style:normal;width:26px;font-weight:200;font-size:26px;color:#fff} .op6{position:absolute;left:3px;right:3px;border-radius:8px;z-index:7;color:#fff;text-align:left;padding:7px 10px;font-size:15px;transition:background .2s,box-shadow .2s;box-shadow:inset 0 0 0 1px rgba(var(--warm),.16);animation:a-in .5s both;overflow:hidden} .op6>i{position:absolute;inset:2px} .op6 span{position:relative;z-index:2;text-shadow:0 0 5px #17181a,0 0 5px #17181a} .op6:is(:hover,.on){background:rgba(var(--warm),.12);box-shadow:inset 0 0 0 1.5px rgba(var(--warm),.75)} .dy2:not(.op) .op6{padding:4px 0;text-align:center} @media(max-width:1240px){.fd .sd2{display:none!important} .fd .op [data-day]{right:20px}}`,
    html: () =>
      P.V["One day wide"].html() +
      `<aside class="q6 a-sl a-sc"><input class="a-w" value="${F.what}" aria-label="What for" /><div class="ln">${["30m", "1h", "1h 30m", "2h"].map((n, i) => `<button class="a-c" data-i="${i}">${n}</button>`).join("")}</div><h2 class="a-m hr"></h2><div class="s1"></div><div class="s2"></div><div>${P.tog("Keep my best hours", "10:00 to 12:00 stays free", 1)}${P.tog("Weekend too", "", 1)}</div><div class="a-g rk"></div>${P.b("Book it", "check", "data-bk", "pp")}</aside>`,
    run(b, s, api) {
      const q = $(".q6", b);
      $("[data-wk]", s) && 0;
      const paint = (P.find = (pg, o, re, op) => {
        if (pg !== b) return;
        if (re) RE = re;
        if (op) OP = op;
        $$(".op6", b).forEach((n) => n.remove());
        if (!F.on) return;
        ops = openings(F);
        F.s = clamp(F.s, 0, Math.max(0, ops.length - 1));
        $$("[data-day]", b).forEach((z) => {
          const d = +z.dataset.day,
            wide = z.closest(".dy2").classList.contains("op");
          ops.forEach((k, i) => {
            if (k.d !== d) return;
            const n = E(
              "button",
              `op6 ${i === F.s ? "on" : ""}`,
              z,
              `${g("dust", 1, { n: (wide ? 2 : 1) * ((k.b - k.a) / 110), b: i === F.s ? 1 : i < 3 ? 0.75 : 0.35 })}<span>${wide ? `${clock(k.a)} to ${clock(k.b)}` : i < 3 ? i + 1 : ""}</span>`,
            );
            n.style.top = ((k.a - 420) / 960) * 100 + "%";
            n.style.height = ((k.b - k.a) / 960) * 100 + "%";
            n.setAttribute("aria-label", `${NM[d]}, free ${clock(k.a)} to ${clock(k.b)}`);
            n.onclick = (e) => {
              e.stopPropagation();
              F.s = i;
              OP(d);
            };
            n.onpointerdown = (e) => e.stopPropagation();
          });
        });
        $(".hr", q).textContent = `Between ${clock(F.a)} and ${clock(F.b)}`;
        $(".rk", q).innerHTML =
          ops
            .slice(0, 4)
            .map(
              (k, i) =>
                `<button class="a-r" data-o="${i}" aria-pressed="${i === F.s}"><em>${i + 1}</em><span>${dn(k.d)}</span><small>${clock(k.t)} to ${clock(k.t + F.len)}</small></button>`,
            )
            .join("") || `<p>No gap that long. Try a shorter time or more hours.</p>`;
        $$("[data-o]", q).forEach(
          (n) =>
            (n.onclick = () => {
              F.s = +n.dataset.o;
              OP(ops[F.s].d);
            }),
        );
        $("[data-bk]", q).disabled = !ops.length;
        O.reduced && O.kick();
      });
      const d = P.V["One day wide"].run(b, s, api),
        again = () => paint(b, 0);
      P.pick(
        $(".ln", q),
        (i) => {
          F.len = [30, 60, 90, 120][i];
          F.s = 0;
          again();
        },
        1,
      );
      P.sli($(".s1", q), {
        v: (F.a - 480) / 840,
        label: "From",
        say: (v) => clock(480 + Math.round(v * 56) * 15),
        on: (v) => {
          F.a = Math.min(F.b - 60, 480 + Math.round(v * 56) * 15);
          again();
        },
      });
      P.sli($(".s2", q), {
        v: (F.b - 480) / 840,
        label: "Until",
        say: (v) => clock(480 + Math.round(v * 56) * 15),
        on: (v) => {
          F.b = Math.max(F.a + 60, 480 + Math.round(v * 56) * 15);
          again();
        },
      });
      P.togs(q, (t, v) => {
        t === $$(".a-tg", q)[0] ? (F.best = v) : (F.we = v);
        again();
      });
      const bt = $("[data-fd]", s);
      bt.onclick = () => {
        F.on = !F.on;
        b.classList.toggle("fd", !!F.on);
        $("span", bt).textContent = F.on ? "Close the finder" : "Find a time";
        if (F.on) {
          ops = openings(F);
          ops[0] && OP(ops[0].d);
          $("input", q).focus({ preventScroll: true });
        }
        setTimeout(() => d(), 30);
      };
      $("[data-bk]", q).onclick = () => {
        const o = ops[F.s];
        F.on = 0;
        b.classList.remove("fd");
        $("span", bt).textContent = "Find a time";
        book(o, $("input", q).value.trim(), () => d(o.d), F.len);
      };
      return d;
    },
  };

  /* CA7: one surface, three depths. Free time is found by carrying a length over the week */
  const near = (d, m, len) => {
    let r = null;
    free(SH, d, len, 420, 1380).forEach(([a, b]) => {
      const t = clamp(Math.round(m / 15) * 15, Math.ceil(a / 5) * 5, b - len);
      if (r == null || Math.abs(t - m) < Math.abs(r - m)) r = t;
    });
    return r;
  };
  const pucks = () =>
    `<div class="pk7"><span class="a-m">Carry a length into the week</span>${[15, 30, 60, 90, 120].map((l) => `<button class="pu7 a-dr" data-len="${l}" style="width:${54 + l * 0.42}px">${dur(l)}</button>`).join("")}<i class="sp7"></i>${D.tasks
      .filter((t) => t.day == null && t.col !== "Done" && t.col !== "Gone")
      .slice(0, 3)
      .map(
        (t) => `<button class="pu7 a-dr tk" data-len="${t.len}" data-t="${t.id}"><span>${esc(t.title)}</span><small>${dur(t.len)}</small></button>`,
      )
      .join("")}</div>`;
  const PK = ` .pk7{position:absolute;left:24px;right:24px;bottom:18px;height:62px;display:flex;align-items:center;gap:8px} .pk7>span{margin-right:8px;white-space:nowrap} .pu7{min-height:46px;padding:0 14px;border-radius:11px;background:linear-gradient(160deg,#33343a,#25262a);box-shadow:0 8px 14px #0007,inset 0 1px 0 rgba(var(--warm),.2);color:#fff;font-size:15.5px;white-space:nowrap;flex:none;transition:translate .2s} .pu7:hover{translate:0 -2px;background:#3c3d43} .pu7.tk{display:flex;gap:10px;align-items:center;flex:0 1 auto;min-width:0} .pu7.tk span{overflow:hidden;text-overflow:ellipsis} .pu7 small{color:var(--mu);font-size:14px} .sp7{width:1px;height:26px;background:rgba(var(--warm),.14);margin:0 6px} .fr7{position:absolute;left:3px;right:3px;border-radius:9px;box-shadow:inset 0 0 0 1px rgba(var(--warm),.2);pointer-events:none;animation:a-in .35s} .fr7 i{position:absolute;inset:3px} .sn7{position:absolute;left:4px;right:4px;border-radius:9px;background:var(--pp);color:#1b1a18;z-index:8;padding:6px 11px;pointer-events:none;font-size:15px;box-shadow:0 12px 22px #000a} `;
  const carry = (b, re) => {
    const show = (len) =>
        $$("[data-day]", b).forEach((z) => {
          const d = +z.dataset.day;
          if (d < 1 && $$("[data-day]", b).length > 1) return;
          free(SH, d, len, 420, 1380).forEach(([a, q]) => {
            const n = E("div", "fr7", z, g("dust", 1, { n: (q - a) / 80, b: 0.6 }));
            n.style.top = ((a - 420) / 960) * 100 + "%";
            n.style.height = ((q - a) / 960) * 100 + "%";
          });
        }),
      off = () => $$(".fr7,.sn7", b).forEach((n) => n.remove());
    let at = null;
    const calc = (el, z, m) => {
      const r = z.getBoundingClientRect(),
        len = +el.dataset.len;
      return near(+z.dataset.day, 420 + ((m.clientY - r.top) / r.height) * 960 - len / 2, len);
    };
    P.drag(b, ".pu7", {
      over: (el, z, m) => {
        if (!$(".fr7", b)) show(+el.dataset.len);
        $$(".sn7", b).forEach((n) => n.remove());
        at = null;
        if (!z || z.dataset.day == null) return;
        const t = calc(el, z, m);
        if (t == null) return;
        at = { d: +z.dataset.day, t };
        const n = E("div", "sn7", z, `${clock(t)}`);
        n.style.top = ((t - 420) / 960) * 100 + "%";
        n.style.height = `max(24px,${(+el.dataset.len / 960) * 100}%)`;
      },
      drop: (el, z) => {
        if (!at) return;
        const len = +el.dataset.len,
          t = el.dataset.t != null ? D.tasks[+el.dataset.t] : null;
        if (t) t.day = at.d;
        const e = book(at, t ? t.title : "New block", re, len);
        if (!t) P.event(e, re);
      },
      click: (el) => {
        const len = +el.dataset.len,
          o = openings({ len, a: 480, b: 1320, best: 1, we: 1 })[0],
          t = el.dataset.t != null ? D.tasks[+el.dataset.t] : null;
        if (!o) return O.toast("No gap that long this week");
        if (t) t.day = o.d;
        const e = book(o, t ? t.title : "New block", re, len);
        if (!t) P.event(e, re);
      },
    });
    addEventListener("a-end", off);
    addEventListener("pointerup", () => setTimeout(off, 40));
  };
  const HR = [8, 10, 12, 14, 16, 18, 20, 22]
    .map((h) => `<span class="hr1" style="top:${((h * 60 - 420) / 960) * 100}%">${clock(h * 60)}</span>`)
    .join("");
  /* the week: one wide day and thin strips (CA6), the finder on the left, and the line of lengths and waiting tasks below (CA7) */
  const week = {
    ...week6,
    css:
      week6.css +
      PK +
      " .w2{bottom:94px!important} .pk7{transition:left .55s cubic-bezier(.2,1,.3,1)} .fd .pk7{left:368px} .fd .pk7 :is(.tk,.sp7){display:none} .dy2:not(.op) .sn7{padding:4px 0;text-align:center;font-size:14px} .dy2:not(.op) .fr7{left:8px;right:8px}",
    html: () => week6.html() + `<div class="pw"></div>`,
    run(b, s, api) {
      const d = week6.run(b, s, api),
        pw = $(".pw", b),
        re = () => {
          d();
          pw.innerHTML = pucks();
        };
      $$("[data-day]", b).forEach((z) => (z.dataset.drop = z.dataset.day));
      pw.innerHTML = pucks();
      carry(b, re);
      return (a) => {
        d(a);
        pw.innerHTML = pucks();
      };
    },
  };
  const day7 = {
    n: "Day",
    left: `<div class="a-f">${c("", "left", 'data-p="-1" aria-label="Day before"')}<h1 class="a-t dn" style="min-width:230px;text-align:center"></h1>${c("", "right", 'data-p="1" aria-label="Next day"')}</div>`,
    right: `<span class="a-m ld"></span>`,
    css: `${EV}${PK} .cl{position:absolute;left:84px;width:calc(46% - 84px);top:4px;bottom:96px;border-radius:14px;background:linear-gradient(165deg,#232427,#191a1d);box-shadow:0 14px 26px #0008,inset 0 1px 0 rgba(var(--warm),.12)} .hrs{position:absolute;left:24px;top:4px;bottom:96px;width:52px} .cl .e0{font-size:17px;left:8px;right:8px} .e0.hv{background:#4a4b52} .dl{position:absolute;left:48%;right:24px;top:0;bottom:90px;touch-action:none} .hb{position:absolute;left:48%;right:24px;top:0;bottom:90px;display:grid;place-content:center;justify-items:center;text-align:center;pointer-events:none;gap:5px} .hb b{font-weight:200;font-size:66px;letter-spacing:-.05em;color:#fff;line-height:1} .hb h2{font-weight:300;font-size:22px;color:var(--hi)} .hb .nx{display:grid;gap:2px;margin-top:12px;color:var(--mu)} .hl{position:absolute;color:var(--mu);font-size:15px;translate:-50% -50%}`,
    html: () =>
      `<div class="hrs">${HR}</div><div class="cl" data-day="1" data-drop="1"></div><div class="dl"></div><div class="hb"></div><div class="pw"></div>`,
    run(b, s) {
      let o = 1,
        hv = null,
        dr = null;
      const cl = $(".cl", b),
        dl = $(".dl", b),
        G = () => ({ x: dl.clientWidth / 2, y: dl.clientHeight / 2, r: Math.min(dl.clientWidth, dl.clientHeight) * 0.42 }),
        A = (m) => (m / 1440) * TAU - TAU / 4,
        day = () => SH.filter((e) => e.d === o && e.k !== "deadline");
      const hub = () => {
          const e = SH.find((q) => q.id === hv),
            f = free(SH, o, 15),
            nx = day()
              .filter((q) => o !== 1 || q.s >= now)
              .sort((a, q) => a.s - q.s)[0];
          $(".hb", b).innerHTML = e
            ? `<h2>${esc(e.t)}</h2><b>${clock(e.s)}</b><span class="a-m">to ${clock(e.e)}, ${dur(e.e - e.s)}</span>`
            : `<h2>${load(SH, o) ? "Planned" : "Nothing planned"}</h2><b>${load(SH, o) ? dur(load(SH, o)) : "free"}</b><div class="nx">${nx ? `<span>Next: ${esc(nx.t)}, ${clock(nx.s)}</span>` : ""}<span>${dur(f.reduce((a, q) => a + q[1] - q[0], 0))} still open</span></div>`;
          $$(".cl .e0", b).forEach((n) => n.classList.toggle("hv", n.dataset.id === hv));
        },
        re = () => {
          cl.dataset.day = cl.dataset.drop = o;
          T.draw();
          $(".dn", s).textContent = `${NM[o]}, ${21 + o} December`;
          $(".ld", s).textContent = o === 1 ? "The orange mark is now" : "";
          $(".pw", b).innerHTML = pucks();
          hub();
          O.reduced && O.kick();
        },
        T = grid(b, SH, {
          cols: () => [cl],
          on: (e) => {
            hub();
            e && e.t && P.event(e, re);
          },
        });
      Z.g(dl, 6800, () => [0, 0, 0], {
        k: 6,
        part: 22,
        mod: (i, q) => {
          const { x, y, r } = G(),
            l = day(),
            a = R(i, 1),
            e = R(i, 2),
            k = i % 4 && l.length ? l[Math.floor(R(i, 3) * l.length)] : null,
            m = k ? k.s + a * (k.e - k.s) : a * 1440,
            f = k ? (k.k === "event" ? 0.92 + e * 0.05 : 0.82 + e * 0.17) : 1;
          q.x = x + Math.cos(A(m)) * r * f;
          q.y = y + Math.sin(A(m)) * r * f;
          q.b = k ? (k.id === hv ? 1 : hv ? 0.35 : 0.68) : 0.32;
          q.e = 0;
          if (o === 1 && Math.abs(m - now) < 5) {
            q.e = 1;
            q.b = 1;
          }
        },
      });
      const lab = () => {
        $$(".hl", dl).forEach((n) => n.remove());
        const q = G();
        [0, 6, 12, 18].forEach((h) => {
          const n = E("span", "hl", dl, clock(h * 60));
          n.style.left = q.x + Math.cos(A(h * 60)) * (q.r + 26) + "px";
          n.style.top = q.y + Math.sin(A(h * 60)) * (q.r + 20) + "px";
        });
      };
      new ResizeObserver(lab).observe(dl);
      const mm = (e) => {
        const z = dl.getBoundingClientRect(),
          q = G(),
          x = e.clientX - z.left - q.x,
          y = e.clientY - z.top - q.y;
        return [(((Math.atan2(y, x) + TAU / 4) / TAU + 1) % 1) * 1440, Math.hypot(x, y) / q.r];
      };
      dl.onpointermove = (e) => {
        const [m, r] = mm(e);
        if (dr) {
          let k = m - dr.m;
          if (k > 720) k -= 1440;
          if (k < -720) k += 1440;
          const l = dr.o.e - dr.o.s;
          dr.e.s = clamp(Math.round((dr.o.s + k) / 5) * 5, 0, 1440 - l);
          dr.e.e = dr.e.s + l;
          dr.v = 1;
          T.draw();
          return hub();
        }
        const h = r > 0.7 && r < 1.1 && day().find((q) => m >= q.s - 6 && m <= q.e + 6);
        const id = h ? h.id : null;
        dl.style.cursor = h ? (h.k === "event" ? "pointer" : "grab") : "";
        if (id !== hv) {
          hv = id;
          hub();
        }
      };
      dl.onpointerdown = (e) => {
        const q = SH.find((k) => k.id === hv);
        if (!q) return;
        if (q.k === "event") return P.event(q, re);
        dr = { e: q, m: mm(e)[0], o: { ...q } };
        dl.setPointerCapture(e.pointerId);
      };
      dl.onpointerup = () => {
        if (!dr) return;
        const { e, o: old, v } = dr;
        dr = null;
        if (!v) return P.event(e, re);
        if (e.s !== old.s)
          P.undo(`${e.t}: ${clock(e.s)}`, () => {
            Object.assign(e, old);
            re();
          });
      };
      dl.onpointerleave = () => {
        if (!dr) {
          hv = null;
          hub();
        }
      };
      b.addEventListener("pointerover", (e) => {
        const n = e.target.closest(".cl .e0");
        if (n && !dr) {
          hv = n.dataset.id;
          hub();
        }
      });
      b.addEventListener("pointerout", (e) => {
        if (e.target.closest(".cl .e0") && !dr) {
          hv = null;
          hub();
        }
      });
      const go = (d) => {
        o = clamp(d, 0, 6);
        re();
      };
      $$("[data-p]", s).forEach((n) => (n.onclick = () => go(o + +n.dataset.p)));
      carry(b, re);
      P.live(b, 1600);
      go(1);
      return (a) => go(a ?? o);
    },
  };
  const month = { ...P.V["Month and day"], n: "Month" };
  P.set("calendar", [
    {
      name: "Calendar",
      tip: "Press Find a time, choose a length, then click a glowing place. Or drag a length from the bottom line onto a day, or click it to use the best place. Click any block for its details.",
      run(pg, bar) {
        P.tabs(pg, bar, [week, month, day7]);
      },
    },
  ]);
})();
