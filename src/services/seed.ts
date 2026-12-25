import {
  areas,
  entity,
  newNote,
  newRing,
  newTask,
  states,
  type Data,
} from "./model";
import { day, now, offset, shift, utc, zone } from "@/lib/dates";
import notes from "@/features/knowledge/notes.json";
export function seed(): Data {
  const tz = zone(),
    stamp = now(),
    today = day(stamp, tz),
    date = (n: number) => shift(today, n),
    at = (n: number, time: string) => utc(date(n) + "T" + time, tz);
  const goals = [
    "Launch my portfolio",
    "Finish Real Analysis I",
    "Run a half marathon",
  ].map((t, i) => ({
    ...entity(t),
    target: date(26 + i * 18),
    why: [
      "Show recent design work",
      "Understand the fundamentals",
      "Build endurance",
    ][i],
  }));
  const projects = [
    "Portfolio",
    "Real Analysis",
    "Base training",
    "Personal OS",
  ].map((t, i) => ({ ...entity(t), goal: goals[i]?.id || "" }));
  const tasks: Data["tasks"] = [
    "Finalize portfolio case study",
    "Review analysis lecture notes",
    "Plan weekly training schedule",
    "Reconcile monthly expenses",
    "Call the dentist",
    "Design token audit",
    "Order new monitor arm",
    "Book dinner with Maya",
    "Study the Catalan opening",
    "Organize reference library",
    "Review calendar sync proposal",
    "Renew library card",
    "Draft weekly newsletter",
    "Update the reading list",
    "Prepare workshop slides",
  ].map((t, i) => {
    const area = [0, 1, 2, 3, 4, 0, 4, 5, 1, 1, 0, 4, 0, 1, 0][i];
    return {
      ...newTask(t),
      area: areas[area],
      status: states[[1, 2, 1, 1, 1, 2, 3, 0, 2, 4, 3, 0, 4, 2, 2][i]],
      project: area < 3 ? projects[i === 5 ? 3 : area].id : "",
      scheduled:
        i < 5 ? today : [5, 8, 13, 14].includes(i) ? date((i % 6) + 1) : "",
      deadline:
        i === 3
          ? date(-1)
          : i === 4
            ? ""
            : date(i < 2 ? 0 : i === 7 ? 1 : i + 1),
      important: [0, 1, 2, 5, 8, 10, 14].includes(i),
      estimate: [90, 60, 30, 25, 20, 45, 15, 15, 40, 20, 30, 10, 25, 15, 90][i],
      notes: i === 1 ? ["n15"] : [],
      subtasks:
        i === 0
          ? [
              { title: "Select project images", done: true },
              { title: "Polish the introduction", done: false },
            ]
          : [],
    };
  });
  tasks[5].dependencies.push(tasks[0].id);
  const sessions: Data["sessions"] = [];
  for (let i = 1; i <= 84; i++) {
    for (let j = 0; j < ((i * 7 + i * i) % 5) + 1; j++) {
      const mins = [25, 50, 75, 40][(i + j) % 4],
        start = at(-i, String(8 + 3 * j).padStart(2, "0") + ":00");
      sessions.push({
        ...entity(
          ["Deep work", "Reading", "Writing", "Practice"][j % 4],
          start,
        ),
        task: "",
        start,
        minutes: mins,
        planned: 50,
      });
    }
  }
  [
    "Write the project outline",
    "Morning mobility",
    "Organize design files",
    "Read chapter three",
    "Prepare wireframes",
    "Review budget",
    "Clean up inbox",
    "Practice proofs",
    "Send project update",
    "Plan recovery run",
    "Order printer paper",
    "Review typography",
  ].forEach((t, i) => {
    const done = offset(stamp, -(i === 0 ? 15 : i * 1260)),
      scheduled = day(done, tz);
    const area = [0, 2, 0, 1, 0, 3, 4, 1, 0, 2, 4, 0][i];
    tasks.push({
      ...newTask(t),
      area: areas[area],
      created: offset(done, -1440),
      updated: done,
      scheduled,
      project: projects[area]?.id || "",
      status: "Completed",
      done,
    });
  });
  sessions.forEach((s, i) => {
    const t = tasks.find((t) => t.done && t.scheduled === day(s.start, tz));
    if (t && i % 3 !== 1) {
      s.task = t.id;
      s.title = t.title;
    }
  });
  const pastEvents = [
    "Research block",
    "Studio critique",
    "Reading group",
    "Physical therapy",
    "Project review",
    "Long run",
  ].map((t, i) => {
    const start = at(
      -i - 1,
      ["10:00", "14:30", "16:00", "09:30", "11:00", "08:00"][i],
    );
    return {
      ...entity(t, offset(start, -1440)),
      start,
      end: offset(start, [120, 60, 75, 45, 60, 90][i]),
      task: "",
      block: i % 2 === 0,
    };
  });
  const transactions: Data["transactions"] = [];
  for (let i = 0; i < 6; i++) {
    const month = shift(today.slice(0, 7) + "-01", -i, true);
    [
      "Design studio",
      "Apartment rent",
      "Market Street",
      "Transit pass",
      "Figma",
      "Corner Cafe",
      "Bookshop",
      "Farmers market",
      "City energy",
      "Studio invoice",
    ].forEach((t, j) => {
      const d = shift(month, [0, 0, 1, 2, 3, 4, 6, 9, 12, 16][j]);
      if (d <= today)
        transactions.push({
          ...entity(t),
          date: d,
          amount: [
            480000,
            -142000,
            -8650 - i * 264,
            -4900,
            -1500,
            -1450 - i * 60,
            -3800,
            -6300 - i * 1320,
            -8100,
            58000 + i * 4500,
          ][j],
          category: [
            "Salary",
            "Housing",
            "Groceries",
            "Transport",
            "Subscriptions",
            "Dining",
            "Books",
            "Groceries",
            "Utilities",
            "Freelance",
          ][j],
          repeat: i === 0 && [1, 4].includes(j) ? "Monthly" : "None",
        });
    });
  }
  return {
    version: 1,
    tasks,
    projects,
    goals,
    sessions,
    transactions,
    timer: null,
    files: [],
    history: [],
    messages: [],
    pending: [],
    reviews: [],
    activity: [],
    notes: [notes[14], ...notes.filter((n) => n.id !== "n15")].map((n, i) => ({
      ...newNote(n.title),
      ...n,
      created: at(-i - 1, "08:00"),
      updated: at(-i - 1, "10:00"),
      due: i < 5 ? today : "",
    })),
    captures: [
      "Sketch the onboarding sequence",
      "https://www.inkandswitch.com/local-first/",
      "Compare mechanical keyboards",
      "Look up the spacing effect",
    ].map((t, i) => ({
      ...entity(t, offset(stamp, -i * 380)),
      kind: i === 1 ? "Link" : "Text",
      source: i % 2 ? "Telegram demo" : "Local",
      state: "Unprocessed",
      files: [],
      result: "",
    })),
    reminders: [
      { ...newRing("Take vitamins", at(0, "08:30")), repeat: "Daily" },
      newRing("Return library books", at(0, "16:30")),
      { ...newRing("Weekly review", at(1, "18:00")), repeat: "Weekly" },
      {
        ...newRing("Check case study progress", at(0, "19:00")),
        condition: tasks[0].id,
      },
    ],
    events: pastEvents.concat(
      [
        "Design deep work",
        "Lunch with Jamie",
        "Team check-in",
        "Evening run",
        "Research block",
        "Studio visit",
      ].map((t, i) => {
        const start = at(
          [0, 0, 0, 0, 1, 2][i],
          ["09:00", "12:30", "14:00", "18:00", "10:00", "15:30"][i],
        );
        return {
          ...entity(t),
          start,
          end: offset(start, [90, 60, 30, 45, 90, 60][i]),
          block: i % 4 === 0,
          task: i === 0 ? tasks[0].id : "",
        };
      }),
    ),
    budgets: [
      "Housing",
      "Groceries",
      "Transport",
      "Dining",
      "Books",
      "Subscriptions",
      "Utilities",
    ].map((t, i) => ({
      ...entity(t),
      amount: [145000, 42000, 12000, 19000, 9000, 7000, 15000][i],
    })),
    rules: [{ ...entity("market"), category: "Groceries" }],
    decisions: [
      {
        ...entity("Keep knowledge in Markdown"),
        reason: "Readable across editors",
        alternatives: "Rich text",
        outcome: "Easy to export",
      },
    ],
    memory: [
      { ...entity("Planning"), detail: "Reserve mornings for deep work." },
    ],
    automations: [
      {
        ...entity("Review finished work"),
        trigger: "Task completed",
        condition: "",
        action: "Log only",
        enabled: false,
      },
    ],
    settings: {
      name: "Alex",
      tz,
      motion: true,
      theme: "graphite",
      icons: "Lucide",
      notify: true,
      mic: true,
      model: "Local commands",
      telegram: "",
      vault: "",
      calendar: "",
      write: "Ask",
      read: true,
    },
  };
}
