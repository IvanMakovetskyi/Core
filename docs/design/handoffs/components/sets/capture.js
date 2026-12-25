(function () {
  const { ic, $, $$, clock, dur, eur, clamp, to, mix } = O,
    { W, P, INK, TAU } = Z,
    R = K.R,
    E = X.E,
    NOW = O.now,
    KEYS = ["task", "note", "reminder", "expense"],
    FD = (d) => (d === 1 ? "today" : d === 2 ? "tomorrow" : ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][d]),
    CAT = ["Groceries", "Eating out", "Transport", "Other"],
    NB = ["core", "Reading", "Ideas", "Home"],
    busy = O.tasks.filter((t) => !t.done);
  const EX = {
    task: "Call the dentist tomorrow at 11 for 30m",
    note: "The ring should breathe when nothing is planned",
    reminder: "Remind me to water the plants at 19:00",
    expense: "Paid €23.40 for lunch",
  };
  /* one capture engine. The words decide the type until you click one; the side changes with it */
  const cap = (el, o) => {
    const s = { type: "task", forced: false, s: 1005, d: 30, day: 1, amt: 2340, cat: 1, nb: 0, t: 0 },
      root = E("section", "cap0 " + (o.cls || ""), el);
    root.setAttribute("aria-label", "Capture");
    root.innerHTML = `<div class="cw"><textarea class="ci" rows="1" aria-label="Write anything" placeholder="Write anything" spellcheck="false"></textarea><p class="cinf" role="status"></p></div><div class="cty" role="group" aria-label="Save as">${KEYS.map((k) => `<button data-k="${k}">${ic(U.types[k][1])}<span>${U.types[k][0]}</span></button>`).join("")}</div><aside class="csd"><div class="cg"></div><div class="ch1"></div></aside><div class="cf"><button class="gb" data-cl aria-label="Clear">${ic("x")}<span>Clear</span></button><button class="gb pp sv0">${ic("arrow")}<span>Save</span></button></div>${o.extra || ""}`;
    const inp = $(".ci", root),
      inf = $(".cinf", root),
      cg = $(".cg", root),
      hub = $(".ch1", root),
      bs = $$(".cty button", root),
      A = (q) => (q / 1440) * TAU - TAU / 4,
      g = {};
    let txt = X.text("€23", 500, 0.5),
      at = null,
      dr = null;
    Z.wire($(".cf", root), "rise");
    const pr = () => U.parse(inp.value),
      day = () => FD(s.day);
    const say = () => {
      const p = pr(),
        m = {
          task: `${p.title || "Task"}, ${day()} at ${clock(s.s)}, ${dur(s.d)}`,
          note: `${NB[s.nb]}. Two of your notes are related.`,
          reminder: `${p.title || "Reminder"}, ${day()} at ${clock(s.s)}`,
          expense: `${eur(s.amt, 1)}, ${CAT[s.cat]}. ${eur(Math.max(0, O.money.left - s.amt))} left this month.`,
        }[s.type];
      inf.textContent = m;
    };
    const side = () => {
      root.dataset.t = s.type;
      bs.forEach((b) => b.setAttribute("aria-pressed", b.dataset.k === s.type));
      const tm = s.type === "task" || s.type === "reminder";
      cg.style.cursor = tm ? "grab" : "";
      hub.innerHTML = tm
        ? `<b></b><span></span>`
        : s.type === "expense"
          ? `<div class="chs" role="group" aria-label="Category">${CAT.map((c, i) => `<button data-c="${i}">${c}</button>`).join("")}</div>`
          : `<div class="chs" role="group" aria-label="Notebook">${NB.map((c, i) => `<button data-n="${i}">${c}</button>`).join("")}</div>`;
      hub.classList.toggle("mid0", tm);
      upd();
    };
    const upd = () => {
      const b = $("b", hub);
      if (b) {
        b.textContent = clock(s.s);
        $("span", hub).textContent = s.type === "task" ? `${dur(s.d)}, ${day()}` : day();
      }
      $$("[data-c]", hub).forEach((q) => q.setAttribute("aria-pressed", +q.dataset.c === s.cat));
      $$("[data-n]", hub).forEach((q) => q.setAttribute("aria-pressed", +q.dataset.n === s.nb));
      const k = eur(s.amt, s.amt % 100 ? 1 : 0);
      if (s.k !== k) {
        s.k = k;
        txt = X.text(k, 500, 0.5);
        G && G.show();
      }
      say();
      if (O.reduced) O.kick();
    };
    const tc = X.cv(cg, (x, w, h, t, dt) => {
      const S = Math.min(w, h) / 2 - 6;
      Object.assign(g, { w, h, cx: w / 2, cy: h / 2, r1: S * 0.92, r0: S * 0.74 });
      g.s = to(g.s ?? s.s, s.s, 14, dt);
      g.e = to(g.e ?? s.s + s.d, s.s + (s.type === "task" ? s.d : 4), 14, dt);
      const v = s.type === "task" || s.type === "reminder" ? 1 : 0;
      g.a = to(g.a ?? v, v, 7, dt);
      if (g.a < 0.02) return;
      x.globalAlpha = g.a;
      for (let i = 0; i < 96; i++) {
        const a = A(i * 15),
          b = i % 12 === 0;
        x.beginPath();
        x.moveTo(g.cx + Math.cos(a) * g.r1, g.cy + Math.sin(a) * g.r1);
        x.lineTo(g.cx + Math.cos(a) * (g.r1 + (b ? 9 : 4)), g.cy + Math.sin(a) * (g.r1 + (b ? 9 : 4)));
        x.strokeStyle = `rgba(255,243,226,${b ? 0.8 : 0.28})`;
        x.lineWidth = 1;
        x.stroke();
      }
      busy.forEach((k) => {
        x.beginPath();
        x.arc(g.cx, g.cy, g.r1 - 5, A(k.s), A(k.e));
        x.strokeStyle = "rgba(255,243,226,.3)";
        x.lineWidth = 2.5;
        s.day === 1 && x.stroke();
      });
      const n = A(NOW);
      if (s.day === 1) {
        x.beginPath();
        x.arc(g.cx + Math.cos(n) * (g.r1 - 5), g.cy + Math.sin(n) * (g.r1 - 5), 3.5, 0, TAU);
        x.fillStyle = "#ff7a3c";
        x.fill();
      }
      x.globalAlpha = 1;
    });
    const links = [
        [0.5, 0.42],
        [0.2, 0.2],
        [0.82, 0.24],
        [0.24, 0.7],
        [0.74, 0.72],
        [0.5, 0.1],
      ],
      G = Z.g(
        cg,
        3400,
        (i, w, h) => {
          if (s.type === "expense") return txt(i, w, h * 0.86);
          return [w / 2, h / 2, 0.5];
        },
        {
          k: 6.5,
          part: 24,
          mod: (i, q, t, w, h) => {
            const a = R(i, 1),
              b = R(i, 2);
            if (s.type === "expense") return;
            if (s.type === "note") {
              if (i % 5 < 3) {
                const k = i % 6,
                  r = Math.sqrt(a) * [34, 15, 19, 12, 17, 10][k];
                q.x = w * links[k][0] + Math.cos(b * TAU) * r;
                q.y = h * links[k][1] + Math.sin(b * TAU) * r;
                q.b = k ? 0.42 : 0.95;
              } else {
                const k = 1 + (i % 5),
                  l = links[k];
                q.x = w * mix(links[0][0], l[0], a) + Math.sin(a * 9 + t + k) * 3;
                q.y = h * mix(links[0][1], l[1], a) + Math.cos(a * 8 + t * 0.8 + k) * 3;
                q.b = 0.28;
              }
              return;
            }
            if (!g.r1) return;
            const f = i % 4 === 0,
              m = f ? a * 1440 : mix(g.s, g.e, a),
              e = O.field.energy(1, m / 60),
              r = f ? g.r0 - 4 - b * e * g.r0 * 0.24 : mix(g.r0, g.r1 - 10, b);
            q.x = g.cx + Math.cos(A(m)) * r;
            q.y = g.cy + Math.sin(A(m)) * r;
            q.b = f ? 0.32 * Math.min(1, e * 5) : 0.95;
            if (s.type === "reminder" && !f && i % 4 === 1) {
              const p = (t * 0.35 + b) % 1;
              q.x = g.cx + Math.cos(A(g.s)) * (g.r0 + 12) + Math.cos(a * TAU) * p * 44;
              q.y = g.cy + Math.sin(A(g.s)) * (g.r0 + 12) + Math.sin(a * TAU) * p * 44;
              q.b = 0.75 * (1 - p);
            }
          },
        },
      );
    const mm = (e) => {
      const r = cg.getBoundingClientRect();
      return K.minuteAt(e.clientX - r.left, e.clientY - r.top, g.cx, g.cy);
    };
    cg.style.touchAction = "none";
    cg.onpointerdown = (e) => {
      if (s.type !== "task" && s.type !== "reminder") return;
      const q = mm(e),
        end = s.type === "task" && Math.abs(q - s.s - s.d) < 18;
      if (!end && !(q > s.s - 12 && q < s.s + s.d)) s.s = clamp(Math.round(q / 5) * 5, 0, 1435);
      dr = { q, s: s.s, d: s.d, end };
      s.held = 1;
      cg.setPointerCapture(e.pointerId);
      upd();
    };
    cg.onpointermove = (e) => {
      if (!dr) return;
      let k = mm(e) - dr.q;
      if (k > 720) k -= 1440;
      if (k < -720) k += 1440;
      const st = e.shiftKey ? 1 : 5;
      dr.end ? (s.d = clamp(Math.round((dr.d + k) / st) * st, 5, 480)) : (s.s = clamp(Math.round((dr.s + k) / st) * st, 0, 1435));
      upd();
    };
    cg.onpointerup = cg.onpointercancel = () => (dr = null);
    const pick = (k, f) => {
        if (f) s.forced = true;
        if (k !== s.type) {
          s.type = k;
          side();
          G.show();
          if (f) G.burst(cg.clientWidth / 2, cg.clientHeight / 2, 260);
          o.onType && o.onType(k, root);
        } else {
          bs.forEach((b) => b.setAttribute("aria-pressed", b.dataset.k === k));
          say();
        }
      },
      read = () => {
        const p = pr();
        if (p.s != null) s.s = p.s;
        if (p.d) s.d = p.d;
        if (p.day != null) s.day = p.day;
        else s.day = 1;
        if (p.amount != null) s.amt = p.amount;
        if (!s.forced) pick(inp.value.trim() ? p.type : "task");
        upd();
        inp.style.height = "auto";
        inp.style.height = inp.scrollHeight + "px";
        o.onText && o.onText(inp.value, root, G);
      };
    bs.forEach(
      (b) =>
        (b.onclick = () => {
          if (!inp.value.trim() || Object.values(EX).includes(inp.value)) inp.value = EX[b.dataset.k];
          s.forced = true;
          read();
          pick(b.dataset.k, 1);
          inp.focus({ preventScroll: true });
          inp.setSelectionRange(inp.value.length, inp.value.length);
        }),
    );
    hub.onclick = (e) => {
      const c = e.target.dataset;
      if (c.c) s.cat = +c.c;
      if (c.n) s.nb = +c.n;
      if (c.c || c.n) {
        G.burst(cg.clientWidth / 2, cg.clientHeight / 2, 120);
        upd();
      }
    };
    inp.oninput = read;
    $("[data-cl]", root).onclick = () => {
      inp.value = "";
      s.forced = false;
      read();
      inp.focus({ preventScroll: true });
    };
    const sv = $(".sv0", root),
      done = () => {
        if (!inp.value.trim()) return inp.focus({ preventScroll: true });
        G.burst(cg.clientWidth / 2, cg.clientHeight / 2, 760);
        root.classList.add("snt");
        $("span", sv).textContent = "Saved";
        const l = inf.textContent;
        setTimeout(() => {
          inp.value = "";
          s.forced = false;
          root.classList.remove("snt");
          $("span", sv).textContent = "Save";
          read();
          inf.textContent = "Saved. " + l;
          o.onSave && o.onSave(root);
        }, 620);
      };
    sv.onclick = done;
    inp.onkeydown = (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        done();
      }
    };
    inp.value = EX.task;
    side();
    read();
    document.fonts.ready.then(read);
    o.init && o.init(root, s, G, inp);
  };
  const S = `.cap0{position:absolute;inset:0;padding:30px 40px;display:grid;gap:0 44px} .cw{align-self:center;min-width:0} .ci{width:100%;font-size:52px;line-height:1.1;font-weight:250;letter-spacing:-.035em;color:#fff;overflow:hidden;display:block;transition:opacity .35s,transform .5s var(--e),filter .35s} .snt .ci{opacity:0;transform:translateY(-22px);filter:blur(9px)} .cinf{margin-top:14px;font-size:17px;color:var(--mu);min-height:26px} .cty button{display:flex;align-items:center;gap:10px;min-height:52px;padding:0 18px;border-radius:11px;font-size:17px;color:var(--mu);transition:.25s} .cty button:hover{color:#fff;background:${W}.07)} .csd{position:relative;min-width:0} .cg{position:absolute;inset:0} .ch1{position:absolute;left:0;right:0;bottom:0;display:grid;justify-items:center} .ch1.mid0{inset:0;place-content:center;pointer-events:none;text-align:center} .ch1 b{font-weight:250;font-size:44px;letter-spacing:-.04em;color:#fff;line-height:1.1} .ch1 span{color:var(--mu);font-size:15.5px} .chs{display:flex;flex-wrap:wrap;justify-content:center;gap:4px} .chs button{min-height:44px;padding:0 13px;border-radius:22px;font-size:15.5px;color:var(--mu)} .chs button:hover{color:#fff} .chs [aria-pressed=true]{background:${W}.15);color:#fff} .cf{display:flex;gap:8px;justify-content:flex-end;align-items:center} `;
  X.set(
    {
      file: "capture",
      cols: 1,
      h: 580,
      lead: "The whole screen is for your words. The small line under them tells you what will be saved. Click a type with the mouse and the right side changes with it: a clock for a task or reminder, the amount for an expense, related notes for a note. You can drag the clock. Enter saves.",
    },
    [
      [
        "Grows from one line",
        "Starts as a small line in the planner. When you write, it opens to the full screen by itself.",
        `${S} .cap0{inset:auto 50%;translate:-50% 0;bottom:36px;width:620px;height:76px;padding:0 12px 0 26px;border-radius:38px;grid-template:1fr/minmax(0,1fr) auto;overflow:hidden;background:linear-gradient(140deg,rgba(96,94,96,.44),rgba(22,22,25,.72));backdrop-filter:blur(22px) brightness(.72);box-shadow:0 24px 44px #000b,inset 0 1px 0 ${W}.32);transition:width .6s var(--e),height .6s var(--e),bottom .6s var(--e),border-radius .5s} .cap0{left:50%;right:auto} .ci{font-size:21px;font-weight:300;letter-spacing:-.01em;transition:font-size .5s var(--e)} .cap0:not(.op) :is(.csd,.cinf,[data-cl],.sv0){display:none} .cap0:not(.op) .cty{display:flex;align-self:center} .cap0:not(.op) .cty span{display:none} .cap0:not(.op) .cty button{padding:0 14px} .cap0:not(.op) .cf{display:none} .op{width:calc(100% - 40px);height:calc(100% - 40px);bottom:20px;border-radius:22px;padding:26px 34px;grid-template:1fr auto/minmax(0,1fr) 380px} .op .ci{font-size:46px;font-weight:250} .op .cty{display:flex;gap:2px} .cty [aria-pressed=true]{color:#fff;background:${W}.15)} .op .csd{grid-column:2;grid-row:1}`,
        "",
        (el) => {
          el.classList.add("sky");
          cap(el, {
            init: (r, s, g, inp) => {
              inp.value = "";
              inp.dispatchEvent(new Event("input"));
              const c = $("[data-cl]", r),
                old = c.onclick;
              c.onclick = () => {
                old();
                r.classList.remove("op");
              };
            },
            onText: (v, r) => r.classList.toggle("op", !!v.trim()),
            onSave: (r) => setTimeout(() => r.classList.remove("op"), 900),
          });
        },
        { wide: 1, h: 580 },
      ],
    ],
  );
})();
