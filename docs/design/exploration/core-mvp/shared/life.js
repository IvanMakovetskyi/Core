/* The made-up life of the MVP pages, on top of D from the approved handoff. Same clock: Tuesday 22 December 2026, 14:20.
   Every total on the pages is counted from these records. Nothing here is real. */
(function () {
  const L = (window.L = {}),
    J = (i, k) => O.jitter(i * 0.731, k * 13.7 + 1.3);
  L.now = 860;
  /* six life categories. The number is also the grain texture */
  L.cats = [
    ["Money", "coins", ["Client work", "Bills", "Savings"], "Work that pays, and what it is spent on"],
    ["Mental", "brain", ["Reading", "Learning", "Quiet"], "What you read, learn and think about"],
    ["Social", "people", ["Family", "Friends", "IBPA"], "People you want to see and answer"],
    ["Health", "heart", ["Training", "Walking", "Doctor"], "Body, food, movement and care"],
    ["Routine", "loop", ["Home", "Cooking", "Admin"], "What keeps the days running"],
    ["Logic", "logic", ["core", "College", "Agent"], "Building, solving, studying hard things"],
  ].map(([n, ic, subs, what], id) => ({ id, n, ic, subs, what }));
  /* what really happened today: title, category, start, end, kind. eff, ine (not effective), sleep, gap. sec: at the same time */
  const real = (l) => l.map(([t, c, s, e, k, o = {}], id) => ({ id, t, c, s, e, k, ...o }));
  L.real = real([
    ["Sleep", 3, 0, 410, "sleep", { full: "23:20 to 06:50" }],
    ["Morning routine", 4, 410, 440, "eff"],
    ["", null, 440, 475, "gap"],
    ["Scrolling", null, 475, 510, "ine", { why: "Doomscrolling" }],
    ["Gym", 3, 510, 575, "eff", { sec: ["Podcast on city noise", 1, 515, 555], plan: 0 }],
    ["", null, 575, 605, "gap"],
    ["Snooze change", 5, 605, 680, "eff", { plan: 1, task: 15 }],
    ["Walk outside", 3, 680, 710, "eff", { rest: 1 }],
    ["Lunch with Ola", 2, 710, 750, "eff"],
    ["", null, 750, 790, "gap"],
    ["Scrolling", null, 790, 810, "ine", { why: "Doomscrolling" }],
    ["Bills and mail", 0, 810, 838, "eff"],
    ["Heat view", 5, 838, 860, "eff", { live: 1, plan: 2, task: 0 }],
  ]);
  /* the plan of the same day, with the category of each block */
  L.plan = D.week[1].map((p, i) => ({ ...p, c: [3, 5, 5, 2, 1, 4, 4][i] }));
  /* a whole day, for the evening and for the week */
  L.monday = real([
    ["Sleep", 3, 0, 435, "sleep", { full: "23:35 to 07:15" }],
    ["Breakfast", 4, 435, 470, "eff"],
    ["Train to college", 4, 520, 560, "eff", { sec: ["Reading", 1, 525, 555] }],
    ["Seminar", 5, 600, 692, "eff"],
    ["Lunch", 2, 700, 745, "eff"],
    ["core, planner", 5, 790, 925, "eff"],
    ["Scrolling", null, 925, 960, "ine", { why: "Doomscrolling" }],
    ["Groceries", 4, 985, 1025, "eff"],
    ["Gym", 3, 1085, 1150, "eff"],
    ["Cooking", 4, 1165, 1210, "eff"],
    ["Series", null, 1215, 1300, "ine", { why: "Did not rest me" }],
    ["Reading", 1, 1310, 1350, "eff"],
    ["Sleep", 3, 1400, 1440, "sleep"],
  ]);
  const len = (l) => l.reduce((a, x) => a + x.e - x.s, 0);
  /* M01 of docs/product/METRICS.md: W = time - sleep, gap = W - effective - not effective */
  L.sum = (l, end = 1440, from = 0) => {
    const q = l.map((x) => ({ ...x, s: Math.max(from, x.s), e: Math.min(end, x.e) })).filter((x) => x.e > x.s),
      S = len(q.filter((x) => x.k === "sleep")),
      W = end - from - S,
      E = len(q.filter((x) => x.k === "eff")),
      I = len(q.filter((x) => x.k === "ine"));
    return { S, W, E, I, G: W - E - I, pct: W ? E / W : null, cov: W ? (E + I) / W : null, by: L.cats.map((c) => len(q.filter((x) => x.k === "eff" && x.c === c.id))) };
  };
  /* eight finished weeks, oldest first. Each day: minutes per category, not effective, sleep, planned, kept plan */
  const base = [[55, 40, 30, 60, 70, 215], [70, 45, 25, 55, 65, 230], [60, 50, 35, 75, 60, 240], [80, 40, 20, 45, 70, 250], [95, 35, 60, 50, 65, 160], [10, 70, 150, 120, 95, 45], [5, 85, 130, 60, 120, 40]];
  L.weeks = [...Array(8)].map((_, w) =>
    base.map((b, d) => {
      const by = b.map((m, c) => Math.max(0, Math.round((m * (0.72 + J(w * 7 + d, c + 3) * 0.5 + w * 0.012)) / 5) * 5)),
        S = 415 + Math.round(J(w * 7 + d, 21) * 14) * 5,
        E = by.reduce((a, x) => a + x, 0),
        I = 60 + Math.round(J(w * 7 + d, 22) * 24) * 5,
        W = 1440 - S,
        P = Math.round((E * (0.82 + J(w + d, 24) * 0.3)) / 5) * 5;
      return { by, S, W, E, I: Math.min(I, W - E), G: Math.max(0, W - E - I), P, K: Math.round(P * (0.58 + J(w * 3 + d, 25) * 0.32)), rec: 1 };
    }),
  );
  /* sums first, then divides. Never an average of percentages */
  L.add = (days) => {
    const o = days.reduce((a, d) => ({ S: a.S + d.S, W: a.W + d.W, E: a.E + d.E, I: a.I + d.I, G: a.G + d.G, P: a.P + (d.P || 0), K: a.K + (d.K || 0), by: a.by.map((x, i) => x + d.by[i]) }), { S: 0, W: 0, E: 0, I: 0, G: 0, P: 0, K: 0, by: [0, 0, 0, 0, 0, 0] });
    return { ...o, pct: o.E / o.W, cov: (o.E + o.I) / o.W };
  };
  L.last = L.weeks[7];
  L.week = L.add(L.last);
  L.before = L.add(L.weeks[6]);
  L.wname = (w) => { const a = -8 - (7 - w) * 7; return `${P.date(a)} to ${P.date(a + 6)}`; };
  /* projects inside projects. p: parent, own: [done, all] own tasks, est, plan, real in minutes */
  L.tree = [
    ["core", null, 5, [2, 6], 1260, 600, 540, "Active", "This app", "31 Jan"],
    ["Calendar", 0, 5, [4, 9], 1500, 480, 705, "Active", "Week, month, day and the real day", "31 Dec"],
    ["Heat view", 1, 5, [2, 5], 450, 90, 92, "Active", "How full each day is", "24 Dec"],
    ["Templates", 1, 5, [0, 4], 360, 0, 0, "Upcoming", "Workdays and weekends to reuse", "8 Jan"],
    ["Diagrams", 0, 5, [11, 11], 1320, 0, 1475, "Completed", "Grain that carries a number", "16 Dec"],
    ["Agent", null, 5, [1, 7], 2100, 210, 260, "Active", "The assistant inside core", "28 Mar"],
    ["Permission rules", 5, 5, [1, 4], 480, 120, 65, "Active", "What it may read and change", "27 Dec"],
    ["Velvet", null, 0, [6, 9], 1080, 105, 810, "Active", "Client website", "2 Jan"],
    ["College", null, 5, [3, 8], 2400, 180, 1130, "Active", "Third year", "21 Feb"],
    ["Seminar paper", 8, 5, [3, 6], 900, 180, 515, "Active", "Sampling error in small groups", "24 Dec"],
    ["IBPA", null, 2, [2, 6], 600, 15, 215, "Active", "Association work", "21 Apr"],
    ["Old website", null, 0, [8, 8], 900, 0, 1010, "Archived", "Replaced by core", "2 Sep"],
  ].map(([n, up, c, own, est, plan, took, st, what, due], id) => ({ id, n, up, c, own, est, plan, took, st, what, due }));
  L.kids = (id) => L.tree.filter((p) => p.up === id);
  L.under = (id) => [L.tree[id], ...L.kids(id).flatMap((k) => L.under(k.id))];
  L.roll = (id) => L.under(id).reduce((a, p) => ({ done: a.done + p.own[0], all: a.all + p.own[1], est: a.est + p.est, plan: a.plan + p.plan, took: a.took + p.took }), { done: 0, all: 0, est: 0, plan: 0, took: 0 });
  L.path = (id) => (id == null ? [] : [...L.path(L.tree[id].up), L.tree[id]]);
  /* one goal of every kind. hist: values over time, first is the baseline */
  L.goals = [
    ["Weigh 78 kg", "Down", "Health", 84, 78, "kg", [84, 83.4, 82.9, 82.9, 81.8, 81.2, 80.7], "31 Mar", "Measured by hand", 3],
    ["Six months of savings", "Up", "Money", 6000, 12000, "€", [6000, 6400, 7100, 7650, 8100, 8500, 8880], "1 Mar", "Counted from Money", 0],
    ["200 hours of deep work", "Time", "Logic", 0, 200, "h", [0, 22, 51, 78, 104, 129, 151], "31 Jan", "Counted from real time", 5],
    ["Train three times a week", "How often", "Health", 0, 3, "times a week", [3, 2, 3, 3, 1, 3, 1], "Every week", "Counted from real time", 3],
    ["Hand in the seminar paper", "Yes or no", "Logic", 0, 1, "", [0, 0, 0, 0, 0, 0, 0], "24 Dec", "Set by you", 5],
    ["Ship core v2", "Milestones", "Logic", 0, 5, "steps", [0, 0, 1, 1, 2, 3, 3], "31 Jan", "Counted from milestones", 5],
    ["Speak calmly in meetings", "By hand", "Social", 0, 100, "%", [10, 20, 20, 35, 40, 40, 55], "No date", "Set by you", 2],
  ].map(([n, kind, area, a, b, unit, hist, due, src, c], id) => ({ id, n, kind, area, a, b, unit, hist, due, src, c, get v() { return this.hist[this.hist.length - 1]; }, get p() { return Math.max(0, Math.min(1, (this.v - a) / (b - a))); } }));
  /* day templates: name, blocks [title, start, end, kind]. fix: must stay, free: a window tasks may fill, off: not available */
  L.temps = [
    ["Workday", [["Morning routine", 420, 450, "fix"], ["Deep work", 540, 720, "free", 5], ["Lunch", 750, 795, "fix"], ["Small things", 810, 900, "free", 4], ["Open work", 915, 1050, "free", 5], ["Evening off", 1200, 1350, "off"]]],
    ["College day", [["Morning routine", 390, 420, "fix"], ["Train", 480, 540, "fix"], ["Lectures", 570, 810, "fix"], ["Homework", 900, 1020, "free", 5], ["Evening off", 1200, 1350, "off"]]],
    ["Training day", [["Morning routine", 420, 450, "fix"], ["Gym", 510, 585, "fix"], ["Deep work", 630, 780, "free", 5], ["Lunch", 780, 825, "fix"], ["Open work", 870, 1020, "free", 0], ["Evening off", 1200, 1350, "off"]]],
    ["Weekend", [["Slow morning", 480, 600, "off"], ["Home", 630, 720, "free", 4], ["People", 780, 1020, "free", 2]]],
    ["Empty day", []],
  ].map(([n, bl], id) => ({ id, n, bl: bl.map(([t, s, e, k, c], i) => ({ i, t, s, e, k, c })) }));
  L.assign = [1, 2, 0, 0, 0, 3, 3];
  /* a proposal. why comes from the rule that placed it */
  L.prop = [
    [3, "Write the agent permission rules", 2, 540, 660, "Due Sunday, and your deep work is free"],
    [6, "Statistics seminar paper", 3, 780, 900, "Due Thursday 18:00, and the morning is protected"],
    [8, "Velvet landing page copy", 4, 570, 645, "First free window with Money as its category"],
    [11, "Book the IBPA room for January", 2, 810, 825, "Short, fits in small things"],
    [7, "Ask for the seminar feedback", 4, 975, 990, "After the paper is handed in"],
    [10, "IBPA member list cleanup", 5, 625, 685, "Low priority, the weekend has room"],
  ].map(([task, t, d, s, e, why], id) => ({ id, task, t, d, s, e, why, on: 1 }));
  L.unplaced = [["Connect the reminder worker", "Waits for the permission rules"], ["Sort the old photos", "Needs 2h, and Home on the weekend is 1h 30m"], ["First run of the daily briefing", "Waits for two other tasks"]];
  /* routines */
  L.routines = [
    ["Morning", "Every day, 06:30 to 09:00", "sunrise", 1, "Normal, Weekend", [
      ["How did you sleep?", "Measure", 2, 1, "Bed and wake time go to Real time"],
      ["How much energy?", "Question", 1, 0, "One to five. You can skip it"],
      ["Look at today", "Module", 3, 1, "Opens Calendar, Day"],
      ["Choose three things", "Module", 3, 1, "Opens Tasking, Priorities"],
      ["Sort what came in", "Module", 4, 0, "Only if Quicknote has more than three"],
      ["Water, stretch, light", "Checklist", 6, 0, "Three small things"],
    ], [1, 1, 1, 0.6, 1, 0, 1, 1, 1, 1, 0.8, 1, 1, 1]],
    ["Evening", "Every day, 21:00 to 23:30", "sunset", 1, "Normal", [
      ["Fill the gaps", "Module", 4, 1, "Opens Real time"],
      ["What stays open", "Module", 3, 1, "Opens Tasking, Today"],
      ["One line about today", "Question", 3, 0, "Kept in the daily review"],
      ["Prepare tomorrow", "Module", 4, 1, "Opens Calendar, Day"],
    ], [1, 1, 0, 1, 1, 1, 0, 1, 1, 0.5, 1, 1, 0, 1]],
    ["Sunday", "Sundays, 18:00 to 21:00", "review", 1, "Normal, Weekend", [
      ["The week in numbers", "Module", 4, 1, "Opens Review, Week"],
      ["Goals and projects", "Module", 6, 1, "Opens Projects"],
      ["Empty the inbox", "Module", 6, 0, "Opens Quicknote"],
      ["Money of the week", "Module", 3, 0, "Opens Money, Book"],
      ["Set up the next seven days", "Module", 8, 1, "Opens Planning"],
      ["What to keep in mind", "Question", 3, 0, "Kept in the weekly review"],
    ], [1, 1, 0.7, 1]],
    ["Before training", "Before Gym, 20 minutes", "heart", 1, "Normal, Weekend, Recovery", [
      ["Pack the bag", "Checklist", 4, 1, "Shoes, towel, water"],
      ["Eat something small", "Action", 5, 0, ""],
      ["Any pain today?", "Question", 1, 1, "A yes opens the next step"],
      ["Choose the easy version", "Action", 2, 0, "Only if the answer before was yes"],
    ], [1, 1, 1, 0, 1, 1]],
    ["Leaving for a trip", "By hand", "plane", 0, "Vacation", [["Bins and plants", "Checklist", 10, 1, ""], ["Start Vacation", "Action", 1, 1, "Switches the life mode"]], [1, 1]],
  ].map(([n, when, ic, on, modes, steps, runs], id) => ({ id, n, when, ic, on, modes, runs, steps: steps.map(([t, k, m, must, what], i) => ({ i, t, k, m, must, what })) }));
  /* life modes: what each one does with the parts of the app. 2 as usual, 1 less, 0 off */
  L.parts = ["Real time", "Habits", "Routines", "Reminders", "Planning", "Statistics"];
  L.modes = [
    ["Normal", "circle", [2, 2, 2, 2, 2, 2], "Everything as you set it"],
    ["Weekend", "sun", [2, 1, 1, 1, 0, 1], "Less asked, training still counts"],
    ["Vacation", "plane", [0, 0, 0, 1, 0, 0], "Nothing is expected, nothing is counted against you"],
    ["Recovery", "battery", [2, 1, 1, 1, 1, 1], "Half the work, only the routines you picked"],
  ].map(([n, ic, m, what], id) => ({ id, n, ic, m, what }));
  L.modeHist = [["Weekend", 5, 7], ["Weekend", 12, 14], ["Recovery", 15, 17], ["Weekend", 19, 21], ["Vacation", 24, 28], ["Weekend", 26, 28]];
  /* notices */
  L.notes = [
    ["rings", "Call Mom", "At 16:00", "Reminders", "14:15", 0],
    ["chat", "Two new captures from Telegram", "A link and a voice note", "Quicknote", "14:02", 0],
    ["warn", "Sleep and motor learning was changed twice", "Here and in Obsidian", "Sync", "13:40", 0],
    ["tasks", "Agent rules are not blocked anymore", "You finished the last one it waited for", "Tasking", "12:20", 1],
    ["archive", "Backup finished", "2,418 records, 312 MB", "Data", "03:00", 1],
    ["rings", "Phone bill", "You answered from Telegram", "Reminders", "Yesterday", 1],
  ].map(([ic, t, d, w, at, seen], id) => ({ id, ic, t, d, w, at, seen }));
  /* storage */
  L.count = [["Tasks", 642, "tasks"], ["Notes", 214, "notes"], ["Captures", 388, "inbox"], ["Payments", 312, "money"], ["Reminders", 57, "rings"], ["Projects and goals", 31, "target"], ["Real time", 1904, "clock"], ["Files", 126, "clip"]];
  L.backups = [["Today 03:00", 312, 1, "Every night"], ["21 Dec 03:00", 311, 1, "Every night"], ["20 Dec 03:00", 309, 1, "Every night"], ["19 Dec 17:42", 309, 1, "By hand, before an import"], ["19 Dec 03:00", 308, 0, "Every night"], ["18 Dec 03:00", 306, 1, "Every night"], ["17 Dec 03:00", 306, 1, "Every night"]];
  L.trash = [["Gift ideas, old", "Note", "Yesterday", 29], ["Call the landlord", "Task", "19 Dec", 27], ["Velvet, first draft", "Project", "11 Dec", 19, "with 4 tasks"], ["IMG_2041.jpg", "File", "2 Dec", 10]];
  L.sync = [["14:18", "Obsidian", "3 notes sent, 1 received", 1], ["14:02", "Telegram", "2 captures received", 1], ["13:40", "Obsidian", "1 note changed in both places", 0], ["11:15", "Obsidian", "1 note sent", 1], ["09:12", "Telegram", "1 capture received", 1], ["Yesterday 22:10", "Obsidian", "Vault not found, tried again after 2m", 0]];
})();
