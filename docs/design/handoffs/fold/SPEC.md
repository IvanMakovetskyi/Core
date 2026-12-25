# Fold: the core home layout

Status: approved as a design (reference 19). No production code exists yet.
Target: `/dashboard`, `src/app/dashboard/page.tsx`
Scope: a new home with an editable day planner, quick stats that open as widgets, typing anywhere to capture, and several ways to give space back.
Preserve: all other routes, the workspace store, validation in `src/services/model.ts`, Obsidian sync, the command palette (Ctrl K and `/`), settings and permissions.
Out of scope: agent behaviour, new integrations, phone layout.
Project rules: `AGENTS.md`

Open [reference.html](reference.html) through a static server. `?state=` opens one state: `week`, `money`, `goals`, `energy`, `notes`, `column`, `slim`, `write`, `card`, `later`, `hidden`, `clear`. Add `&still` for reduced motion. All data is synthetic and the clock is fixed at Tuesday 22 December, 14:20.

## What makes it Fold

1. **One planner, two shapes.** The day is a closed ring or a straight column. Switching unrolls the same blocks. It never cross-fades.
2. **Widgets grow out of their key** and shrink back into it. The grains burst from that key and settle as the diagram.
3. **Space is shared, not covered.** A divider splits planner and widget. Whatever closes gives its room to the other.
4. **The keyboard is the add button.** Any letter opens a large writing surface, and the planner shows where the task will land while you type.
5. **Tasks make room.** Moving one pushes the later ones and never touches finished ones.
6. **One light.** Every edge and shadow answers to a single light that follows the pointer.
7. **One ember.** Orange means "now" and nothing else.

## Requirement index

| ID | Required change | Reference | Production source | Check |
|---|---|---|---|---|
| F01 | Two slabs, divider, stat keys, compact top bar. At rest the planner takes the full width and lists what is next | [rest](screenshots/F01-rest-1440x900.png), [wide](screenshots/F01-rest-1920x1080.png) | `src/app/dashboard/page.tsx`, `src/components/shell.tsx` | V01 |
| F02 | Ring planner: move, resize, add and remove by direct manipulation | [rest](screenshots/F01-rest-1440x900.png) | new, uses `adjust`, `savePlacement`, `rangeText` in `src/features/calendar/use-task-drag.ts` | V04, V08 |
| F03 | Column planner with the same rules, and the unrolling change | [column](screenshots/F03-column-1440x900.png) | as F02, plus `timedTasks`, `layout` in `src/features/calendar/planner.ts` | V05 |
| F04 | Task card for exact edits | [card](screenshots/F04-task-card-1440x900.png) | `src/features/tasking/editor.tsx` stays for full editing | V09 |
| F05 | Five stat keys. Press opens a widget, hold peeks | [week](screenshots/F05-week-open-1440x900.png), [small](screenshots/F05-week-open-1100x720.png) | `src/features/dashboard/metrics.tsx`, `src/features/finance/ledger.ts` | V01, V02 |
| F06 | Divider with split, slim planner and close | [slim](screenshots/F06-slim-planner-1440x900.png) | new | V03 |
| F07 | Writing surface opened by typing | [writing](screenshots/F07-writing-1440x900.png) | `addCapture` in `src/features/operations.ts`, `newTask`, `newRing` in `src/services/model.ts` | V06 |
| F08 | Tasks without a time wait behind one Later button | [later](screenshots/F08-later-open-1440x900.png) | `unslotted` in `src/features/calendar/planner.ts` | V08 |
| F09 | Clear the screen, and hide the stats | [cleared](screenshots/F09-cleared-1440x900.png) | new | V07 |
| F10 | Undo for every change | reference | new, see conflicts | V04 |
| F11 | Full keyboard control | reference | `src/components/shell.tsx`, `src/components/editors.tsx` | V10 |
| F12 | Materials, light and grains | all captures | tokens in `src/app/globals.css` | visual |
| F13 | Spring motion and a reduced motion version | reference | `settings.motion` | V01, `&still` |

All are required.

## F01 Layout

| Part | Size |
|---|---|
| Top bar | 14 from the top, 52 high, 18 at the sides |
| Slabs | start at 78, end 18 above the bottom |
| Gap between slabs | 14, which is also the divider |
| Stat keys | 150 wide at rest, 116 at 1300 and below, 88 while a widget is open |
| Planner share with a widget open | 47% by default, 330 minimum |
| Widget | 400 minimum, 330 at 1300 and below |
| Slim planner | 122 |

