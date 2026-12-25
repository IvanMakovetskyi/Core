# Rings

Route: `/reminders`. Today: `src/app/reminders/page.tsx`, `src/features/schedule/*`.
Open: [reference/rings.html](../reference/rings.html). Exact boxes, sizes and colours: [measures/rings.md](../measures/rings.md).
Code: `reference/pages/rings.js`, `reference/views/rings.js`.
Shared rules: [DESIGN](../DESIGN.md), [COMPONENTS](../COMPONENTS.md), [STATES](../STATES.md).

The next 24 hours as one ring of sound. A louder reminder makes a bigger wave.

![Rings](../screenshots/rings-today-1440x900.jpg)

Pictures: [Today](../screenshots/rings-today-1440x900.jpg), [Place](../screenshots/rings-place-1440x900.jpg), [Reminder sheet](../screenshots/rings-reminder-sheet-1440x900.jpg), [New](../screenshots/rings-new-1440x900.jpg), [Repeating](../screenshots/rings-repeating-1440x900.jpg), [Lane open](../screenshots/rings-lane-open-1440x900.jpg), [Empty](../screenshots/rings-empty-1440x900.jpg), [Error](../screenshots/rings-error-1440x900.jpg).

## Today

| ID | Part | Contract |
|---|---|---|
| RG-01 | Ring | Radius .44 of the smaller of 62% width and height minus 60. Midnight on top, clockwise. Now is ember |
| RG-02 | Reminder | A bright point, 48 px target, with name and time outside the ring. The next one has the largest cloud |
| RG-03 | Quiet time | 22:30 to 07:00 is dimmer and wider |
| RG-04 | Centre | 340 wide. The next reminder, time left at 78 px, when and how loud, then Done, Snooze, Edit |

| ID | Trigger | Result |
|---|---|---|
| RG-10 | Point at the ring | A small label with the time, in 5 minute steps |
| RG-11 | Press an empty place | The centre asks "Remind me to". Enter or Set it saves. Escape leaves |
| RG-12 | Drag a point | Moves in 5 minutes. The centre shows the new time. Undo |
| RG-13 | Hover a point | The centre shows that reminder |
| RG-14 | Press a point | Its sheet |
| RG-15 | Done | One time: leaves the ring. Repeating: moves to its next date, the wave falls and rises there |
| RG-16 | Snooze | Menu: 10 minutes, 1 hour, this evening, tomorrow |

## Repeating

| ID | Part | Contract |
|---|---|---|
| RG-20 | Lane | 74 high: name and rhythm (270), 28 days, kept count (150). A cloud for each time it rings, today in ember |
| RG-21 | Press a lane | Opens in place in .45 s: time by 15 minutes, days, loudness, Done, Delete. One open at a time |
| RG-22 | Kept | "11 of 14 kept" counts answered against sent |

## New reminder and sheet

- RG-30: one field that reads words: `Remind me to stretch at 16:30 every day`, `in 2h`, `tomorrow`. What, When and Again fill in while you type and can be changed below.
- RG-31: the sheet has Done, Snooze, Delete, How often (Once, day, week, month, year), days, How loud and the last answers.

| How loud | Means |
|---|---|
| Silent | A light on the ring |
| Browser | A soft sound here |
| Telegram too | A message if not answered in five minutes |
| Until answered | Again every ten minutes |

The wave in the sheet grows with each step, and so does the cloud on the ring.

Keys: arrows on a point 5 minutes, Enter opens it, `1` and `2` tabs.

## Data

`reminders`: `at`, `anchor`, `repeat` (Once, Daily, Weekdays, Weekly, Monthly), `condition`. `eligible`, `respond` in `src/features/operations.ts`. Telegram delivery exists in the worker.

Not in the model today: loudness, yearly repeat, chosen weekdays, the answered count. Add fields first, or hide those controls. Never show a kept count that is not recorded.
