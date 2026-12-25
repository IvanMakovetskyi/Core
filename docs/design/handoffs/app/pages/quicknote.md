# Quicknote

Route: `/inbox`. Today: `src/app/inbox/page.tsx`, `src/features/quicknote/capture.tsx`, `src/features/quicknote/media.tsx`.
Open: [reference/quicknote.html](../reference/quicknote.html). Exact boxes, sizes and colours: [measures/quicknote.md](../measures/quicknote.md).
Code: `reference/pages/quicknote.js`, `reference/views/quicknote.js`.
Shared rules: [DESIGN](../DESIGN.md), [COMPONENTS](../COMPONENTS.md), [STATES](../STATES.md).

Everything you caught, and four trays to put it in. Sorting should feel like dealing cards.

![Quicknote](../screenshots/quicknote-sort-1440x900.jpg)

Pictures: [Sort](../screenshots/quicknote-sort-1440x900.jpg), [Card hover](../screenshots/quicknote-card-hover-1440x900.jpg), [Drag](../screenshots/quicknote-drag-1440x900.jpg), [Desk](../screenshots/quicknote-desk-1440x900.jpg), [Sorted](../screenshots/quicknote-sorted-1440x900.jpg), [Archive](../screenshots/quicknote-archive-1440x900.jpg), [Empty](../screenshots/quicknote-empty-1440x900.jpg), [Sort 1100 by 720](../screenshots/quicknote-sort-1100x720.jpg).

## Layout

| ID | Part | Contract |
|---|---|---|
| QN-01 | To sort | Inset 2 / 24 / 22, gap 12. First column takes 1.55 parts, each tray 1 |
| QN-02 | Trays | Four wells: Tasks, Notes, Reminders, Expenses. Icon, name and count on top. Grain fills the floor: height .1 + .17 per card of the lower 52% |
| QN-03 | Card | Radius 11, 14 inside. Text 16 px, then source and age. Sorted ones are quieter (`#17181a`) |
| QN-04 | Foot | Quick add on paper, "Sort all as suggested" beside it |

## Features

| ID | Trigger | Result |
|---|---|---|
| QN-10 | Hover or focus a card | It opens in .32 s and shows the suggested kind on paper, edit and archive. The matching tray gets a quiet lighter tone. No sweep, no frame |
| QN-11 | Press the suggestion | The card flies into its tray. Grain rises there, the count goes up, Undo appears: "Note: Fleeting, Design" |
| QN-12 | Drag a card to a tray | CP-30. The tray decides the kind |
| QN-13 | Edit | The text can be changed in its place |
| QN-14 | Archive | Leaves the list. Undo |
| QN-15 | Sort all as suggested | Cards leave one after another. One Undo for all |
| QN-16 | Press a sorted card | Sheet with its fields. "Back to sort" |
| QN-17 | Quick add, or `A` | The desk opens in .6 s: it takes 5 parts, trays shrink to .72. Text is 38 px at weight 250 |
| QN-18 | Write on the desk | The kind follows the words, and its tray lights up. Found parts (time, amount, day) appear as chips. Three fields below show the result |
| QN-19 | Press a tray while writing | Your choice wins over the guess |
| QN-20 | Enter | Saves, flies to the tray, the desk stays open and empty. `Shift Enter` is a new line. Escape closes |
| QN-21 | Attach | Link, image, file, voice |
| QN-22 | Tab Sorted | Grouped by kind, with search. Hover shows "Back to sort" |
| QN-23 | Tab Archive | Search, and take back |

| Words | Kind |
|---|---|
| An amount: `12.50 lunch`, `Paid 23.40` | Expense, with a category guess |
| `remind me`, `every Sunday` | Reminder |
| A day, a time or a verb of doing: `Call the dentist tomorrow at 11` | Task |
| A link, long text, an idea | Note |

## Data

`captures` (Unprocessed, Processed, Archived), `addCapture` in `src/features/operations.ts`. Sorting creates the record through `newTask`, `newNote`, `newRing` or a transaction and marks the capture Processed. `result` keeps the link. `categorize` and `cents` in `ledger.ts` read expenses.

Demo only: voice, image, file. Production already has files and audio in `media.tsx`; keep them.