- Top bar, left to right: modules menu, seven days with a small ember mark on today, view switch, Write, hide stats, clear.
- Next list: up to five open tasks, each with how soon it starts, its length and its start time. It shows only while the planner has more than 860 to itself. Hover or focus lights the task on the planner. Press opens its card.
- Other days show their own tasks, and the ring centre names the day and its first start.

| Width | Behaviour |
|---|---|
| Above 1300 | Full layout. Keys carry small grain diagrams while no widget is open |
| 1040 to 1300 | Narrower keys without diagrams. Write becomes an icon. Widget controls wrap |
| Below 1040 | Not designed. Keep the current dashboard there |

The smallest tested window is 1100 by 720.

## F02 and F03 Planner

| Action | Result |
|---|---|
| Drag a block | Moves in 5 minute steps after 5 px of travel. The centre shows the new time live |
| Drag either end | Resizes, 10 minutes minimum |
| Press empty time | Opens the writing surface at that quarter hour, 30 minutes or up to the next task |
| Drag across empty time | Opens it with that exact range |
| Drag a block 95 px off the planner | Goes to Later |
| Press a block | Opens the task card |
| Hover or focus a block | The centre shows its title, start and length |
| Scroll over the column | Moves through the day |

**Making room.** Later tasks shift by only as much as needed and keep their length. Finished tasks, the running task and past time never move. A change that would pass midnight is refused with a reason. Neighbours show their new place during the drag, and the message says how many moved.

**Ring.** 24 hours, midnight on top, clockwise. A white hand marks now and a small dot marks a reminder. Finished blocks are flat graphite, coming ones are warm paper, the running one is ember. The centre counts down the running task, or the open time until the next one.

**Column.** 1.4 px per minute, up to 640 wide. The slim version fits nearly the whole day, hides text and keeps the time labels.

**The change.** One curve carries every point. Its bend goes from the ring radius to zero while the scale, band width and position ease with it. Position follows at 5.2 per second, about 0.8 s in total. Column text appears only at the end.

## F04 Task card

344 wide, beside its block and always inside the window. Title, start time (typed as `17:30`, or by 15 minutes with the buttons), length (15, 30, 45, 60, 90 minutes), Done, Tomorrow, Later and Delete. A finished task offers only Reopen. Escape closes it.

## F05 Stat keys and widgets

| Key | Value | Widget | Its action |
|---|---|---|---|
| Money | Left this month | Spending line against the plan | Add expense |
| Week | Best hour | Focus, energy or spending, as landscape, one day or grid. Press or drag to read any hour | Plan this hour |
| Goals | Closest goal | One comet per goal | Plan the weakest goal |
| Energy | Next peak | Energy as grain towers, with tasks marked | Use the peak |
| Notes | Unsorted notes | The latest notes | Write a note |

- Every widget opens with one plain sentence, then the diagram.
- One widget at a time. Another key replaces it. The same key closes it.
- Holding a key longer than 420 ms peeks: letting go closes it.
- The expand button gives the widget the space and slims the planner. It then turns into a shrink button.
- On close, focus returns to the key.

## F06 Divider

| Trigger | Result |
|---|---|
| Drag | Both sides follow live, grains included |
| Planner under 230 | Becomes the slim column. The chosen view is remembered |
| Widget under about 260 | Closes, and the planner takes the space |
| Double click | Back to 47% |
| Left and right arrows | 5% steps, with the same slim and close ends |

It is a focusable `separator` and announces its value.

## F07 Writing surface

- Any letter, digit or `€` opens it and is kept as the first character. Write, empty time and widget actions open it too.
- It replaces the widget, which returns after saving or closing.
- The line under the text is drawn by the grains. On save they burst and flow back to the diagrams.
- The type is guessed and shown. Up and down, or a press, changes it.

| Text | Becomes |
|---|---|
| `call Tom at 21:15 for 20m` | Task, 21:15 to 21:35 |
| `gym tomorrow 7:30-8:30` | Task tomorrow |
| `design review for 1h` | Task in the next gap of one hour |
| `remind me to water the plants at 19:45` | Reminder |
| `12.50€ lunch` | Expense |
| `gift idea for Marta` | Note |

A line below states the exact result before saving. A task also shows as a dashed ghost on the planner, which can be dragged while you keep typing. "No time yet" sends it to Later. Enter saves, Escape closes. Save is disabled until the text is enough.

## F08 to F11

- **Later** opens upwards from the bottom left corner of the planner. Press a task to place it in the next gap, or drag it onto the planner.
- **Clear** (Space or the button) removes everything except the planner and its own faint button. The planner grows into the room. Pressing again restores what was open.
- **Hide stats** slides the keys out one after another. Both hidden states leave the tab order.
- **Undo** appears at the top centre for 5.2 s after each change, with a plain summary such as `Meal prep, 19:05 to 20:05. 1 other made room`.

