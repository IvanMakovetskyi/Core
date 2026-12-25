/* Money: pace, flow, records, what comes next, and limits. Example data in euros, no bank is connected. */
(function () {
  const { ic, $, $$, clamp } = O,
    { esc, c, g } = P,
    E = X.E,
    R = K.R,
    C = D.cats.map((k) => k[0]),
    CI = ["cart", "coffee", "zap", "home"],
    m2 = (v) => "€" + (Math.abs(v) / 100).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    m0 = (v) => "€" + Math.round(Math.abs(v) / 100).toLocaleString("en-GB"),
    TD = 22,
    spent = (L, k) => -L.filter((t) => t.amt < 0 && (k == null || t.cat === k)).reduce((a, t) => a + t.amt, 0),
    inc = (L) => L.filter((t) => t.amt > 0).reduce((a, t) => a + t.amt, 0),
    LIM = D.cats.map((k) => k[2]),
    SUM = (l) => l.reduce((a, b) => a + b, 0),
    ex = `<span class="a-m">Example data, no bank connected</span>`;
  P.M = { C, CI, m2, m0, TD, spent, inc, LIM, SUM };
  P.keep("money", [
    {
      name: "In and out",
      why: "The month as a river. It comes in on the left, splits by what it was for, and what stays runs on.",
      mid: ex,
      tip: "Point at a stream. Click it to see the payments inside.",
      css: `.f2b{position:absolute;left:210px;right:470px;top:20px;bottom:30px} .sr2{position:absolute;translate:0 -50%;text-align:right;color:var(--mu);font-size:15px} .sr2 b,.ot2 b{display:block;font-weight:250;font-size:27px;letter-spacing:-.03em;color:#fff} .ot2{position:absolute;translate:0 -50%;text-align:left;padding:8px 14px;border-radius:11px;color:var(--mu);font-size:15.5px;min-width:150px} .ot2:hover{background:rgba(var(--warm),.06)} .ot2[aria-pressed=true]{background:rgba(var(--warm),.11);color:#fff} .sd2{position:absolute;right:24px;top:6px;bottom:20px;width:270px;padding:26px 12px 12px;display:flex;flex-direction:column;gap:10px} .sd2 h1,.sd2>p{padding:0 14px} .sd2 .a-r span small{display:block;min-width:0;text-align:left}`,
      html: () => `<div class="f2b"></div><aside class="sd2 a-sl"></aside>`,
      run(pg) {
        const L = D.tx,
          I = L.filter((t) => t.amt > 0).sort((a, b) => b.amt - a.amt),
          tot = inc(L),
          O2 = [...C.map((n, i) => [n, spent(L, i)]), ["Stays with you", tot - spent(L)]],
          f = $(".f2b", pg);
        let s = 4,
          hv = null;
        const lay = (l, gap) => {
            const S = SUM(l),
              u = 1 - gap * (l.length - 1);
            let y = 0;
            return l.map((v) => {
              const h = Math.max(0.008, (v / S) * u),
                r = [y, h];
              y += h + gap;
              return r;
            });
          },
          A = lay(
            I.map((t) => t.amt),
            0.12,
          ),
          B = lay(
            O2.map((o) => o[1]),
            0.055,
          ),
          cum = (l) => {
            let a = 0;
            return l.map((v) => (a += v) - v);
          },
          ca = cum(I.map((t) => t.amt)),
          cb = cum(O2.map((o) => o[1]));
        I.forEach((t, i) => {
          const e = E("div", "sr2", pg, `<b>${m0(t.amt)}</b>${esc(t.text.split(",")[0])}`);
          e.dataset.i = i;
        });
        O2.forEach(([n, v], i) => {
          const e = E("button", "ot2", pg, `<b>${m0(v)}</b>${n}`);
          e.dataset.k = i;
          e.onpointerenter = e.onfocus = () => {
            hv = i;
            O.reduced && O.kick();
          };
          e.onpointerleave = e.onblur = () => (hv = null);
          e.onclick = () => {
            s = i;
            side();
          };
        });
        const place = () => {
            const h = f.clientHeight;
            $$(".sr2", pg).forEach((e, i) => {
              e.style.top = f.offsetTop + (A[i][0] + A[i][1] / 2) * h + "px";
              e.style.right = pg.clientWidth - f.offsetLeft + 18 + "px";
            });
            $$(".ot2", pg).forEach((e, i) => {
              e.style.top = f.offsetTop + (B[i][0] + B[i][1] / 2) * h + "px";
              e.style.left = f.offsetLeft + f.clientWidth + 6 + "px";
            });
          },
          side = () => {
            $$(".ot2", pg).forEach((b, i) => b.setAttribute("aria-pressed", i === s));
            const l = L.filter((t) => t.cat === s && t.amt < 0);
            $(".sd2", pg).innerHTML =
              s < 4
                ? `<h1 class="a-t">${C[s]}</h1><p>${l.length} payments, ${m2(spent(L, s))}</p><div class="a-g a-sc">${l.map((t) => `<div class="a-r"><span>${esc(t.text)}<small>${t.day} December</small></span><small>${m2(t.amt)}</small></div>`).join("")}</div>`
                : `<h1 class="a-t">Stays with you</h1><p>${m2(O2[4][1])} so far, ${Math.round((O2[4][1] / tot) * 100)}% of what came in.</p><p>Phone and gym still take €54 before the month ends.</p><span class="a-g"></span>${c("Move €500 to savings", "arrow", 'data-work="Noted. Moving money stays with your bank."')}`;
            O.reduced && O.kick();
          };
        Z.g(f, 12500, () => [0, 0, 0], {
          k: 6,
          part: 26,
          mod: (i, o, t, w, h) => {
            const v = R(i, 1) * tot;
            let a = 0,
              b = 0;
            while (a < I.length - 1 && v > ca[a + 1]) a++;
            while (b < O2.length - 1 && v > cb[b + 1]) b++;
            const y0 = (A[a][0] + ((v - ca[a]) / I[a].amt) * A[a][1]) * h,
              y1 = (B[b][0] + ((v - cb[b]) / O2[b][1]) * B[b][1]) * h,
              u = O.reduced ? R(i, 2) : (R(i, 2) + t * 0.012 * (1 + R(i, 3))) % 1,
              e = u * u * (3 - 2 * u);
            o.x = u * w;
            o.y = y0 + (y1 - y0) * e + (R(i, 4) - 0.5) * 3;
            o.b = (hv ?? s) === b ? 0.95 : hv != null ? 0.14 : 0.36;
          },
        });
        place();
        new ResizeObserver(place).observe(f);
        side();
        return typeof draw === "function" ? draw : 0;
      },
    },
    {
      name: "The book",
      why: "Every payment on its line. Write a new one in plain words, search, change a category, take it out as a file.",
      mid: P.seg(["All", "Out", "In", "Repeats"]),
      tip: "Type 12.50 lunch and press Enter. Click a category to change it. Export gives a real CSV file.",
      css: `.tp3{position:absolute;left:24px;right:24px;top:4px;display:flex;gap:8px} .tp3 .a-w{height:58px;font-size:18px} .tb3{position:absolute;left:24px;right:24px;top:76px;bottom:20px;padding:0 10px 10px} .r3{display:grid;grid-template-columns:86px minmax(0,1fr) 170px 120px 130px 48px;align-items:center;gap:14px;min-height:54px;padding:0 14px;border-radius:10px;color:var(--tx);font-size:16.5px} .r3:not(.h3b):hover{background:rgba(var(--warm),.05)} .r3 b{font-weight:400;color:#fff} .r3 .am3{text-align:right;color:var(--hi);font-variant-numeric:tabular-nums;font-size:17.5px} .r3 .am3.in3{color:#fff;font-weight:500} .h3b{position:sticky;top:0;background:#222326;z-index:3;border-radius:0;color:var(--mu);font-size:15px;min-height:50px} .h3b button{text-align:left;color:inherit;font:inherit;min-height:44px;display:flex;align-items:center;gap:6px} .h3b button:hover{color:#fff} .h3b svg{width:14px} .r3 .dy3{color:var(--mu)}`,
      html: () =>
        `<div class="tp3"><input class="a-w a-g ad3" placeholder="Write one: 12.50 lunch" aria-label="New payment" /><input class="a-w sr3" style="width:240px;flex:none" placeholder="Search" aria-label="Search payments" />${c("Import CSV", "down2", "data-im")}${c("Export", "up2", "data-ex")}</div><section class="tb3 a-sl a-sc"></section>`,
      run(pg, bar) {
        let L = D.tx,
          f = 0,
          so = "day",
          di = -1;
        const tb = $(".tb3", pg),
          q = $(".sr3", pg),
          get = () =>
            L.filter(
              (t) =>
                (f === 0 || (f === 1 ? t.amt < 0 : f === 2 ? t.amt > 0 : t.rep)) &&
                (t.text + (C[t.cat] || "Income")).toLowerCase().includes(q.value.toLowerCase()),
            ).sort((a, b) => di * (so === "text" ? a.text.localeCompare(b.text) : a[so] - b[so])),
          draw = () => {
            const l = get();
            tb.innerHTML =
              `<div class="r3 h3b">${[
                ["day", "Day"],
                ["text", "What"],
                ["cat", "Category"],
              ]
                .map(([k, n]) => `<button data-so="${k}">${n}${so === k ? ic(di < 0 ? "down" : "up") : ""}</button>`)
                .join(
                  "",
                )}<span>From</span><button data-so="amt" style="justify-content:flex-end">${so === "amt" ? ic(di < 0 ? "down" : "up") : ""}${m2(SUM(l.map((t) => t.amt)))}</button><span></span></div>` +
              l
                .map(
                  (t) =>
                    `<div class="r3"><span class="dy3">${t.day === TD ? "Today" : t.day + " Dec"}</span><b>${esc(t.text)}</b><button class="a-c" data-ct="${t.id}" style="justify-self:start">${t.cat < 0 ? "Income" : C[t.cat]}</button><span class="a-m">${t.acc}${t.rep ? ", repeats" : ""}</span><span class="am3 ${t.amt > 0 ? "in3" : ""}">${t.amt > 0 ? "+" : ""}${m2(t.amt)}</span><button class="a-c" data-dl="${t.id}" aria-label="Remove ${esc(t.text)}">${ic("x")}</button></div>`,
                )
                .join("") +
              (l.length ? "" : `<p style="padding:40px 14px">Nothing like that this month.</p>`);
            $$("[data-so]", tb).forEach(
              (b) =>
                (b.onclick = () => {
                  if (so === b.dataset.so) di *= -1;
                  else {
                    so = b.dataset.so;
                    di = so === "text" ? 1 : -1;
                  }
                  draw();
                }),
            );
            $$("[data-ct]", tb).forEach(
              (b) =>
                (b.onclick = () => {
                  const t = L.find((k) => k.id === +b.dataset.ct);
                  P.menu(
                    b,
                    [...C, "Income"].map((n) => [n]),
                    (i) => {
                      const o = t.cat;
                      t.cat = i > 3 ? -1 : i;
                      draw();
                      P.undo(`${t.text}: ${i > 3 ? "Income" : C[i]}`, () => {
                        t.cat = o;
                        draw();
                      });
                    },
                  );
                }),
            );
            $$("[data-dl]", tb).forEach(
              (b) =>
                (b.onclick = () => {
                  const t = L.find((k) => k.id === +b.dataset.dl);
                  L.splice(L.indexOf(t), 1);
                  draw();
                  P.undo(`${t.text} removed`, () => {
                    L.push(t);
                    draw();
                  });
                }),
            );
          };
        q.oninput = draw;
        const ad = $(".ad3", pg);
        ad.onkeydown = (e) => {
          if (e.key !== "Enter") return;
          const m = ad.value.match(/(\d+(?:[.,]\d{1,2})?)/);
          if (!m) return O.toast("Add an amount, like 12.50 lunch");
          const text = ad.value.replace(m[0], "").replace(/€/g, "").trim() || "Payment",
            low = text.toLowerCase(),
            cat = /lunch|coffee|dinner|ramen|pizza|bar/.test(low)
              ? 1
              : /bus|train|taxi|fuel|ticket/.test(low)
                ? 2
                : /rent|power|phone|cloud/.test(low)
                  ? 3
                  : 0,
            [w, z = ""] = m[1].replace(",", ".").split("."),
            t = {
              id: Math.max(...L.map((k) => k.id)) + 1,
              day: TD,
              text: text[0].toUpperCase() + text.slice(1),
              cat,
              amt: -(+w * 100 + +z.padEnd(2, "0")),
              acc: "Card",
              rep: 0,
            };
          L.push(t);
          ad.value = "";
          so = "day";
          di = -1;
          draw();
          P.undo(`${t.text}, ${m2(t.amt)}, ${C[cat]}`, () => {
            L.splice(L.indexOf(t), 1);
            draw();
          });
        };
        $("[data-im]", pg).onclick = () => O.toast("Import shows the rows first and skips doubles. Demo only.");
        $("[data-ex]", pg).onclick = () => {
          const l = get(),
            a = document.createElement("a");
          a.href = URL.createObjectURL(
            new Blob(
              [
                "day,text,category,cents,from\n" +
                  l
                    .map((t) => `2026-12-${String(t.day).padStart(2, "0")},"${t.text.replace(/"/g, '""')}",${C[t.cat] || "Income"},${t.amt},${t.acc}`)
                    .join("\n"),
              ],
              { type: "text/csv" },
            ),
          );
          a.download = "december.csv";
          a.click();
          P.undo(`${l.length} rows saved as december.csv`, null);
        };
        draw();
        P.sw($(".mid .a-sw", bar), (v) => {
          f = v;
          draw();
        });
        return typeof draw === "function" ? draw : 0;
      },
    },
    {
      name: "Limits",
      why: "Each budget is a vessel. Pull its edge to change the limit, and see at once whether the month still adds up.",
      mid: P.seg(["December", "January"]),
      tip: "Drag the paper line of a vessel, or use the arrow keys. Drag one vessel's name onto another to lend it money.",
      css: `.w5{position:absolute;left:24px;right:24px;top:4px;bottom:126px;display:grid;grid-template-columns:repeat(4,1fr) 1.25fr;gap:12px} .v5{position:relative;border-radius:15px;background:#111214;box-shadow:inset 3px 4px 16px #000a;overflow:hidden;touch-action:none} .v5>i{position:absolute;inset:0} .v5 header{position:absolute;left:12px;right:12px;top:12px;z-index:4} .v5 .nm5{font-weight:300;font-size:21px;color:#fff;cursor:grab;padding:8px 10px;min-height:44px;border-radius:9px;touch-action:none} .v5 .nm5:hover{background:rgba(var(--warm),.08)} .v5 header p{padding:0 10px;font-size:15.5px} .li5{position:absolute;left:0;right:0;height:44px;translate:0 50%;cursor:ns-resize;z-index:5;transition:bottom .3s var(--e)} .dr5 .li5{transition:none} .li5::before{content:"";position:absolute;left:14px;right:14px;top:20px;height:4px;border-radius:2px;background:var(--pp);box-shadow:0 2px 8px #000} .li5 b{position:absolute;right:18px;top:-6px;font-weight:400;color:#fff;font-size:16px} .bg5b{position:absolute;left:22px;bottom:18px;z-index:4;font-weight:200;font-size:38px;letter-spacing:-.045em;color:#fff;text-shadow:0 0 12px #111214,0 0 5px #111214} .v5.ov5 .bg5b{color:#e08a6e} .v5.hot5{box-shadow:inset 0 0 0 1.5px var(--pp)} .sv5{background:linear-gradient(165deg,#27282b,#1a1b1d);box-shadow:0 16px 30px #0008,inset 0 1px 0 rgba(var(--warm),.14)} .ft5b{position:absolute;left:24px;right:24px;bottom:20px;height:92px;padding:0 30px;display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:30px} .ft5b i{height:26px}`,
      html: () =>
        `<div class="w5">${C.map((n, i) => `<section class="v5" data-drop="${i}">${g("vess", 0.5, { n: 2.6 })}<header><button class="nm5" data-i="${i}">${n}</button><p></p></header><div class="li5" role="slider" tabindex="0" aria-label="Limit for ${n}" data-i="${i}"><b></b></div><span class="bg5b"></span></section>`).join("")}<section class="v5 sv5">${g("vess", 0.74, { n: 3.4, b: 0.8 })}<header><span class="nm5" style="display:block;cursor:auto">Savings</span><p>Six months, €12,000</p></header><span class="bg5b">€8,880</span></section></div><section class="ft5b a-sm"></section>`,
      run(pg, bar) {
        let L = LIM,
          L0 = [...LIM],
          jan = 0;
        const T = D.tx,
          IN = 182000,
          MX = 50000,
          sp = (i) => (jan ? 0 : spent(T, i)),
          V = $$(".v5:not(.sv5)", pg),
          y = (v) => (v / MX) * 82,
          draw = () => {
            V.forEach((el, i) => {
              const v = $("i", el);
              v.dataset.v = Math.max(0.012, y(sp(i)) / 100);
              v.dataset.b = 0.5 + 0.4 * Math.min(1, sp(i) / L[i]);
              $(".li5", el).style.bottom = y(L[i]) + "%";
              $(".li5 b", el).textContent = m0(L[i]);
              const s = $(".li5", el);
              s.setAttribute("aria-valuenow", Math.round(L[i] / 100));
              s.setAttribute("aria-valuemin", 0);
              s.setAttribute("aria-valuemax", MX / 100);
              const left = L[i] - sp(i);
              $("header p", el).textContent = left >= 0 ? `${m0(left)} left` : `${m0(left)} over`;
              $(".bg5b", el).textContent = m0(sp(i));
              el.classList.toggle("ov5", left < 0);
            });
            const all = SUM(L),
              st = IN - all;
            $(".ft5b", pg).innerHTML =
              `<div><h1 class="a-t">${st >= 0 ? `${m0(st)} can be saved` : `${m0(st)} more than you earn`}</h1><p class="a-m">Limits ${m0(all)}, salary ${m0(IN)}</p></div>${g("fill", Math.min(1, all / IN), { n: 2 })}${c("Back to before", "undo", "data-rs")}`;
            $("[data-rs]", pg).onclick = () => {
              L0.forEach((v, i) => (L[i] = v));
              draw();
            };
            O.reduced && O.kick();
          };
        V.forEach((el, i) => {
          const s = $(".li5", el);
          s.onpointerdown = (e) => {
            e.preventDefault();
            s.focus({ preventScroll: true });
            el.classList.add("dr5");
            s.setPointerCapture(e.pointerId);
            const o = L[i],
              y0 = e.clientY;
            s.onpointermove = (q) => {
              L[i] = clamp(Math.round((o + ((y0 - q.clientY) / el.clientHeight / 0.82) * MX) / 500) * 500, 0, MX);
              draw();
            };
            s.onpointerup = () => {
              s.onpointermove = s.onpointerup = null;
              el.classList.remove("dr5");
              if (L[i] !== o)
                P.undo(`${C[i]}: ${m0(L[i])}`, () => {
                  L[i] = o;
                  draw();
                });
            };
          };
          s.onkeydown = (e) => {
            const v = { ArrowUp: 500, ArrowDown: -500, PageUp: 5000, PageDown: -5000 }[e.key];
            if (v) {
              e.preventDefault();
              L[i] = clamp(L[i] + v, 0, MX);
              draw();
            }
          };
        });
        P.drag($(".w5", pg), "button.nm5", {
          over: (el, z) => V.forEach((v) => v.classList.toggle("hot5", v === z)),
          drop: (el, z) => {
            V.forEach((v) => v.classList.remove("hot5"));
            const a = +el.dataset.i,
              b = +z.dataset.drop,
              k = 2000;
            if (a === b) return;
            L[a] -= k;
            L[b] += k;
            draw();
            P.undo(`${C[a]} lends ${C[b].toLowerCase()} €20`, () => {
              L[a] += k;
              L[b] -= k;
              draw();
            });
          },
        });
        draw();
        P.live(pg, 7200, { part: 24 });
        P.sw($(".mid .a-sw", bar), (v) => {
          jan = v;
          draw();
        });
        return typeof draw === "function" ? draw : 0;
      },
    },
  ]);
})();
