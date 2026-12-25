/* Review: looking back so the next week starts better. All numbers are examples. */
(function () {
  const { ic, $, $$, clamp, mix, dur, to } = O,
    { esc, c, g } = P,
    E = X.E,
    R = K.R,
    T = Z.TAU,
    DN = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  /* measures: name, unit, this week by day, last week by day, better direction */
  const M = [
      ["Focus", "h", [3.2, 2.1, 4.4, 3.8, 2.6, 0.8, 1.4], [2.6, 2.9, 3.1, 1.8, 2.2, 1.2, 0.6], 1],
      ["Finished tasks", "", [5, 3, 6, 4, 5, 2, 1], [4, 4, 3, 2, 5, 1, 2], 1],
      ["Sleep", "h", [6.8, 7.2, 6.4, 7.6, 7.1, 8.2, 8.0], [7.4, 7.0, 7.1, 6.9, 7.3, 8.4, 7.8], 1],
      ["Spent", "€", [0, 0, 11, 23, 19, 49, 0], [0, 52, 62, 61, 41, 3, 53], -1],
      ["New notes", "", [2, 0, 3, 1, 1, 0, 2], [1, 1, 0, 2, 0, 0, 1], 1],
      ["Pages read", "", [12, 20, 0, 18, 24, 40, 32], [18, 22, 10, 0, 14, 30, 26], 1],
    ],
    sum = (l) => l.reduce((a, b) => a + b, 0),
    val = (m, l) => {
      const v = m[0] === "Sleep" ? sum(l) / 7 : sum(l);
      return m[1] === "h" ? dur(Math.round(v * 60)) : m[1] === "€" ? "€" + Math.round(v) : String(Math.round(v));
    };
  P.RV = { M, sum, val, DN };
  P.keep("review", [
    {
      name: "Wall",
      why: "Your approved diagrams side by side, each on the thing it shows best. Open one and it takes the wall.",
      mid: P.seg(["Time", "Energy", "Money", "Mind"]),
      tip: "Click a diagram's name to enlarge it. Escape brings the wall back.",
      css: `.w2{position:absolute;inset:4px 24px 20px;display:grid;grid-template-columns:1.25fr 1fr 1fr;grid-template-rows:1fr 1fr;gap:12px} .b2w{position:relative;border-radius:15px;background:linear-gradient(165deg,#232427,#18191b);box-shadow:0 14px 28px #0008,inset 0 1px 0 rgba(var(--warm),.12);overflow:hidden;display:flex;flex-direction:column} .b2w:first-child{grid-row:span 2} .b2w>button{display:flex;justify-content:space-between;align-items:center;min-height:54px;padding:4px 14px 0 22px;color:#fff;font-size:19px;font-weight:300;text-align:left;z-index:3} .b2w>button svg{width:17px;color:var(--mu)} .b2w>button:hover svg{color:#fff} .bx2{position:relative;flex:1;min-height:0;margin:0 14px 14px} .w2.big2{grid-template-columns:1fr;grid-template-rows:1fr} .w2.big2 .b2w:not(.up2w){display:none} .up2w{grid-row:auto!important}`,
      html: () => `<div class="w2"></div>`,
      run(pg, bar) {
        const SETS = [
            [
              ["D23", "Hours of the week"],
              ["D21", "Pace of the month"],
              ["D26", "One day"],
              ["D25", "Energy by hour"],
              ["D30", "The year so far"],
            ],
            [
              ["D31", "Rhythm over months"],
              ["D22", "Sleep, high and low"],
              ["D39", "Energy through the day"],
              ["D41", "Today's charge"],
              ["D29", "Every session"],
            ],
            [
              ["D28", "Where it goes"],
              ["D21", "Pace"],
              ["D33", "By day"],
              ["D27", "In and out"],
              ["D22", "Usual range"],
            ],
            [
              ["D40", "Subjects"],
              ["D24", "Ideas on their way"],
              ["D27", "Work and rest"],
              ["D32", "What it is built on"],
              ["D29", "Every note"],
            ],
          ],
          w = $(".w2", pg);
        let cur = 0,
          up = null;
        const draw = () => {
          w.classList.toggle("big2", up != null);
          w.innerHTML = SETS[cur]
            .map(([id, n], i) =>
              up != null && up !== i
                ? ""
                : `<section class="b2w ${up === i ? "up2w" : ""}"><button data-i="${i}" aria-label="${up === i ? "Back to the wall" : "Enlarge"}: ${n}">${n}${ic(up === i ? "x" : "expand")}</button><div class="bx2" data-u="${id}"></div></section>`,
            )
            .join("");
          $$("[data-u]", w).forEach((b) => {
            P.use(b.dataset.u, b);
            /* the money picture says what the Money page says */
            const say = () => {
              const n = [...b.querySelectorAll("*")].find((q) => !q.children.length && window.OVT && OVT[q.textContent]);
              if (n) n.textContent = OVT[n.textContent];
            };
            say();
            new MutationObserver(say).observe(b, { childList: true, subtree: true, characterData: true });
          });
          $$(":scope>section>button", w).forEach(
            (b) =>
              (b.onclick = () => {
                up = up == null ? +b.dataset.i : null;
                draw();
              }),
          );
        };
        draw();
        addEventListener("keydown", (e) => {
          if (e.key === "Escape" && up != null) {
            up = null;
            draw();
          }
        });
        P.sw($(".mid .a-sw", bar), (v) => {
          cur = v;
          up = null;
          draw();
        });
        return typeof draw === "function" ? draw : 0;
      },
    },
    {
      name: "Two weeks face to face",
      why: "This week looks at the last one across a mirror. What grew leans one way, what shrank the other.",
      mid: P.seg(["Last week", "Usual week"]),
      tip: "Pick a measure on the left. Point at a day to compare the two.",
      css: `.ls3{position:absolute;left:24px;top:4px;bottom:20px;width:370px;display:grid;align-content:space-between;gap:6px} .q3{display:grid;grid-template-columns:1fr auto;gap:2px 14px;align-items:center;padding:12px 18px;border-radius:12px;text-align:left;color:var(--mu);position:relative} .q3:hover{background:rgba(var(--warm),.05)} .q3[aria-pressed=true]{background:rgba(var(--warm),.1)} .q3 b{font-weight:300;font-size:21px;color:#fff} .q3 em{font-style:normal;font-size:17px;color:var(--hi)} .q3 i{grid-column:1/3;height:12px} .mr3b{position:absolute;left:440px;right:44px;top:96px;bottom:70px} .hd3b{position:absolute;left:440px;right:44px;top:10px;display:flex;justify-content:space-between;align-items:end} .hd3b h1{font-weight:200;font-size:44px} .sd3b{position:absolute;color:var(--mu);font-size:15.5px;left:0} .dx3{position:absolute;left:440px;right:44px;bottom:30px;display:grid;grid-template-columns:repeat(7,1fr);text-align:center;color:var(--mu)} .rd3c{position:absolute;pointer-events:none;translate:-50% 0;background:#26272a;border-radius:9px;padding:9px 13px;box-shadow:0 10px 20px #000a;color:#fff;font-size:15.5px;opacity:0;transition:opacity .15s;white-space:nowrap;z-index:4}`,
      html: () =>
        `<div class="ls3"></div><div class="hd3b"></div><div class="mr3b"><span class="sd3b" style="top:0">This week</span><span class="sd3b lw3" style="bottom:0">Last week</span><div class="rd3c"></div></div><div class="dx3">${DN.map((d) => `<span>${d}</span>`).join("")}</div>`,
      run(pg, bar) {
        let s = 0,
          us = 0,
          A = Array(7).fill(0),
          B = Array(7).fill(0),
          hv = -1;
        const mb = $(".mr3b", pg),
          oth = (m) => (us ? m[3].map((v, i) => +(v * 0.6 + m[2][6 - i] * 0.3).toFixed(1)) : m[3]),
          draw = () => {
            $(".ls3", pg).innerHTML = M.map((m, i) => {
              const a = sum(m[2]),
                b = sum(oth(m)),
                p = Math.round((a / b - 1) * 100);
              return `<button class="q3" data-i="${i}" aria-pressed="${i === s}"><b>${m[0]}</b><em>${p > 0 ? "+" : ""}${p}%</em><span>${val(m, m[2])}, before ${val(m, oth(m))}</span>${g("fill", clamp(a / (a + b), 0, 1), { n: 0.8, b: p * m[4] >= 0 ? 0.95 : 0.45 })}</button>`;
            }).join("");
            $$(".q3", pg).forEach(
              (b) =>
                (b.onclick = () => {
                  s = +b.dataset.i;
                  draw();
                  $(`.q3[data-i="${s}"]`, pg).focus();
                }),
            );
            const m = M[s],
              d = m[2].map((v, i) => v - oth(m)[i]),
              bi = d.reduce((q, v, i) => (Math.abs(v) > Math.abs(d[q]) ? i : q), 0);
            $(".hd3b", pg).innerHTML =
              `<div><h1 class="a-h">${m[0]}</h1><p>The biggest change was ${["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][bi]}.</p></div>`;
            $(".lw3", pg).textContent = us ? "Usual week" : "Last week";
            O.reduced && O.kick();
          };
        Z.g(mb, 8600, () => [0, 0, 0], {
          k: 6,
          part: 26,
          pre: (t, dt) => {
            const m = M[s],
              o = oth(m),
              x = Math.max(...m[2], ...o);
            A = A.map((v, i) => to(v, m[2][i] / x, 7, dt));
            B = B.map((v, i) => to(v, o[i] / x, 7, dt));
          },
          mod: (i, o, t, w, h) => {
            const k = i % 7,
              z = i % 12,
              a = R(i, 1),
              b = R(i, 2),
              mid = h / 2;
            if (z === 0) {
              o.x = a * w;
              o.y = mid;
              o.b = 0.5;
              return;
            }
            const up = z % 2,
              v = up ? A[k] : B[k],
              tp = z < 3,
              W = (w / 7) * 0.62;
            o.x = ((k + 0.5) / 7) * w + (a - 0.5) * W;
            o.y = mid + (up ? -1 : 1) * (6 + (tp ? 1 : b) * v * (mid - 36));
            o.b = (tp ? 1 : 0.25 + b * 0.4) * (up ? 1 : 0.55) * (hv < 0 || hv === k ? 1 : 0.35);
          },
        });
        const rd = $(".rd3c", mb);
        mb.onpointermove = (e) => {
          const r = mb.getBoundingClientRect();
          hv = clamp(Math.floor(((e.clientX - r.left) / r.width) * 7), 0, 6);
          const m = M[s],
            f = (v) => (m[1] === "h" ? dur(Math.round(v * 60)) : m[1] === "€" ? "€" + Math.round(v) : v);
          rd.style.left = ((hv + 0.5) / 7) * 100 + "%";
          rd.style.top = "calc(50% - 20px)";
          rd.style.opacity = 1;
          rd.textContent = `${DN[hv]}: ${f(m[2][hv])}, before ${f(oth(m)[hv])}`;
          O.reduced && O.kick();
        };
        mb.onpointerleave = () => {
          hv = -1;
          rd.style.opacity = 0;
        };
        draw();
        P.live(pg, 1700);
        P.sw($(".mid .a-sw", bar), (v) => {
          us = v;
          draw();
        });
        return typeof draw === "function" ? draw : 0;
      },
    },
    {
      name: "Ask it",
      why: "Build a question from words and get one large answer. The grain rearranges itself each time you change a word.",
      mid: `<span class="a-m">Example data</span>`,
      tip: "Click the underlined words. Point at the answer to read single values.",
      css: `.qs4b{position:absolute;left:44px;right:44px;top:14px;font-weight:200;font-size:46px;letter-spacing:-.035em;line-height:1.3;color:var(--mu)} .qs4b button{font:inherit;letter-spacing:inherit;color:#fff;border-bottom:1.5px solid rgba(var(--warm),.35)} .qs4b button:hover{border-color:#fff} .cv4{position:absolute;left:44px;right:44px;top:170px;bottom:130px} .cv4 span{position:absolute;color:var(--mu);font-size:15px;translate:-50%} .an4{position:absolute;left:24px;right:24px;bottom:20px;height:80px;padding:0 18px 0 28px;display:flex;align-items:center;gap:16px} .rd4{position:absolute;pointer-events:none;translate:-50% -140%;background:#26272a;border-radius:9px;padding:8px 13px;box-shadow:0 10px 20px #000a;color:#fff;opacity:0;white-space:nowrap;font-size:15.5px}`,
      html: () =>
        `<h1 class="qs4b">How does <button data-k="0"></button> change <button data-k="1"></button> over <button data-k="2"></button>?</h1><div class="cv4"><b class="rd4" style="font-weight:400"></b></div><section class="an4 a-sm"><div class="a-g"><h2 class="a-t"></h2><p class="a-m"></p></div>${c("Keep on the dashboard", "dashboard", 'data-work="Kept on Mission Control"')}</section>`,
      run(pg) {
        const Q = [
            ["focus", "sleep", "spending", "finished work", "the note count"],
            ["by hour", "by weekday", "with sleep", "day after day"],
            ["four weeks", "three months", "this year"],
          ],
          s = [0, 0, 0],
          cv = $(".cv4", pg),
          hr = (h, k) =>
            clamp(
              (Math.exp(-((h - 10.5) ** 2) / 5) + 0.7 * Math.exp(-((h - 17.3) ** 2) / 4.5)) * (k === 1 ? 0.2 : 1) +
                (k === 2 ? Math.exp(-((h - 13) ** 2) / 3) * 0.6 : 0) +
                0.04,
              0,
              1,
            );
        let V = [],
          F = [];
        const n = () => [24, 7, 40, [28, 90, 180][s[2]]][s[1]],
          build = () => {
            const N = n();
            V = [...Array(N)].map((_, i) => {
              const j = O.jitter(i, s[0] * 7 + s[2] + 1);
              if (s[1] === 0) return clamp(hr(i, s[0]) + (j - 0.5) * 0.08, 0.02, 1);
              if (s[1] === 1) return clamp(M[[0, 2, 3, 1, 4][s[0]]][2][i] / Math.max(...M[[0, 2, 3, 1, 4][s[0]]][2]) - s[2] * 0.05 * j, 0.03, 1);
              if (s[1] === 2) return clamp(0.12 + (i / N) * (s[0] === 2 ? -0.35 : 0.62) + (s[0] === 2 ? 0.45 : 0) + (j - 0.5) * 0.34, 0.03, 0.98);
              return clamp((s[0] === 4 ? i / N : 0.45 + 0.2 * Math.sin(i / (N / 9)) + (i / N) * 0.15) + (j - 0.5) * 0.3, 0.03, 1);
            });
          },
          ans = () => {
            const a = ["Focus", "Sleep", "Spending", "Finished work", "The note count"][s[0]];
            const t =
              s[1] === 0
                ? [
                    ["Two peaks, at 10:30 and 17:20", "The low after lunch is there in every week."],
                    ["Sleep has no daytime hours to show", "The small rise is an afternoon nap on Sundays."],
                    ["You spend at lunch", "Most small payments fall between 12 and 14."],
                    ["Things get finished before noon", "Six in ten are done by 12:00."],
                    ["Notes come with focus", "Most are written in the late morning."],
                  ][s[0]]
                : s[1] === 1
                  ? [`${["Wednesday", "Saturday", "Saturday", "Wednesday", "Wednesday"][s[0]]} stands out`, "The weekday matters more than the week."]
                  : s[1] === 2
                    ? [
                        s[0] === 1 ? "Of course it does" : s[0] === 2 ? `${a} falls after good nights` : `${a} rises with sleep`,
                        "Forty days, one point each. A link is not yet a cause.",
                      ]
                    : [s[0] === 4 ? "It grows steadily" : `${a} moves in waves of about nine days`, "The last weeks sit a little higher."];
            $(".an4 h2", pg).textContent = t[0];
            $(".an4 p", pg).textContent = t[1];
          },
          draw = () => {
            $$("[data-k]", pg).forEach((b) => (b.textContent = Q[+b.dataset.k][s[+b.dataset.k]]));
            build();
            ans();
            $$("span", cv).forEach((e) => e.remove());
            (s[1] === 0
              ? [0, 6, 12, 18, 23].map((h) => [(h + 0.5) / 24, h + ":00"])
              : s[1] === 1
                ? DN.map((d, i) => [(i + 0.5) / 7, d])
                : s[1] === 2
                  ? [
                      [0.06, "5 hours"],
                      [0.5, "7 hours"],
                      [0.94, "9 hours"],
                    ]
                  : [
                      [0.04, "then"],
                      [0.97, "now"],
                    ]
            ).forEach(([x, t]) => {
              const e = E("span", "", cv, t);
              e.style.left = x * 100 + "%";
              e.style.bottom = "-26px";
            });
            O.reduced && O.kick();
          };
        Z.g(cv, 9200, () => [0, 0, 0], {
          k: 5,
          part: 28,
          pre: (t, dt) => {
            if (F.length !== V.length) F = V.map((v, i) => F[Math.floor((i / V.length) * F.length)] ?? 0);
            F = F.map((v, i) => to(v, V[i], 6, dt));
          },
          mod: (i, o, t, w, h) => {
            const N = F.length,
              a = R(i, 1),
              b = R(i, 2),
              H = h - 6;
            if (!N) return;
            if (s[1] === 2) {
              const k = i % N,
                r = Math.sqrt(b) * 13;
              o.x = ((k + 0.5) / N) * w + Math.cos(a * T) * r;
              o.y = H - F[k] * H + Math.sin(a * T) * r;
              o.b = 1 - b * 0.55;
              return;
            }
            if (s[1] === 1) {
              const k = i % N,
                tp = i % 9 === 0;
              o.x = ((k + 0.5) / N) * w + (a - 0.5) * (w / N) * 0.6;
              o.y = H - (tp ? 1 : b) * F[k] * H;
              o.b = tp ? 1 : 0.25 + b * 0.4;
              return;
            }
            const x = a * (N - 1),
              k = Math.min(N - 2, x | 0),
              q = x - k,
              e = q * q * (3 - 2 * q),
              v = mix(F[k], F[k + 1], e),
              ln = i % 3 === 0;
            o.x = ((x + 0.5) / N) * w;
            o.y = H - (ln ? v : v * b) * H + (ln ? (b - 0.5) * 2 : 0);
            o.b = ln ? 0.95 : 0.12 + b * 0.35;
          },
        });
        draw();
        $$("[data-k]", pg).forEach(
          (b) =>
            (b.onclick = () =>
              P.menu(
                b,
                Q[+b.dataset.k].map((x) => [x]),
                (i) => {
                  s[+b.dataset.k] = i;
                  draw();
                },
              )),
        );
        const rd = $(".rd4", cv);
        cv.onpointermove = (e) => {
          const r = cv.getBoundingClientRect(),
            N = V.length,
            k = clamp(Math.floor(((e.clientX - r.left) / r.width) * N), 0, N - 1);
          rd.style.left = ((k + 0.5) / N) * 100 + "%";
          rd.style.top = (1 - V[k]) * r.height + "px";
          rd.style.opacity = 1;
          const v = V[k];
          rd.textContent = `${
            s[1] === 0
              ? k + ":00"
              : s[1] === 1
                ? DN[k]
                : s[1] === 2
                  ? (5 + (k / N) * 4)
                      .toFixed(1)
                      .replace(".", "h ")
                      .replace(/h (\d)/, (_, x) => `h ${Math.round(x * 6)}m`) + " sleep"
                  : `day ${k + 1}`
          }: ${s[0] === 2 ? "€" + Math.round(v * 60) : s[0] === 3 ? Math.round(v * 9) + " tasks" : s[0] === 4 ? Math.round(v * (s[1] === 3 ? 48 : 5)) + " notes" : dur(Math.round(v * (s[1] === 0 ? 55 : s[0] === 1 ? 540 : 270)))}`;
        };
        cv.onpointerleave = () => (rd.style.opacity = 0);
        return typeof draw === "function" ? draw : 0;
      },
    },
    {
      name: "Sunday in five steps",
      why: "Not a report but a short ritual. Look, close what is open, keep one thought, choose three things, begin.",
      mid: `<span class="a-m">About eight minutes</span>`,
      tip: "Go on with Enter or the button. You can stop at any step, it waits for you.",
      css: `.pr5b{position:absolute;left:44px;right:44px;top:10px;height:54px;display:grid;grid-template-columns:repeat(5,1fr);gap:14px} .pr5b button{position:relative;text-align:left;color:var(--mu);font-size:16px;padding-top:20px;min-height:52px} .pr5b button i{position:absolute;left:0;right:0;top:4px;height:12px} .pr5b [aria-current]{color:#fff} .st5b{position:absolute;left:50%;translate:-50%;top:84px;bottom:96px;width:min(1080px,90vw)} .st5b>div{height:100%;display:flex;flex-direction:column;justify-content:center;gap:26px;animation:a-in .5s var(--e)} .st5b h1{font-weight:200;font-size:48px;text-align:center} .st5b h1+p{text-align:center;font-size:19px;margin-top:-14px} .wg5{height:270px;flex:none} .op5{display:grid;gap:4px} .op5 .a-r{min-height:58px;font-size:17.5px} .op5 .a-f{margin-left:auto} .st5b textarea{height:190px;padding:26px 28px;font-size:24px;font-weight:300;line-height:1.5} .ch5b{display:flex;flex-wrap:wrap;gap:9px;justify-content:center} .ch5b button{padding:17px 22px;border-radius:13px;font-size:18px;color:var(--tx);background:#26272a;box-shadow:0 8px 16px #0007,inset 0 1px 0 rgba(var(--warm),.13);transition:.25s var(--e)} .ch5b button:hover{background:#303136;color:#fff} .ch5b [aria-pressed=true]{background:var(--pp);color:#1b1a18;transform:translateY(-3px)} .nv5{position:absolute;left:0;right:0;bottom:28px;display:flex;justify-content:center;gap:8px}`,
      html: () =>
        `<div class="pr5b"></div><div class="st5b"></div><div class="nv5">${c("Back", "left", "data-bk")}${P.b("Go on", "arrow", "data-go", "pp")}</div>`,
      run(pg) {
        const N = ["Look", "Close", "Keep", "Choose", "Plan"];
        let s = 0,
          th = "",
          best = 0;
        const op = D.tasks
            .filter((t) => t.day != null && t.day < 5 && t.col !== "Done")
            .slice(0, 4)
            .map((t) => ({ t, a: null })),
          pick = new Set([1, 3]),
          cand = D.tasks.filter((t) => t.col !== "Done").slice(0, 9),
          draw = () => {
            best = Math.max(best, s);
            $(".pr5b", pg).innerHTML = N.map(
              (n, i) =>
                `<button data-i="${i}" ${i === s ? 'aria-current="step"' : ""}>${g("fill", i < s ? 1 : i === s ? 0.5 : 0, { n: 0.9, b: i <= s ? 0.9 : 0.4 })}${n}</button>`,
            ).join("");
            $$("[data-i]", $(".pr5b", pg)).forEach(
              (b) =>
                (b.onclick = () => {
                  s = +b.dataset.i;
                  draw();
                }),
            );
            const B = $(".st5b", pg);
            B.innerHTML = `<div>${[() => `<h1 class="a-h">This was your week</h1><p>18 hours of focus, 26 tasks, 7h 20m of sleep a night.</p>${g("bars", 1, { p: M[0][2].map((v) => (v / 4.8).toFixed(2)).join(), n: 7, cls: "wg5" })}`, () => `<h1 class="a-h">Four things stayed open</h1><p>Each one goes somewhere, or goes away.</p><div class="op5">${op.map((o, i) => `<div class="a-r"><span ${o.a === 2 ? 'style="opacity:.4;text-decoration:line-through"' : ""}>${esc(o.t.title)}</span><span class="a-f">${["Next week", "Later", "Let go"].map((x, k) => `<button class="a-c" data-o="${i}" data-a="${k}" aria-pressed="${o.a === k}">${x}</button>`).join("")}</span></div>`).join("")}</div>`, () => `<h1 class="a-h">One thing worth keeping</h1><p>It becomes a note in Zettelkasten.</p><textarea class="a-w" aria-label="One thing worth keeping" placeholder="What did this week teach you?">${esc(th)}</textarea>`, () => `<h1 class="a-h">Three things for next week</h1><p>${pick.size} of 3 chosen, ${dur(cand.filter((_, i) => pick.has(i)).reduce((a, t) => a + t.len, 0))} in all.</p><div class="ch5b">${cand.map((t, i) => `<button data-c="${i}" aria-pressed="${pick.has(i)}">${esc(t.title)}</button>`).join("")}</div>`, () => `<h1 class="a-h">Give them a day</h1><p>28 December to 3 January. Drag, or let it choose the empty days.</p><div class="np5" style="height:380px;position:relative"></div>`][s]()}</div>`;
            $$("[data-o]", B).forEach(
              (b) =>
                (b.onclick = () => {
                  op[+b.dataset.o].a = +b.dataset.a;
                  const k = [b.dataset.o, b.dataset.a];
                  draw();
                  $(`[data-o="${k[0]}"][data-a="${k[1]}"]`, pg)?.focus();
                }),
            );
            $$("[data-c]", B).forEach(
              (b) =>
                (b.onclick = () => {
                  const i = +b.dataset.c;
                  if (pick.has(i)) pick.delete(i);
                  else if (pick.size < 3) pick.add(i);
                  else return O.toast("Three is enough. Take one away first.");
                  draw();
                  $(`[data-c="${i}"]`, pg)?.focus();
                }),
            );
            const np = $(".np5", B);
            if (np)
              P.RV.week(np, () =>
                [...cand.filter((_, i) => pick.has(i)), ...op.filter((o) => o.a === 0).map((o) => o.t)].filter((t, i, a) => a.indexOf(t) === i),
              );
            const t = $("textarea", B);
            if (t) t.oninput = () => (th = t.value);
            $("[data-bk]", pg).style.visibility = s ? "" : "hidden";
            const go = $("[data-go]", pg);
            (go.querySelector("span") || go).textContent = s === 4 ? "Begin the week" : "Go on";
            O.reduced && O.kick();
          },
          on = () => {
            if (s === 4) {
              P.undo("Review saved. See you on Sunday.", null);
              return;
            }
            s++;
            draw();
          };
        draw();
        P.live(pg, 3200);
        $("[data-go]", pg).onclick = on;
        $("[data-bk]", pg).onclick = () => {
          s = Math.max(0, s - 1);
          draw();
        };
        addEventListener("keydown", (e) => {
          if (e.key === "Enter" && e.target === document.body) on();
        });
        return typeof draw === "function" ? draw : 0;
      },
    },
  ]);
})();
