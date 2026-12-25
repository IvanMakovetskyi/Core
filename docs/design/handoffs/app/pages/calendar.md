# Calendar

Route: `/calendar`. Today: `src/app/calendar/page.tsx`, `src/features/calendar/*`.
Open: [reference/calendar.html](../reference/calendar.html). Exact boxes, sizes and colours: [measures/calendar.md](../measures/calendar.md).
Code: `reference/pages/calendar.js`, `reference/views/calendar.js`.
Shared rules: [DESIGN](../DESIGN.md), [COMPONENTS](../COMPONENTS.md), [STATES](../STATES.md).

Week with one open day and six thin ones, a finder for free time, and a tray of lengths you can carry in.

![Calendar](../screenshots/calendar-week-1440x900.jpg)

Pictures: [Week](../screenshots/calendar-week-1440x900.jpg), [Finder](../screenshots/calendar-finder-1440x900.jpg), [Carry](../screenshots/calendar-carry-1440x900.jpg), [Event sheet](../screenshots/calendar-event-sheet-1440x900.jpg), [Month](../screenshots/calendar-month-1440x900.jpg), [Day](../screenshots/calendar-day-1440x900.jpg), [Empty](../screenshots/calendar-empty-1440x900.jpg), [Loading](../screenshots/calendar-loading-1440x900.jpg), [Week 1100 by 720](../screenshots/calendar-week-1100x720.jpg).

## Week

| ID | Part | Contract |
|---|---|---|
| CA-01 | Open day | Takes 7.5 parts, thin days 1. Changes in .6 s when you press a thin day. Time 07:00 to 23:00 |
| CA-02 | Beside it | "Today", planned time, first free time, the usual energy as a curve |
| CA-03 | Thin day | Name, number, blocks without words. Blocks from outside are outlines |
| CA-04 | Blocks | Task `#36373c` to `#27282c`, outside event outline only, own block quiet, deadline a 2 px paper line. The running one has an ember edge. An overlap gets a `#c9674b` ring |

| ID | Trigger | Result |
|---|---|---|
| CA-10 | Drag a block | 15 minutes, with `Shift` 1 minute. Also onto a thin day. Undo names the day, the times and any overlap |
| CA-11 | Drag its lower edge | Length, 15 minutes at least |
| CA-12 | Drag over empty time | New block of that length |
| CA-13 | Press a block | Sheet: starts and length by 5 minutes, day, kind, repeats, reminder, the day as a strip, Start now, Delete. Outside events can only be read |
| CA-14 | Overlap | The sheet says with what, and offers Move it: next free place |

## The line of lengths (Week and Day)

| ID | Part | Contract |
|---|---|---|
| CA-20 | Line | 18 above the bottom, 62 high. "Carry a length into the week", 15m, 30m, 1h, 1h 30m, 2h, then three waiting tasks with their length |
| CA-21 | Start to drag | Every place long enough lights up with grain, in all days. Others stay dark |
| CA-22 | Over a day | A paper block shows the exact place and time where it will land |
| CA-23 | Let go | It lands and the block pulses once. A waiting task leaves the line, the next one comes in |
| CA-24 | Press instead of drag | It takes the best place by the rules of CA-32 |

## Find a time

| ID | Part | Contract |
|---|---|---|
| CA-30 | Panel | Opens on the left in .55 s, 330 wide. The week moves to x 368, nothing is covered |
| CA-31 | Questions | What, length (30m, 1h, 1h 30m, 2h), between which hours (two sliders, quarter hours, 60 minutes apart at least), Keep my best hours, Weekend too |
| CA-32 | Answer | Four places in order: close to 16:30, light day, soon. Free places glow in the week and the first three carry their number |
| CA-33 | Point at an answer | That place brightens. Press: the day opens |
| CA-34 | Book it | Adds it, closes the panel, Undo |

## Month

- CA-40: five or six rows of days, gap 7. Grain fills a day by planned time, 8 hours are full. Deadlines are written in the day. Today is ember, the chosen day has a paper ring.
- CA-41: slab on the right, 372 wide: the chosen day written out, Add, Open the day.
- CA-42: drag an entry from the list onto another day. Double click a day opens it. Arrows walk through days.

## Day

- CA-50: the column on the left to 46%, the same day as a dial on the right (radius .42). Both show the same thing and light together.
- CA-51: drag a block in either. On the dial in 5 minutes.
- CA-52: the centre says Planned, Next and what is still open. Pointing at a part shows that part.
- CA-53: arrows in the head go to the day before and after.
- CA-54: the line of lengths works here too.

At 1240 and below, the text and energy curve beside the open day hide while the finder is open.

Keys: on a block arrows move it (left and right change the day), `Shift` and up or down change its length, Enter opens it. `1` to `3` tabs.

## Data

`events` (`block`, `task`), timed `tasks`, `sessions`. `schedule`, `forDate`, `layout`, `unslotted` in `planner.ts`, `useTaskDrag`, `savePlacement`, `available` in `operations.ts`. Keep the existing focus timer, history and timeline reachable.

Demo only: outside calendar, energy curve, kinds and repeats of events (not in the model), other weeks than the one shown.
