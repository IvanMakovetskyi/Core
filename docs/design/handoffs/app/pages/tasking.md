# Tasking

Route: `/tasks`. Today: `src/app/tasks/page.tsx`, `src/features/tasking/*`.
Open: [reference/tasking.html](../reference/tasking.html). Exact boxes, sizes and colours: [measures/tasking.md](../measures/tasking.md).
Code: `reference/pages/tasking.js`, `reference/views/tasking.js`.
Shared rules: [DESIGN](../DESIGN.md), [COMPONENTS](../COMPONENTS.md), [STATES](../STATES.md).

Four ways to look at the same tasks: today, what matters, the week, the stages. A change in one is there in all.

![Tasking](../screenshots/tasking-overview-1440x900.jpg)

Pictures: [Overview](../screenshots/tasking-overview-1440x900.jpg), [Hold](../screenshots/tasking-hold-1440x900.jpg), [Task sheet](../screenshots/tasking-task-sheet-1440x900.jpg), [Priorities](../screenshots/tasking-priorities-1440x900.jpg), [Focus timer](../screenshots/tasking-focus-timer-1440x900.jpg), [Week](../screenshots/tasking-week-1440x900.jpg), [Board](../screenshots/tasking-board-1440x900.jpg), [Board drag](../screenshots/tasking-board-drag-1440x900.jpg), [Empty](../screenshots/tasking-empty-1440x900.jpg), [Priorities 1100 by 720](../screenshots/tasking-priorities-1100x720.jpg).

## Overview

| ID | Part | Contract |
|---|---|---|
| TK-01 | Grid | 1.25 to 1 columns, gap 12. Left the day over the full height, right week, plane and stages (1 / 1 / 118 px) |
| TK-02 | Today | "4 left today" and "3h 35m of work, and 3h 35m free until the evening." Rows 62 high: mark, title with project and parts, length as grain, minutes |
| TK-03 | Add line | At the bottom of the slab. `call the bank 10m` makes a task of 10 minutes for today |
| TK-04 | This week | Seven vessels, 8 hours are full. Press a day: the Week tab opens |
| TK-05 | What matters most | Small plane. Hover a point: its name. Press: Priorities |
| TK-06 | Stages | Five counts with dust. Press: the Board |

## Priorities

| ID | Part | Contract |
|---|---|---|
| TK-10 | Plane | Up is important, right is urgent. Corners: Plan it, Do now, Let go, Hand over. Cards push each other apart and never overlap |
| TK-11 | Best next | Side slab, 336 wide, 290 at 1240 and below. Six tasks in order, and one sentence why the first one is first |
| TK-12 | Order | `importance × 1.15 + urgency`, minus 1 if the task waits for another |
| TK-13 | Drag a card | Changes importance and urgency. The list reorders by gliding |
| TK-14 | Start it / Put on a day | Starts the focus bar, or opens a menu with days |
| TK-15 | Project filter | In the sub-bar, All and each project. The others leave, the rest keeps its place |

## Week

| ID | Part | Contract |
|---|---|---|
| TK-20 | Seven wells | Grain height is the planned time. A dashed line marks 6 hours. Over 6 hours the time turns `#e79a83` |
| TK-21 | Shelf | 180 high: tasks without a day |
| TK-22 | Drag | From the shelf to a day, between days, back to the shelf. The vessel fills while you hold the card over it |
| TK-23 | Spread them out | Gives every task on the shelf the lightest day before its deadline. One Undo |

## Board

| ID | Part | Contract |
|---|---|---|
| TK-30 | Five stages | Backlog, Planned, Doing, Waiting, Done. Name, total time, and dust as wide as the time |
| TK-31 | Card | Title, grain for time done, project, length. Waiting cards are quieter and say "waits", done ones "took 12m" |
| TK-32 | Move | Drag, `Shift` and arrows, or right click, Move to. The whole column gets the ring |
| TK-33 | Add | Under each column. Types in place, Enter saves and stays |

## Task sheet and timer

| ID | Part | Contract |
|---|---|---|
| TK-40 | Head | Project, title (edit in place), Focus on paper, Done, more (Make a copy, Turn into a note, Delete) |
| TK-41 | Lines | When, Stage, Project, Repeats. Each opens a menu |
| TK-42 | Length | Slider 5 to 240 minutes in steps of 5, with the time used so far |
| TK-43 | Waits for | Another task. A blocked task says so everywhere |
| TK-44 | Parts | Checks in place, add with Enter. "Split it for me" is demo only |
| TK-45 | Focus | Closes the sheet and starts CP-23 |

Microinteractions: hold a row to finish (CP-32) with the grain of its length running along. The number in the title counts down. A finished row comes back at the end of the list, quiet, with a tick. Vessels move their surface slowly and rise when something lands.

Keys: `1` to `4` tabs. On a row Enter opens and Space finishes. On the plane arrows move a card by 5%.

## Data

`tasks`: `status`, `important`, `urgency`, `estimate`, `scheduled`, `deadline`, `dependencies`, `subtasks`. Rules `priorities`, `quadrant`, `blocked`, `minutes`, `available` in `src/features/operations.ts`.

| Design | Production |
|---|---|
| Stages | `states` has Inbox, Next, Scheduled, Waiting, Later, Completed. Show Later and Inbox as Backlog, Scheduled as Planned, Next as Doing, or decide a new mapping. **Needs a decision** |
| Free position on the plane | Only `important` (yes or no) and `urgency` (three values) exist. Dropping sets the quarter. Keep the exact spot only if two number fields are added |
| Existing tabs Archive, Statistics, Timeline | Not redesigned. Keep them reachable. Do not remove |
