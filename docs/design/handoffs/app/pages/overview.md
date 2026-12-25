# Overview

Route: `/dashboard`. Today: `src/app/dashboard/page.tsx`, `src/features/dashboard/metrics.tsx`, `src/features/dashboard/orbit.tsx`.
Open: [reference/overview.html](../reference/overview.html). Exact boxes, sizes and colours: [measures/overview.md](../measures/overview.md).
Code: `reference/pages/overview.js`.
Shared rules: [DESIGN](../DESIGN.md), [COMPONENTS](../COMPONENTS.md), [STATES](../STATES.md).

The home. Your day is the page, and five small numbers wait at the edge. The planner's rules come from [Fold](../../fold/SPEC.md) F01 to F13. Where this file and Fold differ, this file is newer and wins.

![Overview](../screenshots/overview-rest-1440x900.jpg)

Pictures: [Rest](../screenshots/overview-rest-1440x900.jpg), [Column](../screenshots/overview-column-1440x900.jpg), [Row hover](../screenshots/overview-row-hover-1440x900.jpg), [Task card](../screenshots/overview-task-card-1440x900.jpg), [Money](../screenshots/overview-money-1440x900.jpg), [Week](../screenshots/overview-week-1440x900.jpg), [Goals](../screenshots/overview-goals-1440x900.jpg), [Energy](../screenshots/overview-energy-1440x900.jpg), [Notes](../screenshots/overview-notes-1440x900.jpg), [Write](../screenshots/overview-write-1440x900.jpg), [Find](../screenshots/overview-find-1440x900.jpg), [Clear](../screenshots/overview-clear-1440x900.jpg), [Empty](../screenshots/overview-empty-1440x900.jpg), [Loading](../screenshots/overview-loading-1440x900.jpg), [Error](../screenshots/overview-error-1440x900.jpg), [Rest 1100 by 720](../screenshots/overview-rest-1100x720.jpg), [Money 1100 by 720](../screenshots/overview-money-1100x720.jpg), [Rest 1920 by 1080](../screenshots/overview-rest-1920x1080.jpg).

## Layout

| ID | Part | Contract |
|---|---|---|
| OV-01 | Day slab | From x 24, y 82 to the rail, 20 above the bottom, radius 16. Holds the switch Circle / Column at the top left, the planner, the Next list and Later |
| OV-02 | Stat rail | 164 wide, 120 below 1300, 98 while a stat is open. Five keys of equal height, gap 10, radius 13 |
| OV-03 | Open stat | Between day and rail, gap 14. The day keeps 47% (310 at least), the panel gets the rest (414 at least) |
| OV-04 | Next list | Only while the day slab is wider than 860. Then ring and list share it from 47.5%. Up to five rows |
| OV-05 | Days | Seven days in the middle of the bar, 46 by 54 each. Dust under a day shows how full it is. Today is ember |

## Features

| ID | Trigger | Result |
|---|---|---|
| OV-10 | Switch Circle to Column | The same blocks unroll. 3,400 grains, .95 s. No cross-fade |
| OV-11 | Drag a block, or its end | 5 minute steps. Later tasks make room. Undo names both: "Read, 17:50 to 18:35. 1 other made room" |
| OV-12 | Press a gap | A block of 30 minutes appears. Keep dragging to set its end. It opens for writing |
| OV-13 | Hover or focus a row in Next | The row keeps 56 px. Title rises 9 px, one line of detail fades in, the time gives way to Change time, Later and Delete. The same task lights on the planner. Nothing else moves |
| OV-14 | Hold a row | CP-32. It lands in "4 finished" |
| OV-15 | Press Change time, or a block | Task sheet: title, start, length, Done, Later, Delete |
| OV-16 | Right click a block or a row | Open, Ten minutes later, To Later, Delete |
| OV-17 | Press Later | A list of tasks without a time. Press one: it takes the next gap that fits. Drag one onto the planner: it lands there |
| OV-18 | Press another day | That day's sheet with its tasks |
| OV-19 | Press a stat key | The panel grows from the rail in .56 s while the day narrows and the rail shrinks. The key gets a paper line. Its picture fades out, its number moves to the middle |
| OV-20 | Press the same key, the cross or Escape | Closes the same way. Focus returns to the key |
| OV-21 | Hold a key 420 ms | Peek. Letting go closes it |
| OV-22 | Press another key | The panel stays. Its content changes, grains flow from one diagram to the next |
| OV-23 | Drag the divider | Live. Under 330 the planner becomes slim (310). Within 260 of the far side the panel closes. Double click returns to 47%. Arrows step 5% |
| OV-24 | Expand | The panel takes the space, the planner becomes the slim column |
| OV-25 | Arrow in the panel | Opens the page the stat comes from |
| OV-26 | Type any letter except `N` | Writing opens with that letter. While you write, a clock shows where it lands. `call Ola at 19:30 for 15m` becomes a task at that time |
| OV-27 | Space, or Clear | Everything except the day fades |
| OV-28 | Hide stats | The rail leaves and the day takes the space |

| Stat | Value at rest | Views | Opens |
|---|---|---|---|
| Money | Left this month | Day by day (W21), The pace (D21), One limit (D41) | Money |
| Week | Best hour | Best hours (W22), Focus timer (W26), Habits (W27) | Review |
| Goals | Closest goal | How far (D24), Balance (D27), The year (D30) | Projects |
| Energy | Next peak | Today (D25), Sleep (W28), Ahead or behind (D39) | Review |
| Notes | Unsorted | To sort (W25), Subjects (D40) | Quicknote |

## Microinteractions

- The key under the pointer is one step lighter. Its picture turns into the next useful fact (K21). No light runs over the neighbours.
- The centre of the ring shows the running task in grain letters. Hovering a block changes it to that block.
- The current hour is an ember hand on the ring and an ember line in the column.
- A saved task flies from the writing surface to its place on the planner.

Keys: `Alt 1` to `Alt 5` stats, `Space` clear, `Escape` close the top layer, arrows on a block 5 minutes, `Shift` and arrows its length.

## Data

| Shown | From |
|---|---|
| Blocks | `timedTasks`, `schedule`, `layout` in `src/features/calendar/planner.ts`; edits through `savePlacement` in `src/features/calendar/use-task-drag.ts` |
| Next | Open tasks of the day in order of start |
| Later | `unslotted` in `planner.ts` |
| Money | `transactions` and `budgets`, through `totals` in `src/features/finance/ledger.ts` |
| Best hours, focus timer | `sessions`, `timer` |
| Habits, sleep | `habits` |
| Notes | `captures` with state Unprocessed |

Demo only: the energy curve, goal percentages. Without data the key says "Not measured" or "No goals".
