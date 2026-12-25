# core shared components

Status: approved as a design. The user picked these 61 from component round two. No production code exists yet.
Target: shared controls used by every route.
Preserve: routes, the workspace store, validation in `src/services/model.ts`, Obsidian and Telegram sync, permissions, existing themes and icon choices.
Out of scope: page layouts, the agent's behaviour, new integrations, phone layouts.
Layout, planner rules and home page: [Fold](../fold/SPEC.md). Project rules: `AGENTS.md`.

Open [reference.html](reference.html) through a static server that serves `docs/design`. Use `?only=B23` or `?only=B23,T21` to load just what you build, and `&still` for reduced motion. All data is synthetic and the clock is fixed at Tuesday 22 December, 14:20.

**How to read this folder.** Take the component you need from the tables below, open its screenshot, then its code in `sets/`. Do not read all of it. `shared/grains.js` is the grain engine and the button behaviours. Tokens, icons and data come from `../fold/shared`.

## Which one to use

When several were picked for one kind, each has its own job.

### Press and choose

| ID | Component | Use it for | Production today |
|---|---|---|---|
| [B23](screenshots/B23.png) | Button, Ink on paper | Every button. One paper button per view, for the main action. The rest are nearly invisible | `Add`, `Delete` in `src/components/ui.tsx` |
| [S22](screenshots/S22.png) | Switch, Smoke | Text choices up to four, icons that unfold, sizes that must stay visible, and a roller for one value in a list | `Tabs` in `src/components/ui.tsx` |
| [H21](screenshots/H21.png) | Top bar, One line | Every page | `src/components/shell.tsx`, `routes.ts` |
| [G10](screenshots/G10.png) | Right-click menu | Extra actions on a task, note, project or payment. Never the only way to reach one | none |

### See numbers

| ID | Component | Use it for | Production today |
|---|---|---|---|
| [K21](screenshots/K21.png) | Stat key | A small number with its picture. Hover turns the picture into the next useful fact | `src/features/dashboard/metrics.tsx` |
| [W21](screenshots/W21.png) | Money widget | Spending against the plan, day by day | `src/features/finance/ledger.ts` |
| [W22](screenshots/W22.png) | Week widget | Best hours, by day and hour | `sessions` in the store |
| [W25](screenshots/W25.png) | Notes widget | Sorting new captures | `captures` in the store |
| [W26](screenshots/W26.png) | Focus timer widget | Setting and running a focus session | `src/features/calendar/focus.tsx` |
| [W27](screenshots/W27.png) | Habits widget | Three weeks of habits | `src/features/review/habits.tsx` |
| [W28](screenshots/W28.png) | Sleep widget | When and how long you slept | `habits.sleep`, `bedtime`, `wake` |

### Grain diagrams

Pick by question, not by looks. Never show a diagram for data that does not exist.

| ID | Diagram | Question it answers | Good for |
|---|---|---|---|
| [D21](screenshots/D21.png) | Pace | Am I going too fast? | Money, budgets |
| [D22](screenshots/D22.png) | Range | When am I at my best? | Focus by day and hour |
| [D23](screenshots/D23.png) | Heat | Which hours do I use? | Focus, load |
| [D24](screenshots/D24.png) | Comets | How far is each one? | Goals, projects |
| [D25](screenshots/D25.png) | Towers | How much per hour? | One day in detail |
| [D26](screenshots/D26.png) | Day dial | How full is a day? | Calendar, planning |
| [D27](screenshots/D27.png) | Balance | What am I neglecting? | Life areas |
| [D28](screenshots/D28.png) | Streams | Where does it go? | Spending by category |
| [D29](screenshots/D29.png) | Swarm | What takes the most? | Projects by time |
| [D30](screenshots/D30.png) | Year | Do I keep it up? | Habits, finished tasks |
| [D31](screenshots/D31.png) | Spiral | Do my days have a rhythm? | Sleep, focus |
| [D32](screenshots/D32.png) | Strata | How did it change by week? | Time by area |
| [D33](screenshots/D33.png) | Month | What did each day look like? | Finished tasks, payments |
| [D39](screenshots/D39.png) | Tide | Am I ahead or behind? | Sleep, budget, estimates |
| [D40](screenshots/D40.png) | Rooms | How is it divided? | Week by project |
| [D41](screenshots/D41.png) | Gauge | One value against its limit | A single budget |

### Time and tasks

| ID | Component | Use it for | Production today |
|---|---|---|---|
| [R22](screenshots/R22.png) | Day ring, Grain words | The planner as a circle | Fold F02 |
| [C23](screenshots/C23.png) | Day column, Energy behind | The planner as a column, and Calendar's day view | `src/features/calendar/week.tsx`, `use-task-drag.ts` |
| [T21](screenshots/T21.png) | Task rows, Bars beside | Every list of tasks | `TaskRow` in `src/features/tasking/row.tsx` |
| [E21](screenshots/E21.png) | Editor, Words and a clock | **Making** a task, full screen | `TaskEditor` in `src/features/tasking/editor.tsx` |
| [E26](screenshots/E26.png) | Editor, Tape | **Opening** a task you have | as E21 |
| [E30](screenshots/E30.png) | Editor, On the block | **A quick change** inside the planner | none |
| [G07](screenshots/G07.png) | Time range | Quiet hours, free time, office hours | none |

