# The whole MVP, references 8 and 9

Exploration, not approved. The approved design in `docs/design/handoffs/` stays the base and was not changed. No production code was changed.

Open `http://127.0.0.1:4412/exploration/core-mvp/index.html` while the `design` entry of `.claude/launch.json` serves `docs/design`. The gallery ends with every feature of the MVP list and a link to the place that shows it.

## Addresses

| Part | Meaning |
|---|---|
| `page.html?v=1` | Reference 8 |
| `page.html?v=2` | Reference 9 |
| `&tab=2` | A tab |
| `&state=empty`, `loading`, `error` | The state of the page |
| `&still` | Without movement |
| `&bare` | Without the strip that names the reference |

`[` and `]` change the reference.

## Pages and what is new on them

The 13 addresses of the app stay. A group that has no address of its own becomes tabs of the page named here.

| Address | Files | New components |
|---|---|---|
| Around every page | `shell` | Status line or island, running timer, life mode, saved state, notices, find with commands, capture of five kinds, keys |
| `/dashboard` | `overview` | Plan and reality rings, two-column day, tiles that open with their records, morning, evening, after a break |
| `/inbox` | `quicknote` | Capture taken apart, records it becomes, recorder, joining, what captures became, failed captures |
| `/tasks` | `tasking` | All lists, task beside the list, blocks, dependencies, finish and cancel panels, exact priorities, one line of time |
| `/projects` | `projects`, `goals` | Tree, sums from inside, move, archive and delete, seven goal pictures, goal steps, closing |
| `/calendar` | `calendar`, `planning`, `activity` | Layers, seven days as rows, dial, free time, repeats, templates, proposal with reasons, rules, earlier plans, real time ribbon and stream, gaps, sleep |
| `/reminders` | `rings`, `routines` | Ladder of a ring, ring as a sentence, later, quiet hours, routine run, builder, steps, history |
| `/knowledge`, `/graph`, `/drawing` | `notes`, `graph`, `drawing` | Folders, links while typing, conflict, pages in a row, lens, distance rings, tools, history, export |
| `/finance` | `money` | One payment open, month as a line, limits you pull, import, duplicates, what repeats |
| `/jarvis` | `agent` | Change before it happens, commands without AI, log, not connected |
| `/review` | `review`, `reviews` | Statistics with records and counting, own question, review steps, signed page, earlier reviews, decisions |
| `/settings` | `settings`, `modes`, `moving` | Three levels, categories, connections, data, mode table, first start, bringing data in, conflicts, versions |
| In Telegram | `telegram` | Conversation, or one message that changes |
| On every page | `components`, `states` | 32 shared parts, 23 states |

`shared/map.txt` lists every feature with its place. `shared/pages.cjs` lists the files.

## What is real and what is not

- Everything runs in the page. Nothing is saved, sent, recorded, imported or deleted. A reload starts again.
- The day is Tuesday, 22 December 2026, 14:20. All people, notes, payments and records are invented.
- Most totals on a page are added up from the example records it shows. The larger counts in Data, Bring in and Telegram are written examples.
- The proposal, the suggested links and the answers of the Agent are written examples. No model runs.
- Tabs that were approved before are shown again without a change, so each page can be seen whole.

## Checks

Run in Chrome with `docs/design` served from disk.

- Every reference and tab, 165 views, at 1440 × 900, 1100 × 720 and 1920 × 1080: no script errors.
- The same 165 views empty, loading and with an error at 1440 × 900.
- Every row of `shared/map.txt` opened, pressed where the row says so, and searched for its phrase.
- 36 flows with pointer and keyboard, among them dragging, undo, import, conflicts and Telegram.
- Reduced motion in every view through `&still`. A narrow window, 420 and 800 wide, on seven pages.

Not checked: screen readers, other browsers, touch, contrast by measurement, speed, and real data.

## Files

`sets/` holds one file per group. `shared/app.js`, `shared/states.js`, `shared/icons.js` and the 24 pages are written by `node shared/make.cjs` from the approved sources. `index.html` is written by `node shared/gallery.cjs` from `shared/refs.json` and `shared/map.txt`.
