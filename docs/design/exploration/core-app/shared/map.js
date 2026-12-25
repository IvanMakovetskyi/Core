/* Where everything is: six areas, thirteen pages, their tabs and the views inside a tab.
   "tasking!Board" is a tab of an approved page, "tasking:Line" is one of a picked page (sets/tasking.js), "day" is built here. */
APP.own = {
  /* Overview: the day on the left stays, the tab decides what stands beside it, the view how the day is drawn */
  day: (el, V) => { const d = APP.day; APP.now0 = V.r; V.m = P.mount(el, d, { arg: null }); V.swap = (r, r0) => { V.el.className = V.el.className.replace(/r-\S+/, "r-" + r.key.replace(/\//g, "_")); return V.m.b.day(r.tab.slug, r.slug, r0.tab !== r.tab); }; },
};
const DAY = [["Columns", "day"], ["Circle", "day"]];
APP.map([
  ["Today", [
    { n: "Overview", ic: "dashboard", tabs: [["Now", DAY], ["Morning", DAY], ["Evening", DAY], ["After a break", DAY]] },
  ]],
  ["Do", [
    { n: "Quicknote", ic: "inbox", tabs: [["To sort", [["Trays", "quicknote!To sort"], ["Take apart", "quicknote:Take apart"]]], ["Sorted", [["By kind", "quicknote!Sorted"], ["What it became", "quicknote:History"]]], ["Archive", "quicknote!Archive"]] },
    { n: "Tasking", ic: "tasks", tabs: [["Overview", "tasking!Overview"], ["Tasks", [["Line", "tasking:Line"], ["Board", "tasking!Board"]]], ["Priorities", "tasking:Exact priorities"], ["Numbers", "tasking:Numbers"]] },
    { n: "Rings", ic: "rings", tabs: [["Rings", [["Day ring", "rings!1"], ["List", "rings:All rings"], ["Repeating", "rings:Repeating"]]], ["Routines", [["Run", "routines:Now"], ["All", "routines:All routines"]]], ["History", [["Rings", "rings:Quiet and history"], ["Routines", "routines:How it went"]]]] },
  ]],
  ["Plan", [
    { n: "Calendar", ic: "calendar", tabs: [["Week", [["Days", "calendar!Week"], ["Layers", "calendar:Week with layers"]]], ["Month", "calendar!Month"], ["Day", [["Hours", "calendar!Day"], ["Dial", "calendar:Dial"]]], ["Planning", [["Templates", "planning:Templates"], ["On a week", "planning:The week"], ["Proposal", "planning:Proposal"], ["Rules", "planning:Rules"], ["Earlier", "planning:Earlier plans"]]]] },
    { n: "Projects and goals", slug: "projects", ic: "target", tabs: [["Projects", "projects:Inside"], ["Goals", "goals:Goals, one by one"], ["Year", "projects!Year"]] },
  ]],
  ["Know", [
    { n: "Zettelkasten", slug: "notes", ic: "notes", tabs: [["Folders", "notes:Folders"], ["Recall", "notes:Recall"]] },
    { n: "Knowledge graph", slug: "graph", ic: "graph", tabs: [["Map", "graph:Lens"], ["Missing links", "graph!Missing links"]] },
    { n: "Drawing", ic: "draw", tabs: [["Draw", "drawing!Draw"], ["Library", "drawing!Library"], ["In a note", "drawing!In a note"]] },
  ]],
  ["Look back", [
    { n: "Money", ic: "money", tabs: [["Month", "money:The month"], ["Book", [["Payments", "money!Book"], ["Repeating", "money:Repeating"], ["Import", "money:Import"]]], ["Statistics", "money!Statistics"]] },
    { n: "Review", ic: "review", tabs: [["Review", [["Yesterday", "reviews:Yesterday"], ["The week", "reviews:The week"]]], ["Numbers", [["Week", "review:The week"], ["Categories", "review:Categories"], ["Plans", "review:Plans"], ["Everything else", "review:Everything else"]]], ["Journal", [["Earlier", "reviews:Earlier"], ["Decisions", "reviews:Decisions"]]], ["Wall", "review!Wall"]] },
  ]],
  ["System", [
    { n: "Agent", ic: "ai", tabs: [["Desk", "agent:Desk"], ["What it did", "agent:What it did"], ["Automations", "agent!Automations"]] },
    { n: "Settings", ic: "settings", tabs: [["Settings", [["All", "settings:All settings"], ["Categories", "settings:Categories"], ...(window.PICK && LOOK.rule === "marks" ? [["Colours", "settings:Colours"]] : [])]], ["Life modes", [["Modes", "modes:Life modes"], ["History", "modes:History and numbers"]]], ["Connections", [["Programs", "settings:Connections"], ["Telegram", "telegram:One message"], ["Changed twice", "moving:Changed twice"]]], ["Data", [["Records", "settings:Data"], ["Bring in", "moving:Bring in"], ["Versions", "moving:Versions"]]]] },
  ]],
]);
/* tabs of approved pages that merged into another place */
APP.MOVED = { "tasking/Week": "tasking/tasks/line", "projects/Overview": "projects/projects", "projects/Goals": "projects/goals", "goals/Goals": "projects/goals", "money/Overview": "money/month", "money/Limits": "money/month", "money/In and out": "money/statistics", "graph/Map": "graph/map", "review/Stats": "review/numbers/week", "review/Sunday": "review/review/the-week", "agent/General": "agent/desk" };
/* file names the approved pages still link to */
APP.OLD = { activity: "review/review/yesterday", planning: "calendar/planning/templates", goals: "projects/goals", routines: "rings/routines/run", reviews: "review/review/yesterday", modes: "settings/life-modes/modes", moving: "settings/data/bring-in", telegram: "settings/connections/telegram" };