### Write and find

| ID | Component | Use it for | Production today |
|---|---|---|---|
| [N25](screenshots/N25.png) | Capture, Grows from one line | Writing anything from anywhere | `Capture` in `src/features/quicknote/capture.tsx` |
| [G05](screenshots/G05.png) | Find anything | Ctrl K and `/` | `src/components/command.tsx` |
| [G01](screenshots/G01.png) | Dropdown | One value from up to about eight | `Select` in `src/components/ui.tsx` |
| [G02](screenshots/G02.png) | Pick several | Several values from a short list | none |
| [G03](screenshots/G03.png) | Search and pick | Long lists: projects, notes, tags. Can make a new entry | none |
| [G04](screenshots/G04.png) | Filters | Narrowing a list, with the count left | page level code |
| [G13](screenshots/G13.png) | Text field | Names, addresses, plain text | `Field` in `src/components/ui.tsx` |
| [G14](screenshots/G14.png) | Amount | Money. Keep integer cents | `cents` in `src/features/finance/ledger.ts` |
| [G15](screenshots/G15.png) | Slider | A value where the feel matters more than the digit | none |
| [G16](screenshots/G16.png) | On and off | Settings that apply at once | page level code |
| [G17](screenshots/G17.png) | Checks and choices | Several of a set, or one of a set, inside a form | page level code |
| [G18](screenshots/G18.png) | Drop a file | CSV, backup, receipt | `Importer` in `src/features/finance/import.tsx` |
| [G20](screenshots/G20.png) | Tags | Tags on notes and captures | page level code |

### Say something

| ID | Component | Use it for |
|---|---|---|
| [M21](screenshots/M21.png) | Grain word | Large and rare. A goal reached, a month closed. A few times a month at most |
| [M24](screenshots/M24.png) | Side note | A warning that needs a reason. Rests as a line at the edge |
| [M26](screenshots/M26.png) | Into the count | Something was created. It flies to the place it now lives |
| [M28](screenshots/M28.png) | In its place | Deleting for good. The row itself asks, and must be held |
| [M30](screenshots/M30.png) | Closing line | Undo, for everything that can come back |
| [M31](screenshots/M31.png) | Broken line | A connection or a save failed |
| [M32](screenshots/M32.png) | At the field | Wrong input, with the correction offered |
| [G08](screenshots/G08.png) | Popover | More about the thing you pressed, with one action |
| [G09](screenshots/G09.png) | Tooltip | The name of an icon and its key |
| [G11](screenshots/G11.png) | Dialog | One decision that needs full attention. Use M28 for deleting, never both |

Notices replace `Feedback`, and G11 replaces `Modal`, both in `src/components/ui.tsx`.

### Show a list or a state

| ID | Component | Use it for | Production today |
|---|---|---|---|
| [G24](screenshots/G24.png) | Table | Payments, history, anything longer than one screen | page level code |
| [G23](screenshots/G23.png) | Steps | Import, backup restore, weekly review | none |
| [G21](screenshots/G21.png) | Waiting | Loading. A line when the length is known, a drift when it is not | none |
| [G22](screenshots/G22.png) | Nothing here yet | Empty pages. Says why, and gives the one next step | `Empty` in `src/components/ui.tsx` |

## Rules for all of them

| Rule | Value |
|---|---|
| Main action | `#ece6db` with `#1b1a18` text. One per view |
| Ember `#ff7a3c` | Now, today and a running timer. Nothing else, not even errors |
| Wrong or harmful | `#c9674b` line on fields, `#a5523c` line on a row about to be deleted, `#8d3a28` fill while holding |
| Smoke | Only for things that float over content. Widgets turn to smoke when you come near |
| Wells | Fields and tracks: `#0d0e0f` with an inner shadow |
| Type | Outfit. Labels 14 to 15, body 16, sentences 21 at weight 300, page titles 250 |
| Targets | 44 px or more |
| Text over grain | Dim the grain under words. Never put light grain behind small text |
| Easing | `cubic-bezier(.2, 1, .3, 1)`. Menus 0.28 s, unfolding 0.42 s, widgets folding 0.55 s |

**Grains.** Each has a resting place and travels there with its own speed, so a change arrives as a flow. They part 26 px around the pointer, burst from the point you pressed, and stop drawing when off screen. A field uses 400 to 7,000 points. Build one engine and share it.

**Reduced motion.** `&still`, the system setting and `settings.motion` all show the same end states at once, with no drift, burst or shake. Hold to delete still needs the hold.

## Behaviour

