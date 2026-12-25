(function () {
  const { ic, $, $$, clock, dur } = O,
    { W, P, INK } = Z,
    R = K.R,
    E = X.E,
    b = Z.b;
  const again = (n) => `<button class="ag">${ic("undo")}${n}</button>`,
    S = `.ag{position:absolute;left:14px;top:12px;min-height:44px;display:flex;align-items:center;gap:8px;padding:0 12px;border-radius:9px;color:var(--mu);font-size:14.5px;z-index:9} .ag:hover{color:#fff;background:${W}.08)} .no{position:absolute;transition:opacity .35s,transform .5s var(--e),filter .35s;color:var(--hi)} .no.off{opacity:0;transform:translateY(var(--fy,14px));filter:blur(7px);pointer-events:none;visibility:hidden;transition:opacity .35s,transform .5s var(--e),filter .35s,visibility 0s .4s} .smk{background:linear-gradient(140deg,rgba(96,94,96,.48),rgba(22,22,25,.76));backdrop-filter:blur(20px) brightness(.72);box-shadow:0 22px 40px #000b,inset 0 1px 0 ${W}.32)} .no h4{font-weight:300;font-size:23px;line-height:1.25;letter-spacing:-.02em;color:#fff} .no p{color:var(--tx);font-size:16px;line-height:1.5} .rw0{display:flex;gap:8px} .no .gb{background:#0d0e0f99} .no .gb.pp{background:${P}} `;
  /* show runs on load and with the button; hide is given to the maker */
  const N = (el, run) => {
    const n = $(".no", el),
      z = {
        n,
        hide: () => n.classList.add("off"),
        show: () => {
          n.classList.remove("off");
          run && run(z);
        },
      };
    $(".ag", el).onclick = () => z.show();
    $$("[data-off]", el).forEach((q) => q.addEventListener("click", z.hide));
    z.show();
    return z;
  };
  /* count down that stops while you are near */
  const down = (el, zone, s, on, end) => {
    let left = 0,
      run = false,
      near = false;
    ["pointerenter", "focusin"].forEach((k) => zone.addEventListener(k, () => (near = true)));
    ["pointerleave", "focusout"].forEach((k) => zone.addEventListener(k, () => (near = false)));
    let last = 0;
    const f = (n) => {
      const dt = (n - last) / 1000;
      last = n;
      if (!run) return;
      if (!near) left -= Math.min(dt, 0.1);
      on(Math.max(0, left / s), Math.ceil(left));
      if (O.reduced) O.kick();
      if (left <= 0) {
        run = false;
        end();
        return;
      }
      requestAnimationFrame(f);
    };
    return {
      go: () => {
        left = s;
        if (!run) {
          run = true;
          last = performance.now();
          requestAnimationFrame(f);
        }
      },
      stop: () => (run = false),
    };
  };
  const dust = (i, w, h) => [R(i, 1) * w, h - 4 - R(i, 2) ** 4 * h * 0.4, 0.16];
  X.set(
    {
      file: "notices",
      cols: 2,
      h: 360,
      lead: "One look for every message would make them all equal. Here each kind has its own, from a full screen moment to a small ring. Two proposals per kind. The button in the corner plays it again.",
    },
    [
      [
        "Grain word",
        "The number comes out of dust and settles above one plain line that explains it.",
        `${S} .gz0{position:absolute;inset:30px 20px 96px} .no{left:0;right:0;bottom:30px;text-align:center;display:grid;gap:4px;justify-items:center} .no p{color:var(--tx)}`,
        `<div class="gz0"></div>${again("Again")}<div class="no" role="status"><h4>Books read this year</h4><p>Three more and the goal is done.</p></div>`,
        (el) => {
          const w = X.text("21 of 24", 500, 0.6),
            g = Z.g($(".gz0", el), 5400, dust, { k: 4.5, part: 44 });
          N(el, () => {
            g.show(dust);
            setTimeout(() => g.show(w), 500);
          });
        },
      ],
      [
        "Side note",
        "Sits at the edge as a line. Point at it and the reason slides out, without covering your work.",
        `${S} .no{right:0;top:50%;translate:0 -50%;display:flex;align-items:stretch;width:300px;transform:translateX(0);border-radius:18px 0 0 18px;min-height:92px;overflow:hidden;transition:width .55s var(--e),opacity .35s,transform .5s var(--e),min-height .55s var(--e)} .no:is(:hover,:focus-within){width:min(500px,84%);min-height:226px} .gz0{position:relative;width:34px;flex:none} .in0{flex:1;padding:18px 22px 18px 6px;min-width:0;align-self:center} .in0 h4{font-size:20px} .mo{display:grid;grid-template-rows:0fr;transition:grid-template-rows .5s var(--e)} .no:is(:hover,:focus-within) .mo{grid-template-rows:1fr} .mo>div{overflow:hidden;min-height:0;opacity:0;transition:opacity .4s .1s;width:min(420px,60vw);max-width:100%} .no:is(:hover,:focus-within) .mo>div{opacity:1} .mo p{padding:8px 0 14px} .no.off{--fy:0;transform:translateX(60px)}`,
        `${again("Again")}<div class="no smk" role="status" tabindex="0"><div class="gz0"></div><div class="in0"><h4>The bill is due tomorrow</h4><div class="mo"><div><p>€64.20, paid by hand each month. Last time it was two days late.</p><div class="rw0">${b("I paid it", "check", "data-off", "pp")}${b("Remind me at 9", "", "data-off")}</div></div></div></div></div>`,
        (el) => {
          el.classList.add("sky");
          Z.wire(el, "rise");
          Z.g($(".gz0", el), 420, (i, w, h) => [12 + R(i, 1) * 5, h * (0.12 + R(i, 2) * 0.76), 0.9], {
            mod: (i, q, t) => {
              q.x += Math.sin(t * 1.6 + q.y * 0.06) * 3;
            },
          });
          N(el);
        },
      ],
      [
        "Into the count",
        "The message travels as grain into the button it belongs to, and the number there goes up.",
        `${S} .gz0{position:absolute;inset:0;z-index:2} .no{left:34px;bottom:44px;border-radius:14px;padding:16px 22px;max-width:320px} .bx0{position:absolute;right:34px;top:34px;min-height:58px;padding:0 20px;border-radius:12px;display:flex;align-items:center;gap:12px;background:#26262a;color:var(--hi);font-size:17px;box-shadow:0 12px 20px #0008,inset 0 1px 0 ${W}.2)} .bx0 b{font-weight:300;font-size:25px;min-width:1ch}`,
        `<div class="gz0"></div>${again("Create again")}<button class="bx0">${ic("notes")}Notes<b>6</b></button><div class="no smk" role="status"><span class="s">Saved as a note</span><h4>Ring needs a night mode</h4></div>`,
        (el) => {
          let fly = 0,
            n = 6,
            t1,
            t2;
          const c = $(".bx0 b", el),
            cd = $(".no", el),
            bx = $(".bx0", el),
            g = Z.g($(".gz0", el), 1500, () => [0, 0, 0], {
              k: 3.2,
              part: 0,
              mod: (i, q, t, w, h) => {
                const a = R(i, 1),
                  v = R(i, 2);
                if (fly === 1) {
                  q.x = cd.offsetLeft + a * cd.offsetWidth;
                  q.y = cd.offsetTop + v * cd.offsetHeight;
                  q.b = 0;
                } else if (fly === 2) {
                  q.x = bx.offsetLeft + 12 + a * (bx.offsetWidth - 24);
                  q.y = bx.offsetTop + bx.offsetHeight - 4 - v ** 3 * 14;
                  q.b = 0.9;
                } else {
                  q.x = bx.offsetLeft + 12 + a * (bx.offsetWidth - 24);
                  q.y = bx.offsetTop + bx.offsetHeight - 3;
                  q.b = 0.22;
                }
              },
            });
          const z = N(el, (q) => {
            clearTimeout(t1);
            clearTimeout(t2);
            fly = 1;
            t1 = setTimeout(() => {
              fly = 2;
              q.hide();
              t2 = setTimeout(() => {
                c.textContent = ++n;
                fly = 3;
              }, 900);
            }, 2600);
          });
        },
      ],
      [
        "In its place",
        "The row itself asks. Nothing jumps to the centre, and you see exactly what will go.",
        `${S} .ls1{position:absolute;left:34px;right:34px;top:50%;translate:0 -50%;display:grid;gap:6px} .ln1{position:relative;min-height:62px;border-radius:9px;background:#1f2023;display:flex;align-items:center;padding:0 10px 0 20px;font-size:17px;color:var(--hi);overflow:hidden} .ln1>span{flex:1} .no{position:relative!important;min-height:62px;border-radius:9px;background:#0d0e0f;box-shadow:inset 0 0 0 1.5px #a5523c;display:flex;align-items:center;gap:8px;padding:0 6px 0 20px} .no h4{flex:1;font-size:18px} .no .gb{min-height:48px} .no.off{--fy:0;scale:.98}`,
        `${again("Ask again")}<div class="ls1"><div class="ln1"><span>Gift for Mom</span></div><div class="no" role="alertdialog" aria-label="Delete Old project ideas?"><h4>Delete “Old project ideas”?</h4>${b("Keep", "", "data-off")}${b("Hold to delete", "trash", "data-h")}</div><div class="ln1"><span>Podcast list</span></div></div>`,
        (el) => {
          Z.wire(el, "rise");
          let z;
          Z.hold($("[data-h]", el), () => setTimeout(z.hide, 450), { ms: 1000, word: "Deleted", back: 900 });
          z = N(el);
        },
      ],
      [
        "Closing line",
        "The same idea as a thin bar for a small space, with the seconds written out.",
        `${S} .no{left:34px;right:34px;bottom:44px;height:66px;border-radius:12px;background:#0d0e0f;box-shadow:0 18px 30px #000a,inset 0 0 0 1px ${W}.14);display:flex;align-items:center;padding:0 8px 0 22px;font-size:17px;overflow:hidden;isolation:isolate} .no>span{flex:1} .no>span i{font-style:normal;color:var(--mu);margin-left:10px}`,
        `${again("Move again")}<div class="no" role="status"><span>Read moved to tomorrow<i></i></span>${b("Undo", "undo", "data-u", "pp")}</div>`,
        (el) => {
          Z.wire(el, "rise");
          let k = 1,
            z;
          const g = Z.g($(".no", el), 1400, () => [0, 0, 0], {
              k: 10,
              mod: (i, q, t, w, h) => {
                const a = R(i, 1),
                  on = a < k;
                q.x = a * w;
                q.y = on ? h - 2 - R(i, 2) ** 2.5 * 12 : h + 8;
                q.b = on ? 0.8 : 0;
              },
            }),
            d = down(
              el,
              $(".no", el),
              8,
              (v, s) => {
                k = v;
                $(".no i", el).textContent = `${s}s`;
              },
              () => z.hide(),
            );
          z = N(el, () => d.go());
          $("[data-u]", el).onclick = () => {
            d.stop();
            O.toast("Moved back");
            z.hide();
          };
        },
      ],
      [
        "Broken line",
        "The grain line that should connect is torn. Try again and it closes.",
        `${S} .no{left:34px;right:34px;top:50%;translate:0 -50%} .gz0{position:relative;height:54px;margin-bottom:14px} .no p{margin:6px 0 18px}`,
        `${again("Fail again")}<div class="no" role="alert"><div class="gz0"></div><h4>The calendar did not answer</h4><p>Your changes are saved here and nothing is lost.</p><div class="rw0">${b("Try again", "", "data-t", "pp")}${b("Work without it", "", "data-off")}</div></div>`,
        (el) => {
          Z.wire(el, "rise");
          let ok = 0;
          const g = Z.g($(".gz0", el), 1700, () => [0, 0, 0], {
              k: 5,
              pad: 10,
              mod: (i, q, t, w, h) => {
                const u = R(i, 1),
                  v = R(i, 2) - 0.5,
                  d = Math.abs(u - 0.5),
                  tr = ok ? 0 : Math.max(0, 1 - d / 0.13);
                q.x = u * w + (ok ? 0 : Math.sign(u - 0.5) * 24 * tr);
                q.y = h / 2 + v * 2.6 + v * 80 * tr * tr + Math.sin(u * 30 + t * 2) * (ok ? 1.4 : 0.4);
                q.b = 0.9 - tr * 0.55;
              },
            }),
            z = N(el, () => {
              ok = 0;
              $("h4", el).textContent = "The calendar did not answer";
              $("p", el).textContent = "Your changes are saved here and nothing is lost.";
            }),
            t = $("[data-t]", el),
            s = t.st;
          t.onclick = () => {
            if (s.busy) return;
            s.busy = s.bz = 1;
            t.classList.add("bz");
            setTimeout(() => {
              s.bz = s.busy = 0;
              t.classList.remove("bz");
              ok = 1;
              O.kick();
              $("h4", el).textContent = "Connected again";
              $("p", el).textContent = "Three changes were sent. (Example, no calendar is connected.)";
              setTimeout(z.hide, 2600);
            }, 1300);
          };
        },
      ],
      [
        "At the field",
        "The problem stands exactly where you can fix it. No window at all.",
        `${S} .fm{position:absolute;left:50%;top:50%;translate:-50% -50%;width:min(420px,84%);display:grid;gap:8px} .fm label{color:var(--tx);font-size:15px} .fi{position:relative;height:64px;border-radius:11px;background:#0d0e0f;box-shadow:inset 0 0 0 1.5px var(--bc,${W}.2));display:flex;transition:box-shadow .3s} .fi input{position:relative;flex:1;padding:0 18px;font-size:23px;font-weight:300} .no{position:relative!important;display:flex;gap:12px;align-items:center;min-height:50px} .no p{flex:1} .bad{--bc:#c9674b}`,
        `${again("Fail again")}<div class="fm"><label for="m31x">Budget for January</label><div class="fi bad"><input id="m31x" value="1.160,00,5" inputmode="decimal" aria-describedby="m31y" /></div><div class="no" id="m31y" role="alert"><p>There are two decimal commas. Did you mean €1,160.05?</p>${b("Use it", "", "data-fx")}</div></div>`,
        (el) => {
          Z.wire(el, "rise");
          const f = $(".fi", el),
            i = $("input", el),
            z = N(el, () => {
              i.value = "1.160,00,5";
              f.classList.add("bad");
              i.setAttribute("aria-invalid", true);
            }),
            ok = () => {
              f.classList.remove("bad");
              i.setAttribute("aria-invalid", false);
              z.hide();
            },
            g = Z.g(f, 700, () => [0, 0, 0], {
              mod: (k, q, t, w, h) => {
                const bad = f.classList.contains("bad");
                q.x = R(k, 1) * w;
                q.y = h - 3 - R(k, 2) ** 3 * 7 + (bad ? Math.sin(t * 9 + k) * 1.5 : 0);
                q.b = bad ? 0.6 : 0.25;
              },
            });
          $("[data-fx]", el).onclick = () => {
            i.value = "1,160.05";
            ok();
            g.burst(200, 50, 260);
          };
          i.oninput = () => {
            if (/^\d{1,3}([, ]?\d{3})*(\.\d{1,2})?$/.test(i.value.trim())) ok();
          };
        },
      ],
    ],
  );
})();
