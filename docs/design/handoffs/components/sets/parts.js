(function () {
  const { ic, $, $$, clock, dur, eur, clamp, to, mix } = O,
    { W, P, INK, TAU } = Z,
    R = K.R,
    E = X.E,
    b = Z.b,
    SM = `background:linear-gradient(140deg,rgba(88,86,88,.5),rgba(22,22,25,.84));backdrop-filter:blur(20px) brightness(.7);box-shadow:0 22px 40px #000c,inset 0 1px 0 ${W}.32)`;
  const S = `.w0{position:relative;width:min(340px,84%)} .tp{align-self:start;margin-top:34px} .fd{position:relative;width:100%;min-height:54px;border-radius:11px;padding:0 16px;display:flex;align-items:center;gap:10px;background:#0d0e0f;box-shadow:inset 2px 3px 8px #000a,inset 0 0 0 1px ${W}.11);color:var(--hi);font-size:17px;text-align:left} .fd:hover{box-shadow:inset 2px 3px 8px #000a,inset 0 0 0 1px ${W}.26)} .fd>span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis} .fd>svg:last-child{transition:rotate .3s} [aria-expanded=true]>svg:last-child{rotate:180deg} .lq{display:block;color:var(--tx);font-size:15px;margin-bottom:7px} .pp0{position:absolute;left:0;right:0;top:calc(100% + 8px);z-index:8;border-radius:15px;padding:6px;${SM};opacity:0;visibility:hidden;transform:translateY(-8px) scale(.98);transform-origin:50% 0;transition:.28s var(--e)} .opn .pp0{opacity:1;visibility:visible;transform:none} .it0{position:relative;width:100%;min-height:46px;padding:0 12px;border-radius:10px;display:flex;align-items:center;gap:12px;font-size:16.5px;color:var(--tx);text-align:left} .it0 span{flex:1} .it0 small{font-size:14.5px;color:var(--mu)} .it0:is(:hover,:focus-visible,.at){background:${W}.13);color:#fff;outline:none} .it0>svg.ok0{opacity:0} [aria-selected=true]>svg.ok0,[aria-checked=true]>svg.ok0{opacity:1} [aria-selected=true],[aria-checked=true]{color:#fff} `;
  /* pop-up behaviour for all of them: click, arrows, Home/End, first letter, Escape returns focus */
  const pop = (w, btn, box, { sel = ".it0", onOpen } = {}) => {
    const its = () => $$(sel, box).filter((n) => n.offsetParent),
      z = {
        set: (v, back) => {
          w.classList.toggle("opn", v);
          btn.setAttribute("aria-expanded", v);
          if (v) {
            const l = its();
            (l.find((n) => n.getAttribute("aria-selected") === "true") || l[0])?.focus({ preventScroll: true });
            onOpen && onOpen();
          } else if (back) btn.focus({ preventScroll: true });
          if (O.reduced) O.kick();
        },
        get on() {
          return w.classList.contains("opn");
        },
      };
    btn.setAttribute("aria-expanded", false);
    btn.addEventListener("click", () => z.set(!z.on));
    btn.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" && !z.on) {
        e.preventDefault();
        z.set(true);
      }
    });
    w.addEventListener("keydown", (e) => {
      if (!z.on) return;
      const l = its(),
        i = l.indexOf(document.activeElement);
      if (e.key === "Escape") {
        e.preventDefault();
        z.set(false, true);
      } else if (/^Arrow(Up|Down)$|Home|End/.test(e.key) && i >= 0) {
        e.preventDefault();
        l[e.key === "Home" ? 0 : e.key === "End" ? l.length - 1 : (i + (e.key === "ArrowDown" ? 1 : -1) + l.length) % l.length].focus();
      } else if (e.key.length === 1 && i >= 0 && /\w/.test(e.key))
        l.find((n) => n.textContent.trim().toLowerCase().startsWith(e.key.toLowerCase()))?.focus();
    });
    document.addEventListener("pointerdown", (e) => {
      if (z.on && !w.contains(e.target)) z.set(false);
    });
    return z;
  };
  const AREA = [
      ["target", "Craft", 5],
      ["notes", "Mind", 4],
      ["review", "Body", 2],
      ["money", "Money", 1],
      ["dashboard", "Home", 3],
    ],
    ok = ic("check").replace('class="i"', 'class="i ok0"'),
    floor = (el, n = 600, a = 0.7) => Z.g(el, n, (i, w, h) => [R(i, 1) * w, h - 2 - R(i, 2) ** 3 * 9, a * (1 - R(i, 2) * 0.6)]);
  const FT = [...Array(48)].map((_, i) => ({ a: Math.floor(R(i, 11) * 5), w: Math.floor(R(i, 12) * 3), l: Math.floor(R(i, 13) * 3) })),
    RW = [
      ["Heat view", "Craft", 90, 5],
      ["Call Mom", "People", 20, 4],
      ["Read", "Mind", 45, 1],
      ["Meal prep", "Home", 60, 2],
      ["Weekly review", "Mind", 30, 3],
      ["Fix the ring", "Craft", 75, 4],
      ["Groceries", "Home", 40, 2],
      ["Tax letter", "Money", 25, 5],
      ["Long run", "Body", 100, 3],
    ];
  const mk = () => ["Craft", "Mind", "Body", "Money", "Home"];
  X.set(
    {
      file: "parts",
      cols: 3,
      h: 420,
      lead: "The small things every page will need later. They use the same well, smoke, paper and grain as the big components. All of them work with mouse and keyboard.",
    },
    [
      [
        "Dropdown",
        "One value from a short list. Grain gathers under the row you are on.",
        S,
        `<div class="w0 tp"><span class="lq" id="g1l">Area</span><button class="fd" aria-haspopup="listbox" aria-labelledby="g1l g1v"><i class="gi"></i><span id="g1v"></span>${ic("down")}</button><div class="pp0" role="listbox" aria-labelledby="g1l">${AREA.map((a, i) => `<button class="it0" role="option" aria-selected="${!i}">${ic(a[0])}<span>${a[1]}</span><small>${a[2]}</small>${ok}</button>`).join("")}</div></div>`,
        (el) => {
          const w = $(".w0", el),
            bx = $(".pp0", w),
            l = $$(".it0", w),
            z = pop(w, $(".fd", w), bx),
            set = (i) => {
              l.forEach((n, k) => n.setAttribute("aria-selected", k === i));
              $("#g1v").textContent = AREA[i][1];
              $(".gi", w).innerHTML = ic(AREA[i][0]);
            };
          set(0);
          l.forEach(
            (n, i) =>
              (n.onclick = () => {
                set(i);
                z.set(false, true);
              }),
          );
          let at = null;
          bx.addEventListener("focusin", (e) => (at = e.target.closest(".it0")));
          bx.addEventListener("pointerover", (e) => {
            const q = e.target.closest(".it0");
            if (q) at = q;
          });
          Z.g(bx, 700, () => [0, 0, 0], {
            k: 10,
            part: 0,
            mod: (i, q) => {
              const n = at || l[0];
              q.x = n.offsetLeft + 6 + R(i, 1) * (n.offsetWidth - 12);
              q.y = n.offsetTop + n.offsetHeight - 3 - R(i, 2) ** 3 * 9;
              q.b = 0.8;
            },
          });
          w.style.setProperty("--x", 0);
          $(".gi", w).style.display = "contents";
          setTimeout(() => {
            w.classList.add("opn");
            $(".fd", w).setAttribute("aria-expanded", true);
          }, 50);
        },
      ],
      [
        "Pick several",
        "Stays open while you tick. The field always lists what is chosen.",
        `${S} .bx1{width:22px;height:22px;border-radius:6px;box-shadow:inset 0 0 0 1.5px ${W}.4);display:grid;place-items:center;flex:none;transition:.2s} .bx1 svg{opacity:0;color:${INK};width:16px;height:16px} [aria-selected=true] .bx1{background:${P};box-shadow:none} [aria-selected=true] .bx1 svg{opacity:1} .al{display:flex;justify-content:space-between;padding:4px 6px 0} .al button{min-height:44px;padding:0 10px;color:var(--mu);font-size:15px} .al button:hover{color:#fff}`,
        `<div class="w0 tp"><span class="lq" id="g2l">Show areas</span><button class="fd" aria-haspopup="listbox" aria-labelledby="g2l g2v"><span id="g2v"></span>${ic("down")}</button><div class="pp0" role="listbox" aria-multiselectable="true" aria-labelledby="g2l">${AREA.slice(
          0,
          4,
        )
          .map(
            (a, i) =>
              `<button class="it0" role="option" aria-selected="${i < 2}"><i class="bx1">${ic("check")}</i><span>${a[1]}</span><small>${a[2]}</small></button>`,
          )
          .join("")}<div class="al"><button>Choose all</button><button>Clear</button></div></div></div>`,
        (el) => {
          const w = $(".w0", el),
            l = $$(".it0", w),
            say = () => {
              const c = AREA.slice(0, 4)
                .filter((_, i) => l[i].getAttribute("aria-selected") === "true")
                .map((a) => a[1]);
              $("#g2v").textContent = c.length === 4 ? "All areas" : c.join(", ") || "None";
            };
          pop(w, $(".fd", w), $(".pp0", w));
          l.forEach(
            (n) =>
              (n.onclick = () => {
                n.setAttribute("aria-selected", n.getAttribute("aria-selected") !== "true");
                say();
              }),
          );
          $$(".al button", w).forEach(
            (n, k) =>
              (n.onclick = () => {
                l.forEach((q) => q.setAttribute("aria-selected", !k));
                say();
              }),
          );
          say();
          w.classList.add("opn");
          $(".fd", w).setAttribute("aria-expanded", true);
        },
      ],
      [
        "Search and pick",
        "For long lists. Type to narrow it, Enter takes the first, and a new name can be made on the spot.",
        `${S} .fd input{flex:1;font-size:17px;height:54px} mark{background:none;color:#fff;box-shadow:inset 0 -2px 0 ${W}.7)}`,
        `<div class="w0 tp"><label class="lq" for="g3i">Project</label><div class="fd">${ic("search")}<input id="g3i" role="combobox" aria-expanded="true" aria-controls="g3p" autocomplete="off" value="or" /></div><div class="pp0" role="listbox" id="g3p"></div></div>`,
        (el) => {
          const L = ["core v2", "Order of Time notes", "Half marathon", "Emergency fund", "Home repairs", "Reading list", "Work archive"],
            w = $(".w0", el),
            i = $("input", w),
            p = $(".pp0", w);
          let k = 0;
          const it = () => $$(".it0", p),
            hi = () => {
              it().forEach((n, q) => {
                n.classList.toggle("at", q === k);
                n.setAttribute("aria-selected", q === k);
              });
              i.setAttribute("aria-activedescendant", it()[k]?.id || "");
            },
            dr = () => {
              const q = i.value.trim().toLowerCase(),
                f = L.filter((n) => n.toLowerCase().includes(q)).slice(0, 4);
              p.innerHTML =
                f
                  .map((n, j) => {
                    const a = q ? n.toLowerCase().indexOf(q) : 0,
                      t = U.esc;
                    return `<button class="it0" tabindex="-1" id="g3o${j}" role="option" data-v="${t(n)}"><span>${t(n.slice(0, a))}<mark>${t(n.slice(a, a + q.length))}</mark>${t(n.slice(a + q.length))}</span></button>`;
                  })
                  .join("") +
                (q && !L.some((n) => n.toLowerCase() === q)
                  ? `<button class="it0" tabindex="-1" id="g3n" role="option" data-v="${U.esc(i.value.trim())}">${ic("plus")}<span>Make “${U.esc(i.value.trim())}”</span></button>`
                  : "");
              k = 0;
              hi();
            },
            tk = (n) => {
              if (!n) return;
              i.value = n.dataset.v;
              op(false);
            },
            op = (v) => {
              w.classList.toggle("opn", v);
              i.setAttribute("aria-expanded", v);
            };
          i.oninput = () => {
            dr();
            op(true);
          };
          i.onfocus = () => {
            dr();
            op(true);
          };
          p.onpointerdown = (e) => {
            e.preventDefault();
            tk(e.target.closest(".it0"));
          };
          i.onkeydown = (e) => {
            const n = it().length;
            if (e.key === "ArrowDown") k = (k + 1) % n;
            else if (e.key === "ArrowUp") k = (k - 1 + n) % n;
            else if (e.key === "Enter") return tk(it()[k]);
            else if (e.key === "Escape") return op(false);
            else return;
            e.preventDefault();
            hi();
          };
          i.onblur = () => op(false);
          dr();
          op(true);
        },
      ],
      [
        "Filters",
        "Every dot cloud is one task. Rules you add dim what does not match, so you see how much is left before you apply.",
        `${S} .flx0{position:absolute;inset:26px 34px;display:flex;flex-direction:column} .fb{display:flex;gap:8px;align-items:center;flex-wrap:wrap} .fw{position:relative} .fc0{min-height:48px;padding:0 15px;border-radius:24px;display:flex;align-items:center;gap:9px;font-size:16px;color:var(--tx);background:${W}.08)} .fc0:hover{background:${W}.15);color:#fff} .fc0.on{background:${P};color:${INK}} .fc0 svg{width:17px;height:17px} .fw .pp0{right:auto;min-width:210px} .rst{min-height:48px;padding:0 14px;color:var(--mu);font-size:16px} .rst:hover{color:#fff} .cn0{margin-left:auto;font-size:17px;color:var(--mu)} .cn0 b{font-weight:300;font-size:29px;color:#fff;letter-spacing:-.03em} .gz0{position:relative;flex:1;margin-top:16px;min-height:0}`,
        `<div class="flx0"><div class="fb"></div><div class="gz0"></div></div>`,
        (el) => {
          const f = [
              ["Area", mk()],
              ["When", ["Today", "This week", "Later"]],
              ["Length", ["Under 30m", "30m to 1h", "Over 1h"]],
            ],
            v = [0, -1, -1],
            fb = $(".fb", el),
            hit = (t) => (v[0] < 0 || t.a === v[0]) && (v[1] < 0 || t.w === v[1]) && (v[2] < 0 || t.l === v[2]);
          fb.innerHTML =
            f
              .map(
                (q, i) =>
                  `<div class="fw"><button class="fc0" aria-haspopup="listbox"><span></span>${ic("down")}</button><div class="pp0" role="listbox" aria-label="${q[0]}">${["Any", ...q[1]].map((n) => `<button class="it0" role="option"><span>${n}</span>${ok}</button>`).join("")}</div></div>`,
              )
              .join("") + `<button class="rst">Clear all</button><span class="cn0" role="status"></span>`;
          const g = Z.g(
            $(".gz0", el),
            5200,
            (i, w, h) => {
              const k = i % 48,
                c = k % 16,
                r = Math.floor(k / 16),
                a = R(i, 1) * TAU,
                q = Math.sqrt(R(i, 2)) * (8 + FT[k].l * 6);
              return [w * ((c + 0.5) / 16) + Math.cos(a) * q, h * ((r + 0.5) / 3) + Math.sin(a) * q, 0.6];
            },
            {
              mod: (i, q, t, w, h) => {
                const on = FT[i % 48].ok;
                q.b = on ? 0.45 + 0.5 * R(i, 3) : 0.1;
                if (!on) {
                  q.x += (R(i, 4) - 0.5) * 26;
                  q.y += (R(i, 5) - 0.5) * 26;
                }
              },
            },
          );
          const up = () => {
            FT.forEach((t) => (t.ok = hit(t)));
            $$(".fw", el).forEach((n, i) => {
              const c = $(".fc0", n);
              $("span", c).textContent = v[i] < 0 ? f[i][0] : f[i][1][v[i]];
              c.classList.toggle("on", v[i] >= 0);
              $$(".it0", n).forEach((q, k) => q.setAttribute("aria-selected", k - 1 === v[i]));
            });
            $(".cn0", el).innerHTML = `<b>${FT.filter((t) => t.ok).length}</b> of 48 tasks`;
            if (O.reduced) O.kick();
          };
          $$(".fw", el).forEach((n, i) => {
            const z = pop(n, $(".fc0", n), $(".pp0", n));
            $$(".it0", n).forEach(
              (q, k) =>
                (q.onclick = () => {
                  v[i] = k - 1;
                  z.set(false, true);
                  up();
                }),
            );
          });
          $(".rst", el).onclick = () => {
            v.fill(-1);
            up();
          };
          up();
        },
        { wide: 1, h: 430 },
      ],
      [
        "Find anything",
        "One field for pages, tasks and actions. Opens with Ctrl K in the app. Try “no” or “new”.",
        `${S} .fa{position:absolute;inset:22px;border-radius:19px;padding:10px;${SM}} .fa>div:first-child{display:flex;align-items:center;gap:12px;padding:0 12px;border-bottom:1px solid ${W}.12);margin-bottom:6px} .fa input{flex:1;height:56px;font-size:21px;font-weight:300} kbd{font:inherit;font-size:14px;color:var(--mu);padding:2px 8px;border-radius:6px;background:#0005}`,
        `<div class="fa"><div>${ic("search")}<input aria-label="Find anything" placeholder="Find anything" autocomplete="off" /><kbd>Esc</kbd></div><div class="rs0" role="listbox"></div></div>`,
        (el) => {
          el.classList.add("sky");
          const L = [
              ...O.nav.map((n) => [n[0], n[1], "Page"]),
              ["plus", "New task", "Action"],
              ["note", "New note", "Action"],
              ["focus", "Start focus", "Action"],
              ...O.tasks.slice(4).map((t) => ["tasks", t.title, clock(t.s)]),
            ],
            i = $("input", el),
            r = $(".rs0", el);
          let k = 0;
          const hi = () =>
              $$(".it0", r).forEach((n, q) => {
                n.classList.toggle("at", q === k);
                n.setAttribute("aria-selected", q === k);
              }),
            dr = () => {
              const q = i.value.trim().toLowerCase(),
                f = (
                  q
                    ? L.filter((n) => n[1].toLowerCase().includes(q)).sort((a, c) => a[1].toLowerCase().indexOf(q) - c[1].toLowerCase().indexOf(q))
                    : [L[10], L[13], L[1], L[14], L[7]]
                ).slice(0, 5);
              r.innerHTML = f.length
                ? f
                    .map(
                      (n) => `<button class="it0" role="option" tabindex="-1">${ic(n[0])}<span>${U.esc(n[1])}</span><small>${n[2]}</small></button>`,
                    )
                    .join("")
                : `<button class="it0" role="option" tabindex="-1">${ic("note")}<span>Save “${U.esc(i.value)}” as a note</span></button>`;
              k = 0;
              hi();
            },
            go = (n) => n && O.toast(`Would open: ${$("span", n).textContent}`);
          i.oninput = dr;
          r.onclick = (e) => go(e.target.closest(".it0"));
          r.onpointermove = (e) => {
            const n = $$(".it0", r).indexOf(e.target.closest(".it0"));
            if (n >= 0 && n !== k) {
              k = n;
              hi();
            }
          };
          i.onkeydown = (e) => {
            const n = $$(".it0", r).length;
            if (/ArrowDown|ArrowUp/.test(e.key)) {
              e.preventDefault();
              k = (k + (e.key === "ArrowDown" ? 1 : -1) + n) % n;
              hi();
            }
            if (e.key === "Enter") go($$(".it0", r)[k]);
            if (e.key === "Escape") {
              i.value = "";
              dr();
            }
          };
          dr();
        },
      ],
      [
        "Time range",
        "Two handles over your energy curve. Drag the middle to move both.",
        `${S} .tr0{position:relative;width:min(380px,86%)} .tr0 h4{font-weight:250;font-size:33px;letter-spacing:-.035em;color:#fff;text-align:center} .tr0 p{text-align:center;font-size:15.5px} .tk1{position:relative;height:130px;margin-top:16px;touch-action:none;cursor:grab} .tk1 button{position:absolute;top:0;bottom:0;width:44px;margin-left:-22px;cursor:ew-resize;z-index:2} .tk1 button::before{content:"";position:absolute;left:21px;top:0;bottom:0;width:2px;background:${P}} .tk1 button::after{content:"";position:absolute;left:14px;top:50%;width:16px;height:34px;margin-top:-17px;border-radius:8px;background:${P};box-shadow:0 5px 10px #000a}`,
        `<div class="tr0"><h4 role="status"></h4><p></p><div class="tk1"><button role="slider" aria-label="From"></button><button role="slider" aria-label="Until"></button></div></div>`,
        (el) => {
          const k = $(".tk1", el),
            h = $$("button", k),
            v = [570, 1020],
            a = 360,
            z = 1440,
            u = (m) => (m - a) / (z - a),
            up = () => {
              h.forEach((n, i) => {
                n.style.left = u(v[i]) * 100 + "%";
                n.setAttribute("aria-valuemin", a);
                n.setAttribute("aria-valuemax", z);
                n.setAttribute("aria-valuenow", v[i]);
                n.setAttribute("aria-valuetext", clock(v[i]));
              });
              $("h4", el).textContent = `${clock(v[0])} to ${clock(v[1])}`;
              let e = 0,
                t = 0;
              for (let m = v[0]; m < v[1]; m += 10) {
                e += O.field.energy(1, m / 60);
                t++;
              }
              $("p", el).textContent = `${dur(v[1] - v[0])}, ${Math.round((e / t) * 100)}% average energy`;
              if (O.reduced) O.kick();
            };
          let d = null;
          k.onpointerdown = (e) => {
            const i = h.indexOf(e.target);
            d = { i, x: e.clientX, v: [...v] };
            k.setPointerCapture(e.pointerId);
          };
          k.onpointermove = (e) => {
            if (!d) return;
            const st = e.shiftKey ? 1 : 5,
              q = Math.round((((e.clientX - d.x) / k.clientWidth) * (z - a)) / st) * st;
            if (d.i < 0) {
              const L = d.v[1] - d.v[0];
              v[0] = clamp(d.v[0] + q, a, z - L);
              v[1] = v[0] + L;
            } else v[d.i] = d.i ? clamp(d.v[1] + q, v[0] + 15, z) : clamp(d.v[0] + q, a, v[1] - 15);
            up();
          };
          k.onpointerup = k.onpointercancel = () => (d = null);
          h.forEach(
            (n, i) =>
              (n.onkeydown = (e) => {
                const q = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key];
                if (q) {
                  e.preventDefault();
                  v[i] = i ? clamp(v[1] + q, v[0] + 15, z) : clamp(v[0] + q, a, v[1] - 15);
                  up();
                }
              }),
          );
          Z.g(
            k,
            2600,
            (i, w, H) => {
              const x = R(i, 1),
                e = O.field.energy(1, (a + x * (z - a)) / 60),
                t = i % 4 === 0;
              return [x * w, H - 3 - e * H * 0.9 * (t ? 1 : R(i, 2)), t ? 0.9 : 0.4];
            },
            {
              part: 0,
              mod: (i, q, t, w) => {
                const m = a + (q.x / w) * (z - a);
                if (m < v[0] || m > v[1]) q.b *= 0.22;
              },
            },
          );
          up();
        },
      ],
      [
        "Popover",
        "A small card with more, tied to what you pressed. For details you may also want to act on.",
        `${S} .ch2{color:var(--hi);font-size:21px;font-weight:300;min-height:48px;border-bottom:1.5px dotted ${W}.5)} .w0{display:grid;justify-items:center} .pp0{left:50%;right:auto;width:300px;margin-left:-150px;padding:20px;top:calc(100% + 14px)} .pp0::before{content:"";position:absolute;left:50%;top:-6px;width:12px;height:12px;margin-left:-6px;rotate:45deg;background:#4a494c;border-radius:3px 0 0 0} .pp0 h4{font-weight:300;font-size:20px;color:#fff} .pp0 p{font-size:15.5px;margin:4px 0 6px} .gz0{position:relative;height:76px;margin-bottom:12px} .pp0 .gb{background:#0d0e0f99;width:100%}`,
        `<div class="w0 tp"><button class="ch2" aria-haspopup="dialog">Thursday 10:30</button><div class="pp0" role="dialog" aria-label="Why Thursday 10:30">${"<h4>Your best hour</h4><p>From seven weeks of focus time.</p>"}<div class="gz0"></div>${b("Protect it every week", "focus", 'data-work="Protected"')}</div></div>`,
        (el) => {
          const w = $(".w0", el);
          Z.wire(el, "rise");
          Z.g($(".gz0", el), 1500, (i, W0, H) => {
            const u = R(i, 1),
              v = O.field.focus(3, 6 + u * 16),
              t = i % 3 === 0;
            return [u * W0, H - 2 - v * H * 0.92 * (t ? 1 : R(i, 2)), t ? 0.95 : 0.35];
          });
          pop(w, $(".ch2", w), $(".pp0", w), { sel: ".gb" });
          w.classList.add("opn");
          $(".ch2", w).setAttribute("aria-expanded", true);
        },
      ],
      [
        "Tooltip",
        "The name and its key, after a short wait. Moving to the next icon shows it at once.",
        `${S} .tt0{position:relative;display:flex;gap:6px} .tt0>button{width:54px;height:54px;border-radius:12px;display:grid;place-items:center;color:var(--hi);background:${W}.08)} .tt0>button:hover{background:${W}.17)} .tpp{position:absolute;bottom:calc(100% + 12px);left:0;translate:-50% 0;padding:9px 14px;border-radius:10px;white-space:nowrap;font-size:15.5px;color:#fff;pointer-events:none;opacity:0;transition:opacity .2s,left .3s var(--e);${SM}} .tpp.on{opacity:1} .tpp kbd{font:inherit;color:var(--mu);margin-left:9px}`,
        `<div class="tt0">${[
          ["plus", "Write", "N"],
          ["search", "Find", "Ctrl K"],
          ["hide", "Hide the side", "H"],
          ["focus", "Clear the screen", "Space"],
        ]
          .map((q) => `<button aria-label="${q[1]}" data-k="${q[2]}">${ic(q[0])}</button>`)
          .join("")}<span class="tpp" role="tooltip"></span></div>`,
        (el) => {
          const t = $(".tpp", el);
          let tm,
            hot = 0;
          const sh = (n, now) => {
              clearTimeout(tm);
              tm = setTimeout(
                () => {
                  t.innerHTML = `${n.getAttribute("aria-label")}<kbd>${n.dataset.k}</kbd>`;
                  t.style.left = n.offsetLeft + n.offsetWidth / 2 + "px";
                  t.classList.add("on");
                  hot = 1;
                },
                now || hot ? 0 : 450,
              );
            },
            hd = () => {
              clearTimeout(tm);
              tm = setTimeout(() => {
                t.classList.remove("on");
                setTimeout(() => (hot = 0), 300);
              }, 120);
            };
          $$("button", el).forEach((n) => {
            n.onpointerenter = () => sh(n);
            n.onpointerleave = hd;
            n.onfocus = () => sh(n, 1);
            n.onblur = hd;
            n.onkeydown = (e) => e.key === "Escape" && hd();
          });
          sh($$("button", el)[1], 1);
        },
      ],
      [
        "Right-click menu",
        "Opens where you press. The harmful action is apart and must be held.",
        `${S} .zn{position:absolute;inset:22px;border-radius:14px;display:grid;align-content:start;padding:20px;color:var(--mu);font-size:16px;box-shadow:inset 0 0 0 1px ${W}.12)} .cm{position:absolute;z-index:5;width:236px;padding:6px;border-radius:15px;${SM};opacity:0;visibility:hidden;scale:.95;transform-origin:0 0;transition:opacity .2s,scale .25s var(--e)} .cm.on{opacity:1;visibility:visible;scale:1} .cm hr{border:0;height:1px;margin:6px 10px;background:${W}.13)} .cm .hd{isolation:isolate} .cm .hd::before{border-radius:10px;clip-path:inset(0 calc(100% - var(--p,0)*100%) 0 0 round 10px)}`,
        `<div class="zn" tabindex="0" aria-label="Area with a right-click menu">Right-click anywhere here</div><div class="cm on" role="menu" style="left:80px;top:76px">${[
          ["clock", "Change time", "T"],
          ["later", "Move to later", "L"],
          ["note", "Add a note", ""],
        ]
          .map((q) => `<button class="it0" role="menuitem">${ic(q[0])}<span>${q[1]}</span><small>${q[2]}</small></button>`)
          .join("")}<hr /><button class="it0 dl1" role="menuitem">${ic("trash")}<span>Hold to delete</span></button></div>`,
        (el) => {
          const z = $(".zn", el),
            m = $(".cm", el),
            off = () => m.classList.remove("on"),
            op = (x, y) => {
              m.classList.remove("on");
              m.style.left = clamp(x, 10, el.clientWidth - 246) + "px";
              m.style.top = clamp(y, 10, el.clientHeight - 226) + "px";
              setTimeout(() => {
                m.classList.add("on");
                $(".it0", m).focus({ preventScroll: true });
              }, 20);
            };
          z.oncontextmenu = (e) => {
            e.preventDefault();
            const r = el.getBoundingClientRect();
            op(e.clientX - r.left, e.clientY - r.top);
          };
          z.onclick = off;
          z.onkeydown = (e) => {
            if (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10")) {
              e.preventDefault();
              op(60, 60);
            }
          };
          m.onkeydown = (e) => {
            const l = $$(".it0", m),
              i = l.indexOf(document.activeElement);
            if (/ArrowDown|ArrowUp/.test(e.key)) {
              e.preventDefault();
              l[(i + (e.key === "ArrowDown" ? 1 : -1) + l.length) % l.length].focus();
            }
            if (e.key === "Escape") {
              off();
              z.focus({ preventScroll: true });
            }
          };
          $$(".it0:not(.dl1)", m).forEach(
            (n) =>
              (n.onclick = () => {
                O.toast(`${$("span", n).textContent}: demo only`);
                off();
              }),
          );
          Z.hold($(".dl1", m), () => setTimeout(off, 500), { word: "Deleted" });
        },
      ],
      [
        "Dialog",
        "For one decision that needs your full attention. The page behind goes dark and still.",
        `${S} .bh0{position:absolute;inset:0;padding:26px;display:grid;gap:10px;align-content:start;transition:.4s;color:var(--mu)} .bh0 i{height:46px;border-radius:9px;background:#26272a} .dm{filter:blur(5px) brightness(.35)} .dl2{position:absolute;left:50%;top:50%;width:min(350px,88%);translate:-50% -50%;border-radius:20px;padding:26px;${SM};transition:.35s var(--e)} .dl2:not(.off){transition:.35s var(--e),visibility 0s} .dl2.off{opacity:0;visibility:hidden;scale:.94} .dl2 h4{font-weight:300;font-size:24px;line-height:1.2;color:#fff} .dl2 p{margin:8px 0 22px;font-size:16px} .rw0{display:flex;gap:8px} .dl2 .gb{background:#0d0e0f99} .dl2 .pp{background:${P};flex:1} .op0{position:absolute;left:50%;top:50%;translate:-50% -50%}`,
        `<div class="bh0 dm" aria-hidden="true"><i></i><i></i><i></i><i></i></div>${b("Open the dialog", "", "data-op").replace('class="gb ', 'class="gb op0 ')}<section class="dl2" role="dialog" aria-label="Move the whole evening?"><h4>Move the whole evening?</h4><p>Dinner now ends at 20:15. Three tasks would start 45 minutes later.</p><div class="rw0">${b("Move them", "", "data-c", "pp")}${b("Leave it", "", "data-c")}</div></section>`,
        (el) => {
          Z.wire(el, "rise");
          const d = $(".dl2", el),
            o = $("[data-op]", el),
            set = (v) => {
              d.classList.toggle("off", !v);
              $(".bh0", el).classList.toggle("dm", v);
              o.style.visibility = v ? "hidden" : "";
            };
          o.onclick = () => {
            set(true);
            setTimeout(() => $(".pp", d).focus({ preventScroll: true }), 40);
          };
          const cl = () => {
            set(false);
            o.focus({ preventScroll: true });
          };
          $$("[data-c]", el).forEach((n) => (n.onclick = cl));
          d.onkeydown = (e) => {
            if (e.key === "Escape") cl();
            if (e.key === "Tab") {
              const l = $$("button", d),
                i = l.indexOf(document.activeElement);
              e.preventDefault();
              l[(i + (e.shiftKey ? -1 : 1) + l.length) % l.length].focus();
            }
          };
          set(true);
        },
      ],
      [
        "Text field",
        "Rest, writing, wrong and right, in one field. Try an address without @.",
        `${S} .w0{display:grid;gap:22px} .ff{position:relative} .ff input{width:100%;height:62px;border-radius:12px;padding:20px 48px 0 17px;font-size:18px;background:#0d0e0f;box-shadow:inset 2px 3px 8px #000a,inset 0 0 0 1.5px var(--bc,${W}.1));transition:box-shadow .25s} .ff label{position:absolute;left:17px;top:20px;font-size:17px;color:var(--mu);pointer-events:none;transition:.22s var(--e);transform-origin:0 0;z-index:2} .ff input:is(:focus,:not(:placeholder-shown))~label{transform:translateY(-12px) scale(.82)} .ff input:focus{--bc:${W}.75)} .ff.er input{--bc:#c9674b} .ff p{font-size:14.5px;min-height:22px;margin-top:6px;color:var(--mu)} .ff.er p{color:#e79a83} .ff>svg{position:absolute;right:16px;top:20px;opacity:0;transition:.3s} .ff.gd>svg{opacity:1;color:#fff}`,
        `<div class="w0"><div class="ff"><input id="g13a" placeholder=" " value="Winter plan" /><label for="g13a">Name</label><p>Shown at the top of the page</p></div><div class="ff"><input id="g13b" placeholder=" " value="mom at home" aria-describedby="g13c" /><label for="g13b">Email</label>${ic("check")}<p id="g13c" role="status"></p></div></div>`,
        (el) => {
          const f = $$(".ff", el)[1],
            i = $("input", f),
            c = () => {
              const g = /^\S+@\S+\.\S+$/.test(i.value),
                e = i.value && !g;
              f.classList.toggle("er", !!e);
              f.classList.toggle("gd", g);
              i.setAttribute("aria-invalid", !!e);
              $("p", f).textContent = e ? "An address needs an @, like name@place.com" : g ? "Looks right" : "Only used for reminders";
            };
          i.oninput = c;
          c();
        },
      ],
      [
        "Amount",
        "Type it, press the ends, or pull the number sideways. Pull further for bigger steps.",
        `${S} .am{display:flex;align-items:center;width:min(350px,88%);height:104px;border-radius:18px;background:#0d0e0f;box-shadow:inset 3px 4px 12px #000b,inset -1px -1px 0 ${W}.1);overflow:hidden;position:relative} .am button{width:62px;height:100%;display:grid;place-items:center;color:var(--tx);z-index:2} .am button:hover{color:#fff;background:${W}.07)} .am input{position:relative;z-index:2;flex:1;width:0;text-align:center;font-size:44px;font-weight:250;letter-spacing:-.04em;cursor:ew-resize;touch-action:none;height:100%} .am input:focus{cursor:text} .nn0{margin-top:14px;font-size:15.5px;text-align:center}`,
        `<div class="am"><button aria-label="One less">${ic("minus")}</button><input inputmode="decimal" aria-label="Amount in euros" /><button aria-label="One more">${ic("plus")}</button></div><p class="nn0" role="status"></p>`,
        (el) => {
          let v = 2340,
            d = null;
          const i = $(".am input", el),
            n = $(".nn0", el),
            up = (t) => {
              v = clamp(v, 0, 116000);
              if (!t) i.value = eur(v, 1);
              n.textContent = v <= O.money.left ? `${eur(O.money.left - v)} stays for December` : `${eur(v - O.money.left)} more than you have left`;
              if (O.reduced) O.kick();
            };
          $$(".am button", el).forEach(
            (q, k) =>
              (q.onclick = () => {
                v += k ? 100 : -100;
                up();
              }),
          );
          i.onpointerdown = (e) => {
            if (document.activeElement !== i) {
              d = { x: e.clientX, v, m: 0 };
              i.setPointerCapture(e.pointerId);
              e.preventDefault();
            }
          };
          i.onpointermove = (e) => {
            if (d) {
              const q = e.clientX - d.x;
              if (Math.abs(q) > 3) d.m = 1;
              v = Math.round((d.v + Math.sign(q) * (Math.abs(q) * 10 + q * q * 0.35)) / 10) * 10;
              up();
            }
          };
          i.onpointerup = () => {
            if (d && !d.m) {
              i.focus({ preventScroll: true });
              i.select();
            }
            d = null;
          };
          i.oninput = () => {
            const q = parseFloat(
              i.value
                .replace(/[^\d.,]/g, "")
                .replace(/,(?=\d{3})/g, "")
                .replace(",", "."),
            );
            if (!isNaN(q)) {
              v = Math.round(q * 100);
              up(1);
            }
          };
          i.onblur = () => up();
          i.onkeydown = (e) => {
            const q = { ArrowUp: 100, ArrowDown: -100 }[e.key];
            if (q) {
              e.preventDefault();
              v += e.shiftKey ? q * 10 : q;
              up();
            }
            if (e.key === "Enter") i.blur();
          };
          Z.g($(".am", el), 1500, () => [0, 0, 0], {
            part: 0,
            k: 10,
            mod: (k, q, t, w, h) => {
              const f = clamp(v / O.money.left, 0, 1),
                a = R(k, 1);
              q.x = a * w * Math.max(0.01, f);
              q.y = h - 3 - R(k, 2) ** 2.4 * 26;
              q.b = R(k, 3) < 0.12 + f ? 0.75 * (1 - R(k, 2) * 0.6) : 0;
            },
          });
          up();
        },
      ],
      [
        "Slider",
        "The grain is the value. It piles up behind the handle and pushes when you drag fast.",
        `${S} .sls{width:min(350px,86%);display:grid;gap:30px} .sl1>div:first-child{display:flex;justify-content:space-between;font-size:16.5px;color:var(--tx)} .sl1 b{font-weight:300;color:#fff;font-size:21px} .rt1{position:relative;height:46px;touch-action:none;cursor:pointer;border-radius:8px} .rt1::before{content:"";position:absolute;left:0;right:0;bottom:8px;height:2px;background:${W}.15)} .rt1 i{position:absolute;bottom:1px;width:16px;height:32px;margin-left:-8px;border-radius:8px;background:${P};box-shadow:0 5px 10px #000a}`,
        `<div class="sls">${["Energy today", "Urgency"].map((n) => `<div class="sl1"><div><span>${n}</span><b></b></div><div class="rt1" role="slider" tabindex="0" aria-label="${n}" aria-valuemin="0" aria-valuemax="100"><i></i></div></div>`).join("")}</div>`,
        (el) =>
          $$(".sl1", el).forEach((s, k) => {
            let v = k ? 0.5 : 0.64,
              vel = 0,
              on = 0;
            const r = $(".rt1", s),
              up = () => {
                if (k) v = Math.round(v * 4) / 4;
                $("i", r).style.left = v * 100 + "%";
                const t = k ? `${Math.round(v * 4) + 1} of 5` : `${Math.round(v * 100)}%`;
                $("b", s).textContent = t;
                r.setAttribute("aria-valuenow", Math.round(v * 100));
                r.setAttribute("aria-valuetext", t);
                if (O.reduced) O.kick();
              },
              at = (e) => {
                const b0 = r.getBoundingClientRect(),
                  n = clamp((e.clientX - b0.left) / b0.width, 0, 1);
                vel += (n - v) * 9;
                v = n;
                up();
              };
            r.onpointerdown = (e) => {
              on = 1;
              r.setPointerCapture(e.pointerId);
              at(e);
            };
            r.onpointermove = (e) => on && at(e);
            r.onpointerup = r.onpointercancel = () => (on = 0);
            r.onkeydown = (e) => {
              const q = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
              if (q) {
                e.preventDefault();
                v = clamp(v + q * (k ? 0.25 : 0.01), 0, 1);
                up();
              }
            };
            Z.g(r, 1300, () => [0, 0, 0], {
              k: 11,
              part: 0,
              pre: (t, dt) => {
                vel *= Math.exp(-dt * 6);
              },
              mod: (i, q, t, w, h) => {
                const a = R(i, 1),
                  b0 = R(i, 2);
                q.x = a ** 0.7 * v * w;
                q.y = h - 10 - b0 ** 2.2 * (6 + a ** 3 * (12 + Math.min(18, Math.abs(vel) * 14)));
                q.b = 0.35 + 0.6 * (1 - b0);
              },
            });
            up();
          }),
      ],
      [
        "On and off",
        "Grain pours to the side that is on. For settings that apply at once.",
        `${S} .tgs{width:min(360px,86%);display:grid;gap:4px} .tg0{width:100%;min-height:68px;display:flex;align-items:center;gap:16px;text-align:left} .tg0>span{flex:1;font-size:17px;color:var(--hi)} .tg0 small{display:block;font-size:14.5px;color:var(--mu)} .tg0>i{position:relative;width:68px;height:36px;border-radius:18px;background:#0c0d0e;box-shadow:inset 2px 3px 8px #000d,inset 0 0 0 1px ${W}.14);overflow:hidden} .tg0>i>b{position:absolute;left:4px;top:4px;width:28px;height:28px;border-radius:50%;background:#55555a;transition:.35s var(--e);box-shadow:0 3px 7px #000a} [aria-checked=true]>i>b{transform:translateX(32px);background:${P}}`,
        `<div class="tgs">${[
          ["Quiet after 21:00", "Only the bed time reminder", 1],
          ["Make room for new tasks", "Later ones move by themselves", 1],
          ["Ask before a task moves", "", 0],
        ]
          .map(
            (q) =>
              `<button class="tg0" role="switch" aria-checked="${!!q[2]}"><span>${q[0]}${q[1] ? `<small>${q[1]}</small>` : ""}</span><i><b></b></i></button>`,
          )
          .join("")}</div>`,
        (el) =>
          $$(".tg0", el).forEach((t) => {
            const on = () => t.getAttribute("aria-checked") === "true",
              g = Z.g($("i", t), 420, () => [0, 0, 0], {
                k: 8,
                part: 0,
                mod: (i, q, s, w, h) => {
                  const a = R(i, 1),
                    o = on();
                  q.x = o ? 5 + a * 34 : 42 + a * 20;
                  q.y = h - 4 - R(i, 2) ** (o ? 1.1 : 3) * (h - 9);
                  q.b = o ? 0.75 : 0.18;
                },
              });
            t.onclick = () => {
              t.setAttribute("aria-checked", !on());
              g.burst(34, 18, 110);
            };
          }),
      ],
      [
        "Checks and choices",
        "Squares for many, circles for one. The mark is made of grain and falls out when you clear it.",
        `${S} .cks{display:grid;grid-template-columns:1fr 1fr;gap:26px;width:min(390px,90%)} .cks fieldset{border:0;display:grid;align-content:start;gap:2px} legend{color:var(--mu);font-size:15px;margin-bottom:6px} .ck1{min-height:50px;display:flex;align-items:center;gap:13px;font-size:16.5px;color:var(--tx);text-align:left} .ck1:hover,.ck1[aria-checked=true]{color:#fff} .ck1>i{position:relative;width:30px;height:30px;flex:none;border-radius:8px;background:#0c0d0e;box-shadow:inset 2px 2px 6px #000d,inset 0 0 0 1.5px ${W}.26);transition:.25s} [role=radio]>i{border-radius:50%} [aria-checked=true]>i{box-shadow:inset 2px 2px 6px #000d,inset 0 0 0 1.5px ${W}.85)}`,
        `<div class="cks"><fieldset><legend>Remind me about</legend>${["Bills", "Birthdays", "Habits"].map((n, i) => `<button class="ck1" role="checkbox" aria-checked="${i < 2}"><i></i>${n}</button>`).join("")}</fieldset><fieldset role="radiogroup"><legend>Week starts on</legend>${["Monday", "Saturday", "Sunday"].map((n, i) => `<button class="ck1" role="radio" aria-checked="${!i}" tabindex="${i ? -1 : 0}"><i></i>${n}</button>`).join("")}</fieldset></div>`,
        (el) => {
          $$(".ck1", el).forEach((c) => {
            const rd = c.getAttribute("role") === "radio";
            Z.g($("i", c), 170, () => [0, 0, 0], {
              k: 9,
              part: 0,
              pad: 12,
              drift: 0.25,
              mod: (i, q, t, w, h) => {
                const on = c.getAttribute("aria-checked") === "true";
                if (!on) {
                  q.x = w / 2 + (R(i, 1) - 0.5) * w;
                  q.y = h + 10;
                  q.b = 0;
                  return;
                }
                if (rd) {
                  const a = R(i, 1) * TAU,
                    r = Math.sqrt(R(i, 2)) * 7;
                  q.x = w / 2 + Math.cos(a) * r;
                  q.y = h / 2 + Math.sin(a) * r;
                } else [q.x, q.y] = Z.tick(i, w / 2, h / 2, 8);
                q.b = 1;
              },
            });
          });
          const rs = $$("[role=radio]", el),
            pk = (n) => {
              rs.forEach((q) => {
                q.setAttribute("aria-checked", q === n);
                q.tabIndex = q === n ? 0 : -1;
              });
              if (O.reduced) O.kick();
            };
          $$("[role=checkbox]", el).forEach(
            (c) =>
              (c.onclick = () => {
                c.setAttribute("aria-checked", c.getAttribute("aria-checked") !== "true");
              }),
          );
          rs.forEach((n, i) => {
            n.onclick = () => pk(n);
            n.onkeydown = (e) => {
              const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
              if (d) {
                e.preventDefault();
                const q = rs[(i + d + 3) % 3];
                pk(q);
                q.focus();
              }
            };
          });
        },
      ],
      [
        "Drop a file",
        "Grain opens like a mouth when a file comes near. The name stays here, nothing is uploaded.",
        `${S} .dz{position:absolute;inset:22px;border-radius:18px;display:grid;place-content:center;justify-items:center;text-align:center;gap:6px;color:var(--tx);font-size:16px;cursor:pointer} .dz h4{font-weight:300;font-size:22px;color:#fff} .dz input{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer} .dz:focus-within{outline:1.5px solid ${W}.8);outline-offset:-1px}`,
        `<div class="dz"><h4>Drop a backup or statement</h4><span role="status">or press to choose one</span><input type="file" aria-label="Choose a file" /></div>`,
        (el) => {
          const z = $(".dz", el),
            i = $("input", z);
          let o = 0;
          Z.g(z, 2800, () => [0, 0, 0], {
            k: 6,
            part: 30,
            mod: (k, q, t, w, h) => {
              const p = 2 * (w + h - 60),
                d = ((R(k, 1) + t * 0.004) % 1) * p,
                e = R(k, 2) ** 2 * (o ? 34 : 7) + (o ? 12 : 0),
                a = w - 30,
                c = h - 30;
              if (d < a) {
                q.x = 15 + d;
                q.y = 5 + e;
              } else if (d < a + c) {
                q.x = w - 5 - e;
                q.y = 15 + d - a;
              } else if (d < 2 * a + c) {
                q.x = w - 15 - (d - a - c);
                q.y = h - 5 - e;
              } else {
                q.x = 5 + e;
                q.y = h - 15 - (d - 2 * a - c);
              }
              q.b = (o ? 0.9 : 0.55) * (1 - R(k, 2) * 0.7);
            },
          });
          const set = (v) => () => {
            o = v;
            if (O.reduced) O.kick();
          };
          z.addEventListener("dragover", (e) => {
            e.preventDefault();
            o = 1;
          });
          z.addEventListener("dragleave", set(0));
          z.addEventListener("pointerenter", set(1));
          z.addEventListener("pointerleave", set(0));
          const nm = (f) => {
            if (f) {
              $("h4", z).textContent = f.name.slice(0, 32);
              $("span", z).textContent = `${Math.max(1, Math.round(f.size / 1024))} KB, ready. Only shown here.`;
            }
          };
          z.addEventListener("drop", (e) => {
            e.preventDefault();
            o = 0;
            nm(e.dataTransfer.files[0]);
          });
          i.onchange = () => nm(i.files[0]);
        },
      ],
      [
        "Tags",
        "Type and press Enter to add. The cross, or Backspace, takes one away and it crumbles.",
        `${S} .tgf{position:relative;width:min(370px,88%);min-height:150px;align-content:start;border-radius:16px;padding:12px;display:flex;flex-wrap:wrap;gap:7px;background:#0d0e0f;box-shadow:inset 3px 4px 10px #000b,inset 0 0 0 1px ${W}.1)} .tgf:focus-within{box-shadow:inset 3px 4px 10px #000b,inset 0 0 0 1.5px ${W}.6)} .tq{height:44px;padding:0 4px 0 15px;border-radius:22px;background:#2f2f34;color:var(--hi);font-size:16px;display:flex;align-items:center;transition:.3s} .tq button{width:36px;height:44px;display:grid;place-items:center;color:var(--mu)} .tq button:hover{color:#fff} .tq svg{width:16px;height:16px} .tq.gn0{opacity:0;scale:.8} .tgf input{flex:1;min-width:110px;height:44px;padding:0 8px;font-size:16px}`,
        `<div class="tgf"><input aria-label="Add a tag" placeholder="Add a tag" /></div>`,
        (el) => {
          const f = $(".tgf", el),
            i = $("input", f),
            g = Z.g(f, 700, (k, w, h) => [R(k, 1) * w, h - 3 - R(k, 2) ** 4 * 10, 0.4], { k: 4 }),
            add = (n) => {
              const t = E("span", "tq");
              t.append(n);
              const x = E("button", "", t, ic("x"));
              x.setAttribute("aria-label", `Remove ${n}`);
              x.onclick = () => rm(t);
              f.insertBefore(t, i);
            },
            rm = (t) => {
              if (!t || t.classList.contains("gn0")) return;
              const x = t.offsetLeft + t.offsetWidth / 2,
                y = t.offsetTop + 22;
              g.show((k, w, h) => [t.offsetLeft + R(k, 1) * t.offsetWidth, t.offsetTop + R(k, 2) * 44, 0.8]);
              setTimeout(() => g.show((k, w, h) => [R(k, 1) * w, h - 3 - R(k, 2) ** 4 * 10, 0.4]), 260);
              t.classList.add("gn0");
              setTimeout(() => t.remove(), 300);
              i.focus({ preventScroll: true });
            };
          ["core", "design", "grain"].forEach(add);
          i.onkeydown = (e) => {
            if (e.key === "Enter" && i.value.trim()) {
              add(i.value.trim().slice(0, 24));
              i.value = "";
            }
            if (e.key === "Backspace" && !i.value) rm($$(".tq", f).at(-1));
          };
          f.onclick = (e) => e.target === f && i.focus();
        },
      ],
      [
        "Waiting",
        "First dust where the content will be, then the content itself. Known length gets a line, unknown gets a slow drift.",
        `${S} .wt1{position:absolute;inset:24px 28px;display:flex;flex-direction:column;gap:14px} .gz0{position:relative;flex:1} .rl{position:absolute;inset:0;display:grid;align-content:space-evenly;transition:opacity .5s} .rl div{display:flex;justify-content:space-between;font-size:18px;color:var(--hi)} .rl span{color:var(--mu)} .rl.off{opacity:0} .wt1>p{font-size:15.5px} .pb{position:relative;height:16px}`,
        `<div class="wt1"><div class="gz0"><div class="rl off">${[
          ["Groceries", "€286"],
          ["Eating out", "€194"],
          ["Transport", "€142"],
        ]
          .map((q) => `<div>${q[0]}<span>${q[1]}</span></div>`)
          .join("")}</div></div><p role="status"></p><div class="pb"></div>${b("Load again", "undo", "data-r")}</div>`,
        (el) => {
          Z.wire(el, "rise");
          let p = 0,
            on = 0;
          const r = $(".rl", el),
            s = $("p", el);
          Z.g($(".gz0", el), 2400, () => [0, 0, 0], {
            k: 7,
            mod: (i, q, t, w, h) => {
              const l = i % 3,
                sd = i % 5 === 0,
                a = R(i, 1),
                W0 = [0.3, 0.36, 0.32][l];
              q.x = sd ? w * (0.86 + a * 0.13) : a * w * W0;
              q.y = h * ((l + 0.5) / 3 + [0.03, 0, -0.03][l]) + (R(i, 2) - 0.5) * 15;
              const sw = Math.exp(-(((q.x / w - ((t * 0.45) % 1.5) + 0.2) * 5) ** 2));
              q.b = on ? 0.16 + 0.5 * sw : 0;
              if (!on) q.y += 20 * R(i, 3);
            },
          });
          Z.g($(".pb", el), 1100, () => [0, 0, 0], {
            k: 12,
            pre: (t, dt) => {
              if (on) {
                p = Math.min(1, p + (dt || 1) * 0.36);
                s.textContent = `Reading 312 payments, ${Math.round(p * 100)}%`;
                if (p >= 1) {
                  on = 0;
                  r.classList.remove("off");
                  s.textContent = "312 payments read";
                }
              }
            },
            mod: (i, q, t, w, h) => {
              const a = R(i, 1);
              q.x = i % 6 ? a * p * w : a * w;
              q.y = h / 2 + (R(i, 2) - 0.5) * (i % 6 ? 4 : 1);
              q.b = i % 6 ? 0.9 : 0.3;
            },
          });
          const go = () => {
            p = 0;
            on = 1;
            r.classList.add("off");
            if (O.reduced) O.kick();
          };
          $("[data-r]", el).onclick = go;
          go();
        },
      ],
      [
        "Nothing here yet",
        "Says why it is empty and gives the one next step. The dust gathers when you point at the button.",
        `${S} .em0{position:absolute;inset:0;display:grid;place-content:end center;justify-items:center;text-align:center;padding-bottom:34px;gap:5px} .em0 p{margin-bottom:16px;font-size:16px;max-width:30ch} .gz0{position:absolute;inset:0 0 150px}`,
        `<div class="gz0"></div><div class="em0"><h3>No goals yet</h3><p>A goal needs a name and a date. You can change both later.</p>${b("Set the first goal", "plus", "", "pp")}</div>`,
        (el) => {
          Z.wire(el, "rise");
          const q = $(".gb", el);
          let on = 0;
          ["pointerenter", "focus"].forEach((n) => q.addEventListener(n, () => (on = 1)));
          ["pointerleave", "blur"].forEach((n) => q.addEventListener(n, () => (on = 0)));
          q.onclick = () => O.toast("Would open a new goal");
          Z.g($(".gz0", el), 2200, () => [0, 0, 0], {
            k: 3.5,
            part: 34,
            mod: (i, o, t, w, h) => {
              const a = R(i, 1) * TAU + t * 0.04,
                l = i % 3,
                r = on ? (l === 2 ? Math.sqrt(R(i, 2)) * 9 : 30 + l * 24) : 20 + R(i, 2) * h * 0.62;
              o.x = w / 2 + Math.cos(a) * r * (on ? 1 : 1.7);
              o.y = h * 0.56 + Math.sin(a) * r * (on ? 1 : 0.8);
              o.b = on ? 0.85 : 0.35 * R(i, 3);
            },
          });
        },
      ],
      [
        "Steps",
        "Where you are in something longer. You can always go back to a finished step.",
        `${S} .stp{position:relative;width:min(380px,90%)} .st0l{position:relative;display:flex;justify-content:space-between} .st0l button{position:relative;width:76px;min-height:84px;display:grid;justify-items:center;align-content:end;font-size:15.5px;color:var(--mu);text-align:center} .st0l button:disabled{cursor:default} .st0l [aria-current]{color:#fff} .bb1{display:flex;justify-content:center;gap:8px;margin-top:26px}`,
        `<div class="stp"><div class="st0l">${["File", "Check", "Match", "Done"].map((n) => `<button>${n}</button>`).join("")}</div><div class="bb1">${b("Back", "", "data-bk")}${b("Continue", "", "data-nx", "pp")}</div></div>`,
        (el) => {
          Z.wire(el, "rise");
          let v = 1;
          const l = $$(".st0l button", el),
            up = () => {
              l.forEach((n, i) => {
                n.disabled = i > v;
                i === v ? n.setAttribute("aria-current", "step") : n.removeAttribute("aria-current");
              });
              $("[data-nx] span", el).textContent = v === 3 ? "Start over" : "Continue";
              if (O.reduced) O.kick();
            };
          l.forEach(
            (n, i) =>
              (n.onclick = () => {
                v = i;
                up();
              }),
          );
          $("[data-bk]", el).onclick = () => {
            v = Math.max(0, v - 1);
            up();
          };
          $("[data-nx]", el).onclick = () => {
            v = (v + 1) % 4;
            up();
          };
          Z.g($(".st0l", el), 1700, () => [0, 0, 0], {
            k: 7,
            part: 18,
            mod: (i, q, t, w, h) => {
              const X1 = (k) => 38 + (k * (w - 76)) / 3,
                a = R(i, 1),
                y = 30;
              if (i % 3 === 0) {
                q.x = X1(a * 3);
                q.y = y + (R(i, 2) - 0.5) * 2;
                q.b = a * 3 < v ? 0.9 : 0.2;
                const n = Math.round(a * 3);
                if (Math.abs(X1(n) - q.x) < 17) q.b = 0;
                return;
              }
              const k = i % 4,
                an = a * TAU;
              if (k < v) {
                [q.x, q.y] = Z.tick(i, X1(k), y, 9);
                q.b = 0.95;
              } else {
                const r = k === v ? 13 + R(i, 2) * 3 : 7 * Math.sqrt(R(i, 2));
                q.x = X1(k) + Math.cos(an) * r;
                q.y = y + Math.sin(an) * r;
                q.b = k === v ? 1 : 0.22;
              }
            },
          });
          up();
        },
      ],
      [
        "Table",
        "For longer lists. Press a column to sort, search above, pages below. Length is grain, as in the task rows.",
        `${S} .tb2{position:absolute;inset:22px 34px;display:flex;flex-direction:column} .th0{display:flex;align-items:center;gap:12px;margin-bottom:8px} .th0 .fd{width:280px;min-height:48px} .th0 input{flex:1;height:48px;font-size:16px} .th0 p{margin-left:auto;font-size:15.5px;color:var(--mu)} table{border-collapse:collapse;width:100%;table-layout:fixed;position:relative} th{text-align:left;font-weight:400} th button{min-height:46px;color:var(--mu);font-size:15px;display:flex;align-items:center;gap:7px} th button:hover,th[aria-sort] button{color:#fff} th svg{width:15px;height:15px;opacity:0;transition:.25s} th[aria-sort] svg{opacity:1} th[aria-sort=descending] svg{rotate:180deg} td{height:50px;border-top:1px solid ${W}.08);font-size:16.5px;color:var(--tx)} td:first-child{color:var(--hi)} tbody tr:hover td{background:${W}.04)} .pgs{display:flex;gap:4px;margin-top:auto;justify-content:center} .pgs button{min-width:46px;height:46px;border-radius:10px;color:var(--mu);font-size:16px;text-align:center;display:grid;place-items:center} .pgs button:hover:not(:disabled){background:${W}.1);color:#fff} .pgs [aria-current]{background:${W}.16);color:#fff} .pgs :disabled{opacity:.3} .tw1{position:relative}`,
        `<div class="tb2"><div class="th0"><label class="fd">${ic("search")}<input placeholder="Find a task" aria-label="Find a task" /></label><p role="status"></p></div><div class="tw1"><table><thead><tr>${["Task", "Area", "Length", "Urgency"].map((n) => `<th scope="col"><button>${n}${ic("up")}</button></th>`).join("")}</tr></thead><tbody></tbody></table></div><div class="pgs"></div></div>`,
        (el) => {
          let c = 2,
            up = false,
            pg = 0,
            sh = [];
          const t = $("tbody", el),
            i = $("input", el),
            dr = () => {
              const q = i.value.trim().toLowerCase(),
                l = RW.filter((r) => r.join(" ").toLowerCase().includes(q)).sort((a, z) => (a[c] > z[c] ? 1 : a[c] < z[c] ? -1 : 0) * (up ? 1 : -1)),
                n = Math.max(1, Math.ceil(l.length / 4));
              pg = Math.min(pg, n - 1);
              sh = l.slice(pg * 4, pg * 4 + 4);
              t.innerHTML =
                sh.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${dur(r[2])}</td><td>${r[3]} of 5</td></tr>`).join("") ||
                `<tr><td colspan="4">Nothing matches “${U.esc(i.value)}”.</td></tr>`;
              $("p", el).textContent = `${l.length} of ${RW.length}`;
              $$("th", el).forEach((h, k) =>
                k === c ? h.setAttribute("aria-sort", up ? "ascending" : "descending") : h.removeAttribute("aria-sort"),
              );
              $(".pgs", el).innerHTML =
                `<button aria-label="Page before" data-p="${pg - 1}" ${pg ? "" : "disabled"}>${ic("left")}</button>${[...Array(n)].map((_, k) => `<button data-p="${k}" ${k === pg ? 'aria-current="page"' : ""}>${k + 1}</button>`).join("")}<button aria-label="Next page" data-p="${pg + 1}" ${pg < n - 1 ? "" : "disabled"}>${ic("right")}</button>`;
              if (O.reduced) O.kick();
            };
          $$("th button", el).forEach(
            (h, k) =>
              (h.onclick = () => {
                if (c === k) up = !up;
                else {
                  c = k;
                  up = k < 2;
                }
                dr();
              }),
          );
          i.oninput = () => {
            pg = 0;
            dr();
          };
          $(".pgs", el).onclick = (e) => {
            const q = e.target.closest("button");
            if (q && !q.disabled) {
              pg = +q.dataset.p;
              dr();
              $("[aria-current]", $(".pgs", el)).focus({ preventScroll: true });
            }
          };
          Z.g($(".tw1", el), 1400, () => [0, 0, 0], {
            k: 8,
            part: 16,
            mod: (k, q, tt, w) => {
              const r = sh[k % 4];
              if (!r) {
                q.b = 0;
                return;
              }
              q.x = w * 0.58 + R(k, 1) * w * 0.15 * (r[2] / 100);
              q.y = 46 + (k % 4) * 50.5 + 26 + (R(k, 2) - 0.5) * 8;
              q.b = 0.75;
            },
          });
          dr();
        },
        { wide: 1, h: 420 },
      ],
    ],
  );
})();