| ID | Trigger | Result |
|---|---|---|
| X01 Working | Press a button that takes time | Label gives way to circling grains, then a tick, then the result word. The button keeps its width and ignores more presses. `aria-busy` is set |
| X02 Hold | Press and keep pressed: 0.95 s buttons, 0.9 s task rows, 1 s rows about to go | Fills, shakes in the last half, bursts, then acts. Letting go early runs back with no effect. Enter and Space held do the same |
| X03 Lamp | Press a timer button | Ember light and running time in the label. Press again to stop |
| X04 Unfold | Hover or focus an icon | Its name slides out beside it. The chosen one stays open |
| X05 Choose | Click, or arrows on a roller | Grain runs to the choice. The roller also scrolls |
| X06 Read a picture | Point at a widget or diagram | A plain sentence gives the exact value there. On widgets a click holds the place, arrows step, Escape lets go |
| X07 Fold | Top right button on a widget | It becomes one line with its value and a small picture |
| X08 Bare | Leave a widget alone | Smoke and actions fade to 42% and 0. They return on hover and focus. With no hover they are always shown |
| X09 Drag time | Drag a block, or its end | 5 minute steps. Pull more than 70 px sideways, or hold Shift, for 1 minute steps. Both ends show their time |
| X10 Add in a gap | Press free time in the column | A 30 minute task appears there. Keep dragging to set its end |
| X11 Task row | Hover or focus | Details open under the row, and Change time, Later and Delete appear |
| X12 Finish | Hold a task row | The length bar runs across the row, bursts into a tick and lands in the finished count. Undo stays for 7 s |
| X13 Capture | Type in the line, or press it | It grows to the whole screen. The type is guessed from the words until you click one. After that your click wins |
| X14 Capture side | Change the type | Task and reminder show a clock you can drag. Expense shows the amount and categories. Note shows related notes |
| X15 Save | Enter, or Save | Words lift away, grain bursts, the line says what was saved. Shift Enter makes a new line |
| X16 Menus | Click, Down, Home, End, first letter | Focus moves inside. Escape closes and returns focus. A press outside closes |
| X17 Undo | Any change that can come back | 8 s, written out. The countdown waits while the pointer or focus is on it |
| X18 Dialog | Open | Focus goes to the main action and stays inside. Escape closes and returns focus |

## H21 on other pages

The user approved this bar on the home page. Pages are icons on the left, actions are on the right. The middle belongs to the page.

- Home, Tasking and Calendar show the seven days. The dust under a day is how full it is.
- Below 1180 px of width the open page loses its name. Below 1080 px Write becomes an icon.
- Hide and Clear work as in Fold F09.

## Checks

Fixture: `../fold/shared/orbit.js`, 1440 by 900, Chrome with real input. "Verified" is about this reference. Production is untested because it does not exist.

| ID | Steps | Expected | Reference |
|---|---|---|---|
| V01 | B23: press Save, then hold Delete for 0.3 s, then 1.3 s | Working, tick, "Saved". No delete, then "Deleted" | verified |
| V02 | S22: press the third choice, then Right on the roller | One choice pressed. The roller steps by one | verified |
| V03 | T21: hold a row 0.35 s, then 1.4 s, then Undo | Nothing, finished count 5, back to 4 | verified |
| V04 | C23: drag Read by 35 px, then pull sideways | Lands on 5 minutes, then on single minutes. No overlaps | verified |
| V05 | N25: type `Paid €12.50 for lunch`, then click Reminder | Expense with €12.50, then a clock | verified |
| V06 | G01: open, Down, Enter. G11: Tab three times, Escape | Value changes, focus returns. Focus never leaves the dialog | verified |
| V07 | E26: drag the tape. E30: press 5 longer | Start time changes. Length grows to 25 minutes | verified |
| V08 | M30: press Undo. M32: press Use it | Closes. The field reads 1,160.05 | verified |
| V09 | W21: point at the picture, fold it | Sentence changes, then one line under 70 px high | verified |
| V10 | Load all 61 with `&still` | Same end states, no errors | verified |

## Conflicts to settle in production

| Topic | Today | What to do |
|---|---|---|
| Currency | USD through `money` in `src/lib/dates.ts` | Use that formatter. The euro is sample data |
| Energy and sleep curves | No energy data. Sleep only as hours, bed time and wake time | C23, W22 and D25 must hide the curve, or use focus sessions, until data exists. Never invent it |
| Undo | Not available | Fold F10 describes it. M30 depends on it |
| Hold to finish | One click toggles a task today | Keep a plain check for keyboard and assistive tools through the same button. **Needs a decision** whether one click also finishes |
| Related notes in capture | Links exist, no suggestions | Show links by shared tags only, or leave the line out |
| Typeface and icons | Users can pick others | Keep honouring the setting. Grain words must be rebuilt after a font change |
| Repeated grain fields | None | Limit to what is on screen, one animation loop for the page |

Demo only here: every save, delete, connection and file. Nothing leaves the page.