| Key | Action |
|---|---|
| Letter, digit, `€` | Write |
| Space | Clear or restore |
| Escape | Close the menu, card, writing surface or widget |
| Alt 1 to 5 | Open a stat |
| Arrows on a block | Move by 5 minutes |
| Shift and arrows on a block | Resize by 5 minutes |
| Enter on a block | Open its card |

Space still presses a focused button.

## F12 Materials

| Role | Value |
|---|---|
| Slab, sunk well | `#1d1e21`, `#121315` |
| Planner track | `#0d0e0f` |
| Text high, normal, muted | `#f3eee6`, `#c0bcb5`, `#9a9790` |
| Main action | `#ece6db` with `#1b1a18` text |
| Now only | `#ff7a3c` |
| Radius | slab 3, button 8, glass card 20 |
| Type | Outfit, 250 to 400. Labels 14, body 15 to 16, stat value 24, sentence 20 |
| Smallest target | 44 px, except short blocks on the planner |

- **Light.** Each raised part has a height. Its shadow falls away from the light and grows with that height, and its nearest edge brightens. Without the pointer for 5 s, the light drifts slowly.
- **Glass** is only for things that float over content: the task card and the menu.
- **Grains.** One field of 40,000 points serves the whole page, so shapes can flow into each other. They part around the pointer. Labels fade in after they settle.

## F13 Motion

Springs, so any change can be interrupted and continues from where it is.

| Motion | Stiffness, damping | 98% settled | Overshoot |
|---|---|---|---|
| Slabs, keys | 190, 23 | about 300 ms | under 1% |
| Widget | 170, 21 | about 290 ms | under 1% |
| Writing surface | 170, 22 | about 325 ms | under 1% |

Reduced motion shows the same end states at once, without drift or bursts. Follow both the system setting and `settings.motion`.

## Verification scenarios

Fixture: the synthetic day in `shared/orbit.js`, 1440 by 900. "Verified" means the reference passed in Chrome with real input. Production is untested because it does not exist yet.

| ID | Steps | Expected | Reference |
|---|---|---|---|
| V01 | Press Week, press Money, close with the keyboard | Planner shrinks, one widget at a time, space and focus return | verified |
| V02 | Hold Goals for 0.7 s, let go | Opens, then closes | verified |
| V03 | Drag the divider far left, double click, Right arrow, drag far right | Slim, 47%, 52%, closed | verified |
| V04 | Drag Meal prep on the ring, then Undo | Same length, 5 minute step, then restored | verified |
| V05 | Column, drag the end of Read past Meal prep | Meal prep moves and keeps its length | verified |
| V06 | Type the Tom example and save. Then `€12.50 lunch` starting with AltGr | No lost character. 21:15 to 21:35. Spending grows by 1250 cents | verified |
| V07 | Space twice, then hide stats | Cleared, restored, keys gone and not focusable | verified |
| V08 | Drag a Later task to the ring, then a block off it | Placed, then in Later | verified |
| V09 | Open Call Mom from the list, 30m, 16:30, Done | Each change applies | verified |
| V10 | Focus Weekly review, Right, Shift Right, Alt 4, Escape | 20:35 to 21:10, Energy opens, closes | verified |

## Conflicts to settle in production

| Topic | Production today | What to do |
|---|---|---|
| Single keys | `n` and `c` open editors, `/` opens the palette | On the home only, typing wins over `n` and `c`. Keep `/` and Ctrl K. **Needs a decision** |
| Making room | Tasks may overlap and are laid out in lanes | Add the rule to `src/services/model.ts` as one atomic edit. Never move calendar events. **Needs a decision** on whether overlaps stay possible |
| Obsidian sync | `change` syncs one task id per edit | Making room edits several tasks, so sync must accept a list. Undo must sync too |
| Undo | Not available | Store the previous values of the touched records, not the whole workspace |
| Past midnight | Overnight tasks are valid | Show them, clipped at midnight. Do not refuse existing ones |
| Currency | USD through `money` in `src/lib/dates.ts` | Use the existing formatter. The euro is only sample data |
| Goals | No progress field | Hide the percentage or derive it from project tasks. **Needs a decision** |
| Energy | No energy data | Show "Not enough data", or leave the key out. Never invent a curve |
| Week, energy and spending modes | Transactions have a date but no hour | Offer focus only, from `sessions` |
| Typeface and icons | Users can pick others | The reference uses Outfit and Lucide. Keep honouring the setting |
| Themes | Violet and others | Add graphite as a theme. Do not change the existing ones |

Demo only in the reference: module links, the fixed clock, and all data. Nothing is saved.
