const TAU = 2 * Math.PI;
export const EMPTY: Record<string, Record<string, string[]>> = {
  overview: {
    "": [
      "ring",
      "Your day is open",
      "Type anything to plan it. Or pick a gap on the ring.",
      "Write the first task",
      "plus",
    ],
  },
  quicknote: {
    "To sort": [
      "cols",
      "All sorted",
      "New things from Telegram land here. You can also write one now.",
      "Quick add",
      "plus",
    ],
    Sorted: [
      "rows",
      "Nothing sorted yet",
      "What you sort shows up here, grouped by kind.",
      "Go to sorting",
      "arrow",
    ],
    Archive: [
      "rows",
      "The archive is empty",
      "Things you put away wait here, and can always come back.",
      "Go to sorting",
      "arrow",
    ],
  },
  tasking: {
    Overview: [
      "rows",
      "Nothing planned today",
      "Add a task, or take one from the backlog.",
      "Add a task",
      "plus",
    ],
    Priorities: [
      "cross",
      "Nothing to weigh yet",
      "Tasks take their place here by how much they matter and how soon.",
      "Add a task",
      "plus",
    ],
    Week: [
      "cols",
      "An open week",
      "Tasks without a day wait on the shelf below. Drag them in, or spread them out.",
      "Add a task",
      "plus",
    ],
    Board: [
      "cols",
      "No tasks yet",
      "A task walks from Backlog to Done, one column at a time.",
      "Add a task",
      "plus",
    ],
  },
  rings: {
    Today: [
      "ring",
      "Nothing will ring today",
      "Click a place on the ring to set a reminder there.",
      "Add a reminder",
      "plus",
    ],
    Repeating: [
      "rows",
      "Nothing repeats yet",
      "A habit gets its own lane, with a mark for every time it comes back.",
      "Add a repeating reminder",
      "plus",
    ],
  },
  calendar: {
    Week: [
      "cols",
      "An open week",
      "Write what comes next, or let Find a time look for a good hour.",
      "Plan something",
      "plus",
    ],
    Month: [
      "grid",
      "An open month",
      "Days get darker or brighter with what you plan in them.",
      "Plan something",
      "plus",
    ],
    Day: [
      "ring",
      "An open day",
      "Write what comes next. It takes the next free hour.",
      "Plan something",
      "plus",
    ],
  },
  notes: {
    Folders: [
      "page",
      "No notes yet",
      "A note can start as one line. Folders and links can wait.",
      "Write a note",
      "pen",
    ],
    Trail: [
      "page",
      "No trail yet",
      "Open a note and follow a link. The way you came stays on screen.",
      "Open a note",
      "arrow",
    ],
  },
  graph: {
    Map: [
      "net",
      "The map starts with two notes",
      "Link one note to another and the first line appears.",
      "Write a note",
      "pen",
    ],
    "Missing links": [
      "net",
      "Nothing is missing",
      "When two notes look related but are not linked, they show up here.",
      "Back to the map",
      "arrow",
    ],
  },
  drawing: {
    Draw: [
      "page",
      "An empty sheet",
      "Draw with the pen, or press it for the wheel of tools.",
      "Start drawing",
      "pen",
    ],
    Library: [
      "grid",
      "No drawings saved",
      "Every sketch you keep gets a place here.",
      "Start drawing",
      "pen",
    ],
    "In a note": [
      "page",
      "No drawing in this note",
      "Add one and it stays editable inside the text.",
      "Add a drawing",
      "plus",
    ],
  },
  agent: {
    General: [
      "orb",
      "Nothing asked yet",
      "Ask about your day, or tell it what to change. It shows every change before it happens.",
      "Ask something",
      "ai",
    ],
    Automations: [
      "net",
      "Nothing runs by itself",
      "An automation has one start, one condition and a few steps. It can ask you first.",
      "Make one",
      "plus",
    ],
  },
  projects: {
    Overview: [
      "cols",
      "No projects yet",
      "A project needs a name and one next step.",
      "Start a project",
      "plus",
    ],
    Year: [
      "rows",
      "An open year",
      "Projects with milestones draw their road here.",
      "Start a project",
      "plus",
    ],
    Goals: [
      "net",
      "No goals yet",
      "A goal needs a name and a date. You can change both later.",
      "Set the first goal",
      "plus",
    ],
  },
  money: {
    Overview: [
      "line",
      "No payments this month",
      "Write the first one, for example 12.50 lunch. Or bring in a CSV file.",
      "Add a payment",
      "plus",
    ],
    Limits: [
      "cols",
      "No limits yet",
      "A limit is a line you may move at any time. Start with one category.",
      "Set a limit",
      "plus",
    ],
    Book: [
      "rows",
      "The book is empty",
      "Payments you write or import are listed here by day.",
      "Add a payment",
      "plus",
    ],
    "In and out": [
      "line",
      "Nothing has moved yet",
      "The river needs one payment in and one payment out.",
      "Add a payment",
      "plus",
    ],
    Statistics: [
      "line",
      "Too early for statistics",
      "They begin after two weeks of payments. You have none yet.",
      "Add a payment",
      "plus",
    ],
  },
  review: {
    Stats: [
      "cols",
      "Nothing to compare yet",
      "Finish a task or run the timer. After one full week there is something to compare.",
      "Start the timer",
      "focus",
    ],
    Sunday: [
      "rows",
      "A quiet week",
      "Nothing was finished, spent or written down. You can still plan the next one.",
      "Plan next week",
      "arrow",
    ],
    Wall: [
      "grid",
      "An empty wall",
      "Pick the pictures you want to see every week.",
      "Add a picture",
      "plus",
    ],
  },
};
/* page: [waiting for, what failed, what that means, second action] */
export const WAIT: Record<string, string[]> = {
  overview: [
    "Opening your day",
    "Your day could not be opened",
    "Nothing is lost. The last saved copy is still here.",
    "Open the saved copy",
  ],
  quicknote: [
    "Reading Telegram",
    "Telegram did not answer",
    "What you already have is safe. New things arrive when it is back.",
    "Sort what is here",
  ],
  tasking: [
    "Opening your tasks",
    "The tasks could not be opened",
    "Nothing was changed. The last saved copy is still here.",
    "Open the saved copy",
  ],
  rings: [
    "Opening your reminders",
    "The reminder service stopped",
    "Reminders ring only while this page is open, until it is back.",
    "Keep this page open",
  ],
  calendar: [
    "Reading the calendar",
    "The calendar did not answer",
    "Your own blocks are here. Events from outside may be missing.",
    "Work without it",
  ],
  notes: [
    "Reading the vault",
    "The vault could not be reached",
    "You can write. Notes are sent when it is back.",
    "Write anyway",
  ],
  graph: [
    "Laying out notes",
    "The map could not be drawn",
    "Your notes are fine. Only the picture is missing.",
    "Open the notes",
  ],
  drawing: [
    "Opening the sketch",
    "The sketch could not be opened",
    "The file is still there. An older version may open.",
    "Open an older version",
  ],
  agent: [
    "Waking the agent",
    "The agent did not answer",
    "Nothing was changed. What you wrote is kept in the line.",
    "Do it by hand",
  ],
  projects: [
    "Opening your projects",
    "The projects could not be opened",
    "Nothing was changed. The last saved copy is still here.",
    "Open the saved copy",
  ],
  money: [
    "Reading payments",
    "The payments could not be read",
    "Nothing was changed. The last saved copy is still here.",
    "Open the saved copy",
  ],
  review: [
    "Counting the week",
    "The week could not be counted",
    "One part did not answer, so no number is shown instead of a wrong one.",
    "Show the parts that work",
  ],
  settings: [
    "Opening your settings",
    "The settings could not be saved",
    "The old value is back in place.",
    "Leave it as it was",
  ],
};

