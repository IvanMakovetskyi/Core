/* Agent: talking, deciding what it may do, seeing what it did, and what runs by itself. No model is connected, answers are written examples. */
(function () {
  const { ic, $, $$, clamp, now } = O,
    { esc, c, g } = P,
    R = K.R,
    T = Z.TAU;
  const ANS = [
      [
        /plan|day|today|afternoon/i,
        "You have 3 hours 35 left. Heat view first, then Call Mom at 16:00. Read moves to 17:00, so Meal prep keeps its place.",
        ["calendar", "Move Read to 17:00"],
        "Used: today's tasks, calendar, your usual energy",
      ],
      [
        /spend|money|spent|eating|budget/i,
        "Eating out is at €194 of €200, with nine days to go. Everything else has room.",
        ["money", "Remind me at €200"],
        "Used: December payments, budgets",
      ],
      [
        /note|focus|attention|know/i,
        "You wrote that attention is a budget. Your timers agree: peaks at 10:30 and 17:20.",
        ["notes", "Open Focus has a tide"],
        "Used: two notes, seven weeks of timers",
      ],
      [
        /paper|seminar|split|break/i,
        "The seminar paper is 3 hours and due Thursday at 18:00. I would cut it in three: outline, draft, sources.",
        ["tasks", "Split it in three"],
        "Used: the task, Thursday's calendar",
      ],
    ],
    ans = (q) =>
      ANS.find((a) => a[0].test(q)) || [
        "",
        "I can do that, but not in this reference. Try the plan, the money, a note or the paper.",
        null,
        "No model is connected",
      ],
    ASK = ["Plan the afternoon", "How is eating out going?", "What do I know about focus?", "Split the seminar paper"],
    demo = `<span class="a-m">Written examples, no model connected</span>`;
  const type = (el, t, end) => {
      if (O.reduced || /still/.test(location.search)) {
        el.textContent = t;
        return end && end();
      }
      const w = t.split(" ");
      let i = 0;
      el.textContent = "";
      const k = () => {
        if (!el.isConnected) return;
        el.textContent = w.slice(0, ++i).join(" ");
        i < w.length ? setTimeout(k, 42) : end && end();
      };
      k();
    },
    IC = { done: "check", "said no": "x", failed: "warn", waiting: "clock" };
  P.A = { ANS, ans, ASK, type, IC, demo };
  P.keep("agent", [
    {
      name: "Presence",
      why: "You speak and the field answers. Almost nothing on screen, and one suggestion waits when there is something worth saying.",
      mid: demo,
      tip: "Type, or press one of the questions. Hold the round button to pretend you are speaking.",
      css: `.f1{position:absolute;inset:0} .an1{position:absolute;left:50%;translate:-50%;top:52%;width:min(820px,80vw);text-align:center;display:grid;gap:18px;justify-items:center} .an1 p.sy{font-weight:250;font-size:34px;line-height:1.24;letter-spacing:-.025em;color:#fff;min-height:84px;text-wrap:balance} .an1 .a-f{min-height:52px} .in1{position:absolute;left:50%;translate:-50%;bottom:26px;width:min(760px,86vw);display:flex;gap:10px;align-items:center} .in1 .a-w{flex:1;height:62px;font-size:19px} .mc1{width:62px;height:62px;border-radius:50%;background:var(--pp);color:#1b1a18;display:grid;place-items:center;transition:.25s var(--e);touch-action:none} .mc1:active,.mc1.on{transform:scale(1.1);box-shadow:0 0 0 10px rgba(var(--warm),.12)} .qs1{position:absolute;left:0;right:0;bottom:104px;display:flex;justify-content:center;gap:6px}`,
      html: () =>
        `<div class="f1"></div><div class="an1" aria-live="polite"><p class="sy"></p><div class="a-f"></div><p class="a-m us1"></p></div><div class="qs1">${ASK.map((q) => c(q, "", `data-q="${q}"`)).join("")}</div><form class="in1"><input class="a-w" placeholder="Ask, or tell it what to do" aria-label="Message" /><button type="button" class="mc1" aria-label="Hold to speak">${ic("mic")}</button></form>`,
      run(pg) {
        const f = $(".f1", pg);
        let st = 0,
          en = 0,
          lv = 0;
        Z.g(f, 9000, () => [0, 0, 0], {
          k: 5,
          part: 40,
          pre: (t, dt) => {
            en = O.to(en, st === 1 ? 1 : st === 2 ? 0.55 : 0.12, 5, dt);
            lv = 0.5 + 0.5 * Math.sin(t * 5.1) * Math.sin(t * 2.3 + 1);
          },
          mod: (i, o, t, w, h) => {
            const a = R(i, 1) * T,
              k = i % 9,
              cx = w / 2,
              cy = h * 0.235,
              S = Math.min(h * 0.19, 170),
              r = S * (0.42 + k * 0.075) * (1 + en * 0.1 * Math.sin(t * 2 + k)),
              tilt = 0.5 + 0.42 * Math.sin(k * 1.7 + t * 0.12),
              wv = en * S * 0.2 * (0.4 + lv) * Math.sin(a * (3 + (k % 4)) + t * (2 + k * 0.4)),
              sp = a + t * (0.05 + k * 0.012) * (k % 2 ? 1 : -1),
              x = Math.cos(sp) * (r + wv),
              y = Math.sin(sp) * (r + wv) * tilt,
              q = k * 0.7 + t * 0.05;
            o.x = cx + x * Math.cos(q) - y * Math.sin(q) + (R(i, 2) - 0.5) * 5;
            o.y = cy + x * Math.sin(q) + y * Math.cos(q) + (R(i, 3) - 0.5) * 5;
            o.b = 0.35 + 0.35 * Math.sin(sp * 2 + k) + en * 0.3;
          },
        });
        const sy = $(".sy", pg),
          ac = $(".an1 .a-f", pg),
          us = $(".us1", pg),
          say = (q) => {
            st = 1;
            ac.innerHTML = "";
            us.textContent = `“${q}”`;
            sy.textContent = "";
            setTimeout(
              () => {
                const a = P.A.ans(q);
                st = 2;
                type(sy, a[1], () => {
                  st = 0;
                  us.textContent = a[3];
                  P.A.log && P.A.log(q, a);
                  if (a[2]) {
                    ac.innerHTML = (P.A.card ? P.A.card(a) : "") + c(a[2][1], "check", "data-ok", "pr") + c("Not now", "x", "data-no");
                    $("[data-ok]", ac).onclick = () => {
                      ac.innerHTML = "";
                      type(sy, "Done.");
                      P.undo(a[2][1], () => type(sy, "Put back."));
                    };
                    $("[data-no]", ac).onclick = () => {
                      ac.innerHTML = "";
                      type(sy, "All right.");
                    };
                  }
                });
              },
              O.reduced ? 0 : 700,
            );
          };
        $$("[data-q]", pg).forEach((b) => (b.onclick = () => say(b.dataset.q)));
        $(".in1", pg).onsubmit = (e) => {
          e.preventDefault();
          const i = $("input", pg);
          i.value.trim() && say(i.value.trim());
          i.value = "";
        };
        const m = $(".mc1", pg),
          dn = () => {
            st = 1;
            m.classList.add("on");
            us.textContent = "Listening (demo, the microphone stays off)";
          },
          up = () => {
            if (!m.classList.contains("on")) return;
            m.classList.remove("on");
            say(ASK[0]);
          };
        m.onpointerdown = dn;
        addEventListener("pointerup", up);
        m.onkeydown = (e) => e.key === " " && !e.repeat && (e.preventDefault(), dn());
        m.onkeyup = (e) => e.key === " " && up();
        sy.textContent = "Good afternoon. Thursday is too full, and one hour could move to Friday.";
        ac.innerHTML = c("Show me", "arrow", "data-ok", "pr") + c("Not now", "x", "data-no");
        $("[data-ok]", ac).onclick = () => say(ASK[3]);
        $("[data-no]", ac).onclick = () => {
          ac.innerHTML = "";
          type(sy, "All right.");
        };
        return typeof draw === "function" ? draw : 0;
      },
    },
    {
      name: "Runs by itself",
      why: "Automations as something you can see flowing: a trigger, a condition, the steps, and the last two weeks of runs.",
      mid: `<span class="a-m">Automations. This is a drawing, nothing runs yet</span>`,
      tip: "Choose one on the left. Click any part to change it, press Test to watch it run.",
      css: `.ls5{position:absolute;left:24px;top:4px;bottom:20px;width:320px;display:flex;flex-direction:column;gap:6px} .au5{position:relative;padding:14px 16px;border-radius:12px;text-align:left;display:grid;gap:3px} .au5:hover{background:rgba(var(--warm),.05)} .au5[aria-pressed=true]{background:rgba(var(--warm),.1)} .au5 b{font-weight:400;font-size:17.5px;color:#fff} .au5 span{color:var(--mu);font-size:15px} .au5 i{height:14px;margin-top:6px} .au5.of{opacity:.55} .fl5{position:absolute;left:372px;right:24px;top:4px;bottom:214px} .nd5{position:absolute;translate:-50% -50%;width:200px;min-height:88px;padding:15px 17px;border-radius:13px;text-align:left;background:linear-gradient(160deg,#2f3034,#222326);box-shadow:0 14px 26px #0009,inset 0 1px 0 rgba(var(--warm),.17);transition:background .25s,color .25s;z-index:2} .nd5:hover{background:#38393e} .nd5 small{display:block;color:var(--mu);font-size:14.5px;margin-bottom:4px} .nd5 b{font-weight:400;font-size:17px;line-height:1.25;color:#fff;display:block} .nd5.go{background:var(--pp)} .nd5.go *{color:#1b1a18} .nd5.pl5{background:none;box-shadow:inset 0 0 0 1px rgba(var(--warm),.18);min-height:48px;width:auto;display:flex;align-items:center;gap:8px;color:var(--tx)} .rn5{position:absolute;left:372px;right:24px;bottom:20px;height:180px;padding:20px 26px;display:grid;grid-template-rows:auto 1fr auto} .rn5 .br5{height:74px;align-self:end}`,
      html: () => `<div class="ls5"></div><section class="fl5"></section><section class="rn5 a-sm"></section>`,
      run(pg) {
        let s = 1;
        const A = D.autos,
          fl = $(".fl5", pg),
          TR = ["A photo arrives in Telegram", "Every day at 07:30", "Every Sunday at 19:00", "A task is late by a day", "I write a certain word"],
          ST = ["Ask me", "Send to Telegram", "Add a task", "Add an expense", "Write a note", "Remind me", "Wait an hour"];
        const dr = () => {
          $(".ls5", pg).innerHTML =
            A.map(
              (a, i) =>
                `<button class="au5 ${a.on ? "" : "of"}" aria-pressed="${i === s}" data-i="${i}"><b>${esc(a.name)}</b><span>${a.on ? esc(a.when) : "Resting"}</span>${g("fill", a.runs.filter(Boolean).length / 14, { n: 0.7, b: a.on ? 0.8 : 0.3 })}</button>`,
            ).join("") + `<span class="a-g"></span>${c("New automation", "plus", "data-nw")}`;
          const a = A[s],
            N = [["When", a.when, "t"], ...(a.cond ? [["Only if", a.cond, "c"]] : []), ...a.steps.map((t, i) => [i ? "Then" : "Do", t, i])],
            n = N.length + 1;
          fl.innerHTML =
            N.map(([k, t, id], i) => `<button class="nd5" data-n="${id}"><small>${k}</small><b>${esc(t)}</b></button>`).join("") +
            `<button class="nd5 pl5" data-pl>${ic("plus")}Step</button>`;
          const w = fl.clientWidth,
            h = fl.clientHeight,
            per = Math.max(2, Math.floor(w / 232)),
            rows = Math.ceil(n / per);
          $$(".nd5", fl).forEach((e, i) => {
            const r = Math.floor(i / per),
              q = i % per,
              k = r % 2 ? per - 1 - q : q;
            e.style.left = ((k + 0.5) / per) * 100 + "%";
            e.style.top = ((r + 0.5) / rows) * 100 + (rows > 1 ? 0 : q % 2 ? 9 : -9) + "%";
            e.dataset.r = r;
          });
          const ok = a.runs.filter(Boolean).length,
            bad = a.runs.length - ok;
          $(".rn5", pg).innerHTML =
            `<div class="a-f"><h1 class="a-t a-g">${a.on ? "Running" : "Resting"}</h1>${c("Test", "play", "data-ts")}${c(a.on ? "Let it rest" : "Wake it", a.on ? "pause" : "play", "data-on")}</div>${g("bars", 1, { p: a.runs.map((r, i) => (r ? 0.45 + O.jitter(i, s) * 0.5 : 0.08)).join(), n: 3, cls: "br5" })}<p class="a-m">Last ${a.runs.length} runs. ${bad ? `${bad} failed, tried again after ten minutes, then asked you.` : "None failed."}</p>`;
          $$("[data-i]", pg).forEach(
            (b) =>
              (b.onclick = () => {
                s = +b.dataset.i;
                dr();
              }),
          );
          $("[data-nw]", pg).onclick = () => {
            A.push({ id: A.length, name: "New automation", when: TR[4], cond: "", steps: [ST[0]], on: 0, runs: [] });
            s = A.length - 1;
            dr();
          };
          $("[data-pl]", fl).onclick = (e) =>
            P.menu(
              e.currentTarget,
              ST.map((x) => [x]),
              (_, t) => {
                a.steps.push(t);
                dr();
              },
            );
          $$("[data-n]", fl).forEach(
            (b) =>
              (b.onclick = () => {
                const k = b.dataset.n;
                P.menu(
                  b,
                  k === "t"
                    ? TR.map((x) => [x])
                    : k === "c"
                      ? [["It looks like a receipt"], ["It is important"], ["I am at home"], ["No condition", "x"]]
                      : [...ST.map((x) => [x]), ["Remove this step", "trash"]],
                  (_, t) => {
                    if (k === "t") a.when = t;
                    else if (k === "c") a.cond = t === "No condition" ? "" : t;
                    else if (t === "Remove this step") a.steps.splice(+k, 1);
                    else a.steps[+k] = t;
                    dr();
                  },
                );
              }),
          );
          $("[data-on]", pg).onclick = () => {
            a.on = a.on ? 0 : 1;
            dr();
          };
          $("[data-ts]", pg).onclick = () => {
            const l = $$(".nd5:not(.pl5)", fl);
            l.forEach((e, i) =>
              setTimeout(() => {
                l.forEach((q) => q.classList.remove("go"));
                e.classList.add("go");
                if (i === l.length - 1)
                  setTimeout(() => {
                    e.classList.remove("go");
                    P.undo("The test went through. Nothing was changed.", null);
                  }, 700);
              }, i * 620),
            );
          };
          O.reduced && O.kick();
        };
        dr();
        let q;
        new ResizeObserver(() => {
          clearTimeout(q);
          q = setTimeout(dr, 80);
        }).observe(fl);
        P.live(pg, 3600, {
          links: () => {
            const l = $$(".nd5", fl);
            return l
              .slice(1)
              .map((e, i) => [
                e.offsetLeft < l[i].offsetLeft - 9 ? e : l[i],
                e.offsetLeft < l[i].offsetLeft - 9 ? l[i] : e,
                5,
                l[i].classList.contains("go") ? 1 : A[s].on ? 0.6 : 0.2,
                0,
                e.dataset.r !== l[i].dataset.r,
              ]);
          },
        });
        return typeof draw === "function" ? draw : 0;
      },
    },
  ]);
})();
