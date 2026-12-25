# Components used by the pages

IDs here start with `CP`. The 61 approved components (`B23`, `T21` and so on) keep their own contract in [../components/SPEC.md](../components/SPEC.md). This file adds the parts that all pages share and says where a page changes an approved component.

Build these once, then compose the pages from them.

## Shell

| ID | Part | Contract |
|---|---|---|
| CP-01 | Top bar (H21) | 20 from the sides, 12 from the top, 58 high. Left: 13 page icons, 41 by 48 (33 wide at 1240 and below). The current page unfolds its name in .42 s on `--warm` 13%. Middle: belongs to the page. Right: Write (paper), Find, Clear, each 48 high |
| CP-02 | Tabs of a page | In the middle of the bar. 48 high, 16.5 px, muted until chosen. A strip of grain lies under the chosen one and runs to the next. Keys `1` to `n`. Kept in the address as `?tab=` |
| CP-03 | Clear | Icons, tabs, Write and Find fade in .4 s and the page takes the space (top 78 becomes 14). The Clear button stays. Pressing it again restores everything |
| CP-04 | Write | Opens N25 over the page. Key `N`. On Overview any letter opens it. Escape closes and focus returns |
| CP-05 | Find | Opens G05, 560 by 420, 90 from the top, on `#0a0a0bb8`. `Ctrl K` here. Production also has `/`, keep it. Finds pages, tasks, notes and actions |

Page order: Overview, Quicknote, Tasking, Rings, Calendar, Zettelkasten, Knowledge graph, Drawing, Agent, Projects and goals, Money, Review, Settings.

## Inside a page

| ID | Part | Contract |
|---|---|---|
| CP-10 | Sub-bar | 52 high, 24 from the sides, three columns: left, centre, right. The body starts at 58. Used when a view needs its own switch or actions |
| CP-11 | Row `.a-r` | 52 at least, radius 10. Hover `--warm` 6%, chosen 12%. Its icon grows to 112% on hover |
| CP-12 | Chip `.a-c` | 44 high, radius 10. Rest 7.5%, hover 17%, chosen 20%. `.pr` is the small paper version for the main action inside a card |
| CP-13 | Paper button (B23) | One per view. Grain lies at its lower edge and rises on hover |
| CP-14 | Field `.a-w` | 52 high, `#0d0e0f`, inner ring 11%, focus ring 1.5 px at 70%. Says what to write by example: "12.50 lunch" |
| CP-15 | Line `.ln0` | 48 high, label left, value right, hairline below. Hover moves the label 6 px. Press opens a menu with the values |
| CP-16 | Toggle | 64 by 34, knob 26, travels 30 px in .35 s. Grain fills the side that is on. `role="switch"` |
| CP-17 | Slider (G15) | 46 high, knob 16 by 32 paper, grain as long as the value. Arrows step 2% |

## Floating

| ID | Part | Trigger | Result | Exit |
|---|---|---|---|---|
| CP-20 | Side sheet | Press an item | Smoke, 408 wide (560 wide version), 16 from the right and bottom, top 78. One at a time: another item replaces the content. The page stays usable beside it | Escape, the cross, a press outside. Focus returns |
| CP-21 | Menu (G10, G01) | Press a value, right click an item | 210 wide at least, items 46 high, kept inside the window. Focus goes to the first item | Escape, Tab, outside. Focus returns |
| CP-22 | Undo bar (M30) | Any change that can come back | Bottom centre, 62 high, 560 at most. Says exactly what changed. Paper button Undo. Its grain line shrinks for 7 s and waits while pointed at or focused | Time, Undo, next change |
| CP-23 | Focus bar | Start a timer from any page | Smoke, bottom 20, 62 high, 420 at least. Task, ember time, pause, stop. Ember grain grows with the session | Stop |

## Behaviour that repeats

| ID | Behaviour | Contract |
|---|---|---|
| CP-30 | Drag | Starts after 6 px. The item stays at 25% opacity, a copy with the same look follows, turned 1.2 degrees at 95%. The place under it gets a 1.5 px ring. Dropping elsewhere puts it back. The click that ends a drag does nothing |
| CP-31 | Move by keyboard | Focus an item, `Shift` and arrows move it to the next place. Right click or the menu key offers "Move to" with the same places |
| CP-32 | Hold to finish | Hold a task row. After .14 s a paper line fills its lower edge for .72 s. Then the row turns paper, leaves to the right in .3 s, the list closes up and the count changes. Letting go early runs back. Enter opens the task and Space finishes it at once, so nobody has to hold |
| CP-33 | Send | When something changes its home, grain flies from the old place to the new one, and the count there goes up when it lands |
| CP-34 | Number | A number that changes counts to its new value in .42 s |
| CP-35 | Edit in place | Titles are inputs without a frame. Enter saves, Escape restores, leaving the field saves |
| CP-36 | Point at a diagram | A thin upright line follows and a plain sentence gives the exact value. Arrows do the same when the diagram has focus |
| CP-37 | Undo everywhere | Delete, move, finish, rename, change of a setting. Nothing asks "Are you sure?" when it can be undone. Deleting for good uses M28 |

## Which approved component is used where

| Component | Pages |
|---|---|
| B23 button, S22 switch, H21 bar, N25 capture, G05 find, M30 undo | All |
| R22 day ring, C23 day column, K21 stat key, T21 rows | Overview |
| E21 | Making a task on Overview through Write |
| W21 to W28, D21 to D41 | Overview widgets, Review wall |
| G15 slider, G16 toggle | Tasking, Calendar, Settings |
| G21, G22, M31 | States on every page. See [STATES.md](STATES.md) |

## Changes to approved components

| Component | On these pages |
|---|---|
| T21 rows | On Overview the row does not open. See DS-08a |
| K21 key | No light that follows the pointer. See DS-08c. The picture is always visible at rest and gives way to the number while a widget is open |
| E26, E30 | Not used by the pages. The side sheet (CP-20) opens a task everywhere, so the page stays visible. Keep them only if production needs them |
| M30 | 7 s, as in the task rows, instead of 8 s |
| S22 | Tabs in the bar are the text version, 48 high |

## Suggested production structure

Names are a proposal. Follow the repository where it already has a better place.

| Part | Where |
|---|---|
| Tokens | A `graphite` theme in `src/app/globals.css`, next to the existing themes |
| Grain engine, `<Grain>` elements, area canvas | `src/components/grain/` |
| Shell, tabs, sheet, menu, undo, drag, hold | `src/components/`, replacing `Tabs`, `Modal`, `Select`, `Feedback` in `ui.tsx` one by one |
| Pages | Stay in `src/app/*/page.tsx` and compose features |
| Rules and reads | Stay in `src/services/model.ts`, `src/services/workspace.ts` and `src/features/*` |