/* outlines. u, v, k are fixed random numbers of one grain */
export const OUT: Record<
  string,
  (i: number, u: number, v: number, w: number, h: number, t: number) => number[]
> = {
  ring: (i, u, v, w, h) => {
    const r = Math.min(w, h) * 0.36,
      a = u * TAU,
      q = r * (i % 4 ? 1 : 0.9 + v * 0.1);
    return [w / 2 + Math.cos(a) * q, h * 0.44 + Math.sin(a) * q];
  },
  cols: (i, u, v, w, h) => {
    const n = 5,
      c = i % n,
      cw = (w - 48) / n,
      e = i % 4;
    return e < 2
      ? [24 + c * cw + 10 + u * (cw - 20), h - 26 - v ** 3 * h * 0.12]
      : [24 + c * cw + (e === 2 ? 10 : cw - 10), 20 + u * (h - 46)];
  },
  rows: (i, u, v, w, h) => {
    const n = 7,
      c = i % n,
      m = Math.min(w - 80, 940);
    return [
      (w - m) / 2 +
        u * m * (i % 3 ? [0.42, 0.61, 0.35, 0.52, 0.47, 0.3, 0.56][c] : 1),
      50 + (c * (h - 110)) / n + (v - 0.5) * (i % 3 ? 9 : 1.5),
    ];
  },
  grid: (i, u, v, w, h) => {
    const c = i % 7,
      r = Math.floor(i / 7) % 5,
      d = Math.min(w / 9, h / 7) * 0.32,
      a = u * TAU;
    return [
      w * (0.14 + c * 0.12) + Math.cos(a) * d,
      h * (0.12 + r * 0.175) + Math.sin(a) * d,
    ];
  },
  cross: (i, u, v, w, h) =>
    i % 2
      ? [40 + u * (w - 80), h / 2 + (v - 0.5) * 2]
      : [w / 2 + (v - 0.5) * 2, 24 + u * (h - 50)],
  line: (i, u, v, w, h, t) => [
    44 + u * (w - 88),
    h * 0.62 + Math.sin(u * 7 + t * 0.4) * 5 + (v - 0.5) * (i % 5 ? 2 : 26),
  ],
  net: (i, u, v, w, h) => {
    const c = i % 9,
      a = u * TAU,
      r = Math.sqrt(v) * [26, 15, 19, 12, 22, 14, 17, 11, 20][c];
    return [
      w * [0.3, 0.44, 0.62, 0.72, 0.55, 0.22, 0.8, 0.38, 0.66][c] +
        Math.cos(a) * r,
      h * [0.36, 0.2, 0.3, 0.5, 0.52, 0.56, 0.24, 0.58, 0.14][c] +
        Math.sin(a) * r,
    ];
  },
  page: (i, u, v, w, h) => {
    const n = 9,
      c = i % n,
      m = Math.min(w * 0.6, 720);
    return [
      (w - m) / 2 + u * m * [0.5, 1, 0.94, 0.7, 0.55, 1, 0.88, 0.97, 0.4][c],
      h * 0.1 + c * h * 0.062 + (v - 0.5) * (c ? 5 : 16),
    ];
  },
  orb: (i, u, v, w, h, t) => {
    const r = Math.min(w, h) * 0.24 * Math.sqrt(v),
      a = u * TAU + t * 0.06;
    return [w / 2 + Math.cos(a) * r * 1.25, h * 0.38 + Math.sin(a) * r];
  },
};
