/* One made-up life for all pages, fixed at Tuesday 22 December 2026, 14:20. Money is integer cents. Nothing here is real. */
(function () {
  const D = (window.D = {});
  D.days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  /* captures: kind icon, source, when, suggested type and what it would become */
  D.caps = [
    ["Call the dentist tomorrow at 11", "note", "Telegram", "8m ago", "task", "Tomorrow 11:00, 20m"],
    ["Paid 23.40 for lunch with Ola", "note", "Telegram", "1h ago", "expense", "€23.40, Eating out"],
    ["The ring should breathe when nothing is planned", "note", "Shortcut", "2h ago", "note", "Permanent note, linked to Grain and light"],
    ["Voice note, 0:42", "mic", "Telegram", "3h ago", "note", "“Attention is a budget, not a skill…”"],
    ["arxiv.org: Sleep and motor learning", "link", "Web", "Today 09:12", "note", "Literature note, Sleep"],
    ["Whiteboard after the college seminar", "image", "Telegram", "Yesterday", "note", "Fleeting note, College"],
    ["Water the plants every Sunday", "note", "Shortcut", "Yesterday", "reminder", "Sundays 10:00"],
    ["Invoice_Velvet_12.pdf", "clip", "Web", "Sunday", "expense", "€480.00, Velvet"],
  ].map(([text, icon, src, when, guess, become], id) => ({ id, text, icon, src, when, guess, become }));
  D.kinds = { task: ["Task", "tasks"], note: ["Note", "notes"], reminder: ["Reminder", "rings"], expense: ["Expense", "money"] };
  /* tasks: title, project, column, day (0..6 or null), length, important 0..1, urgent 0..1, depends on, subtasks [done, all], really took */
  D.tasks = [
    ["Design the calendar heat view", "core", "Doing", 1, 90, 0.9, 0.8, [], [2, 5], 70],
    ["Call Mom", "People", "Planned", 1, 20, 0.7, 0.62, [], [0, 0], 0],
    ["Read The Order of Time", "Reading", "Planned", 1, 45, 0.4, 0.15, [], [0, 0], 0],
    ["Write the agent permission rules", "Agent", "Planned", 2, 120, 0.95, 0.7, [], [1, 4], 0],
    ["Connect the reminder worker", "Agent", "Waiting", 3, 90, 0.8, 0.55, [3], [0, 3], 0],
    ["First run of the daily briefing", "Agent", "Backlog", null, 60, 0.75, 0.35, [4, 3], [0, 2], 0],
    ["Statistics seminar paper", "College", "Doing", 3, 180, 0.85, 0.92, [], [3, 6], 95],
    ["Ask for the seminar feedback", "College", "Backlog", null, 15, 0.45, 0.6, [6], [0, 0], 0],
    ["Velvet landing page copy", "Velvet", "Planned", 4, 75, 0.65, 0.48, [], [0, 3], 0],
    ["Send Velvet the final files", "Velvet", "Waiting", 4, 30, 0.6, 0.66, [8], [0, 0], 0],
    ["IBPA member list cleanup", "IBPA", "Backlog", null, 60, 0.3, 0.28, [], [0, 0], 0],
    ["Book the IBPA room for January", "IBPA", "Planned", 2, 15, 0.35, 0.86, [], [0, 0], 0],
    ["Meal prep for three days", "Home", "Planned", 1, 60, 0.4, 0.45, [], [0, 0], 0],
    ["Sort the old photos", "Home", "Backlog", null, 120, 0.12, 0.08, [], [0, 0], 0],
    ["Pay the electricity bill", "Home", "Done", 1, 15, 0.6, 0.95, [], [0, 0], 12],
    ["Review the reminder snooze change", "core", "Done", 1, 60, 0.7, 0.5, [], [2, 2], 74],
  ].map(([title, project, col, day, len, imp, urg, deps, sub, took], id) => ({ id, title, project, col, day, len, imp, urg, deps, sub, took }));
  D.cols = ["Backlog", "Planned", "Doing", "Waiting", "Done"];
  /* reminders: title, minutes from now, repeat, belongs to, step 0..3, until done */
  D.rings = [
    ["Call Mom", 100, "Once", "Task", 1, 0],
    ["Take the washing out", 145, "Once", "", 1, 0],
    ["Wind down for bed", 480, "Every day", "Sleep", 0, 0],
    ["Dentist, leave in 30 minutes", 1210, "Once", "Calendar", 2, 0],
    ["Phone bill", 7060, "Every month", "Money", 3, 1],
    ["Water the plants", 6940, "Every Sunday", "Home", 1, 0],
    ["Seminar paper is due", 3100, "Once", "College", 3, 1],
    ["Weekly review", 7480, "Every Sunday", "Review", 1, 0],
    ["Renew the domain", 30200, "Every year", "Velvet", 2, 1],
  ].map(([title, inn, rep, of, step, keep], id) => ({ id, title, in: inn, rep, of, step, keep }));
  /* events per weekday: title, start, end, kind (task, event from calendar, block, deadline) */
  D.week = [
    [
      ["Seminar", 600, 690, "event"],
      ["core, planner", 780, 900, "task"],
      ["Gym", 1080, 1140, "task"],
    ],
    [
      ["Gym", 510, 570, "task"],
      ["Snooze change", 600, 660, "task"],
      ["Heat view", 840, 930, "task"],
      ["Call Mom", 960, 980, "task"],
      ["Read", 1020, 1065, "task"],
      ["Meal prep", 1110, 1170, "task"],
      ["Weekly review", 1230, 1260, "task"],
    ],
    [
      ["Agent rules", 540, 660, "task"],
      ["Dentist", 690, 720, "event"],
      ["IBPA room", 780, 795, "task"],
      ["Dinner with Ola", 1140, 1260, "event"],
    ],
    [
      ["Focus, protected", 600, 720, "block"],
      ["Seminar paper", 780, 960, "task"],
      ["Reminder worker", 990, 1080, "task"],
      ["Paper is due", 1080, 1080, "deadline"],
    ],
    [
      ["Velvet copy", 570, 645, "task"],
      ["Send the files", 660, 690, "task"],
      ["Family lunch", 780, 960, "event"],
    ],
    [
      ["Long run", 540, 660, "task"],
      ["Market", 690, 750, "event"],
    ],
    [
      ["Plants", 600, 610, "task"],
      ["Weekly review", 1140, 1180, "task"],
    ],
  ].map((l) => l.map(([t, s, e, k], i) => ({ id: i, t, s, e, k })));
  /* notes: title, subject, type, words, links, body */
  D.subjects = ["Design", "Mind", "Science", "Work", "Life"];
  D.notes = [
    [
      "Grain and light",
      0,
      "Permanent",
      210,
      [1, 2, 5, 9],
      "Grains should follow the light. Large ones near the lamp, fine ones in shadow.\n\nThis is the same idea as [[Attention is a budget]]: detail costs something, so spend it where the eye already is.\n\nSee also [[Dust as data]].",
    ],
    [
      "Attention is a budget",
      1,
      "Permanent",
      340,
      [0, 3, 4, 8],
      "Attention is spent, not trained. You begin each day with a certain amount, and every open question takes a little.\n\nThree things follow from this:\n\n- Decide early, while the budget is full.\n- Close loops, because open ones keep charging.\n- Protect the best hour. [[Focus has a tide]] shows where it is.\n\nThe opposite view is in [[Deliberate practice]], which treats attention as a muscle.",
    ],
    [
      "Dust as data",
      0,
      "Permanent",
      180,
      [0, 6],
      "A thousand small points can show an amount without a scale. People read density before they read numbers.\n\nWorks best with [[Grain and light]].",
    ],
    [
      "Focus has a tide",
      1,
      "Permanent",
      150,
      [1, 7],
      "Seven weeks of my own timers say the same thing. Two peaks, 10:30 and 17:20, and a low that no coffee moves.\n\nProbably tied to [[Sleep and motor learning]].",
    ],
    [
      "Deliberate practice",
      1,
      "Literature",
      420,
      [1, 7, 10],
      "Ericsson. Practice needs a clear goal, full attention and quick feedback.\n\nCompare with [[Attention is a budget]].",
    ],
    ["Smoked glass", 0, "Fleeting", 40, [0], "Dark glass over warm light. Try it for things that float only."],
    [
      "Law of large numbers",
      2,
      "Literature",
      260,
      [2, 11],
      "The mean of many samples settles. One day of data says nothing, a month says a lot.\n\nThis is why [[Dust as data]] works.",
    ],
    [
      "Sleep and motor learning",
      2,
      "Literature",
      300,
      [3, 4],
      "Skills improve overnight, not during practice. Seven hours is the line in most studies.",
    ],
    [
      "Rules for the agent",
      3,
      "Permanent",
      280,
      [1, 9],
      "It may read everything. It asks before it changes anything outside this app. It explains itself in one sentence.\n\nBased on [[Attention is a budget]]: a question from the agent also costs.",
    ],
    ["Interfaces that wait", 3, "Permanent", 190, [0, 8], "A calm tool shows less until you come closer. Never two loud things at once."],
    ["Half marathon plan", 4, "Permanent", 130, [4], "Three runs a week until April. The long one on Saturday."],
    ["Seminar: sampling error", 2, "Fleeting", 90, [6], "Photo of the whiteboard. Clean this up before Thursday."],
    ["Gift ideas", 4, "Fleeting", 30, [], "Ceramic lamp for Mom."],
    ["Podcast on city noise", 4, "Fleeting", 20, [], "Silence as a public good. Listen again."],
  ].map(([title, subject, type, words, links, body], id) => ({ id, title, subject, type, words, links, body }));
  /* projects: name, what it is, progress, days left, hours this month, spent, next step, milestones [name, part of a year from today, done], status */
  D.projects = [
    [
      "core",
      "This app",
      0.62,
      40,
      41,
      3200,
      "Calendar heat view",
      [
        ["Planner", -20 / 365, 1],
        ["Diagrams", -6 / 365, 1],
        ["Capture", 12 / 365, 0],
        ["Release", 40 / 365, 0],
      ],
      "On plan",
    ],
    [
      "Agent",
      "The assistant inside core",
      0.18,
      96,
      12,
      5400,
      "Write the permission rules",
      [
        ["Rules", 5 / 365, 0],
        ["Worker", 30 / 365, 0],
        ["Briefing", 60 / 365, 0],
        ["Voice", 96 / 365, 0],
      ],
      "Waits for you",
    ],
    [
      "Velvet",
      "Client website",
      0.71,
      11,
      18,
      0,
      "Landing page copy",
      [
        ["Design", -12 / 365, 1],
        ["Copy", 3 / 365, 0],
        ["Files", 11 / 365, 0],
      ],
      "Tight",
    ],
    [
      "College",
      "Third year",
      0.44,
      61,
      26,
      8900,
      "Statistics seminar paper",
      [
        ["Paper", 2 / 365, 0],
        ["Exam week", 40 / 365, 0],
        ["Results", 61 / 365, 0],
      ],
      "On plan",
    ],
    [
      "IBPA",
      "Association work",
      0.35,
      120,
      4,
      1500,
      "Book the room for January",
      [
        ["Room", 14 / 365, 0],
        ["Meeting", 40 / 365, 0],
        ["Report", 120 / 365, 0],
      ],
      "Quiet",
    ],
  ].map(([name, what, p, left, hours, spent, next, ms, state], id) => ({ id, name, what, p, left, hours, spent, next, ms, state }));
  D.goals = [
    ["Ship core v2", "Year", 0.62, "31 Jan", "core", "7 of 11 parts"],
    ["Run a half marathon", "Year", 0.41, "12 Apr", "Body", "9 of 21 km"],
    ["Six months of savings", "Year", 0.74, "1 Mar", "Money", "€8,880 of €12,000"],
    ["Read 24 books", "Year", 0.875, "31 Dec", "Mind", "21 of 24"],
  ].map(([name, span, p, due, area, meas], id) => ({ id, name, span, p, due, area, meas }));
  /* money: day in December, text, category, cents, account, repeats */
  D.cats = [
    ["Groceries", 28600, 36000],
    ["Eating out", 19400, 20000],
    ["Transport", 14180, 18000],
    ["Home", 39818, 46000],
  ];
  D.tx = [
    [22, "Lunch with Ola", 1, -2340, "Card", 0],
    [22, "Electricity", 3, -6420, "Bank", 1],
    [21, "Lidl", 0, -4185, "Card", 0],
    [20, "Velvet, invoice 12", -1, 48000, "Bank", 0],
    [19, "Train card", 2, -4900, "Card", 1],
    [18, "Miso ramen", 1, -1890, "Card", 0],
    [17, "Market", 0, -2265, "Cash", 0],
    [16, "Music", 3, -1099, "Card", 1],
    [15, "Salary", -1, 182000, "Bank", 1],
    [13, "Lidl", 0, -5310, "Card", 0],
    [12, "Cloud storage", 3, -299, "Card", 1],
    [10, "Dinner, birthday", 1, -6120, "Card", 0],
    [8, "Fuel", 2, -5200, "Card", 0],
    [5, "Bakery", 0, -840, "Cash", 0],
    [3, "Rent share", 3, -32000, "Bank", 1],
    [11, "Taxi home", 2, -4080, "Card", 0],
    [9, "Lidl", 0, -6240, "Card", 0],
    [6, "Pizza for five", 1, -5450, "Card", 0],
    [2, "Coffee and lunch", 1, -3600, "Card", 0],
    [1, "Big shop", 0, -9760, "Card", 0],
  ]
    .sort((a, b) => b[0] - a[0])
    .map(([day, text, cat, amt, acc, rep], id) => ({ id, day, text, cat, amt, acc, rep }));
  D.subs = [
    ["Rent share", 3, 32000],
    ["Cloud storage", 12, 299],
    ["Music", 16, 1099],
    ["Train card", 19, 4900],
    ["Electricity", 22, 6420],
    ["Phone", 27, 1500],
    ["Gym", 29, 3900],
  ];
  /* agent */
  D.acts = [
    ["14:12", "Moved Read to 17:00", "Meal prep needed the earlier hour.", "done", "Tasking"],
    ["13:40", "Sorted three captures", "Two notes and one expense from Telegram.", "done", "Quicknote"],
    ["12:31", "Asked before paying", "You paid the electricity bill yourself.", "said no", "Money"],
    ["10:02", "Found a link between two notes", "Focus has a tide and Sleep and motor learning.", "done", "Notes"],
    ["07:30", "Daily briefing", "Five tasks, one deadline on Thursday.", "done", "Briefing"],
    ["Yesterday", "Could not read a receipt", "The photo was too dark. It waits in Quicknote.", "failed", "Quicknote"],
  ].map(([at, what, why, state, where], id) => ({ id, at, what, why, state, where }));
  D.autos = [
    [
      "Morning briefing",
      "Every day at 07:30",
      "",
      ["Read today", "Write five lines", "Send to Telegram"],
      1,
      [1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1],
    ],
    [
      "Receipts to expenses",
      "A photo arrives in Telegram",
      "It looks like a receipt",
      ["Read the amount", "Choose a category", "Ask me"],
      1,
      [1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0],
    ],
    ["Weekly review", "Every Sunday at 19:00", "", ["Collect the week", "Draft a review", "Remind me"], 1, [1, 1, 1, 1]],
    ["Late task helper", "A task is late by a day", "It is important", ["Find a free slot", "Ask me"], 0, [1, 1, 1]],
  ].map(([name, when, cond, steps, on, runs], id) => ({ id, name, when, cond, steps, on, runs }));
})();
