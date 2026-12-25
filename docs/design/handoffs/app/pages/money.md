# Money

Route: `/finance`. Today: `src/app/finance/page.tsx`, `src/features/finance/*`.
Open: [reference/money.html](../reference/money.html). Exact boxes, sizes and colours: [measures/money.md](../measures/money.md).
Code: `reference/pages/money.js`, `reference/views/money.js`.
Shared rules: [DESIGN](../DESIGN.md), [COMPONENTS](../COMPONENTS.md), [STATES](../STATES.md).

One number first: what is left. Then the curve that explains it, and the list behind it.

![Money](../screenshots/money-overview-1440x900.jpg)

Pictures: [Overview](../screenshots/money-overview-1440x900.jpg), [Day hover](../screenshots/money-day-hover-1440x900.jpg), [Limits](../screenshots/money-limits-1440x900.jpg), [Limits pull](../screenshots/money-limits-pull-1440x900.jpg), [Book](../screenshots/money-book-1440x900.jpg), [In and out](../screenshots/money-in-and-out-1440x900.jpg), [Statistics](../screenshots/money-statistics-1440x900.jpg), [Statistics picked](../screenshots/money-statistics-picked-1440x900.jpg), [Empty](../screenshots/money-empty-1440x900.jpg), [Loading](../screenshots/money-loading-1440x900.jpg), [Error](../screenshots/money-error-1440x900.jpg), [Overview 1100 by 720](../screenshots/money-overview-1100x720.jpg), [Overview 1920 by 1080](../screenshots/money-overview-1920x1080.jpg).

## Overview

| ID | Part | Contract |
|---|---|---|
| MO-01 | Number | 72 px, weight 200. Below it: "left of €1,200. At this pace it ends €108 over." |
| MO-02 | Curve | 8,200 grains. The past is a line with sand under it, the future a cone of dust as wide as the uncertainty. A thin line is the limit, today is ember |
| MO-03 | Categories | Four, with what is left. Press one: the curve and the list show only it. Again: all |
| MO-04 | List | Slab, 452 wide. Write a payment on top, days below |
| MO-10 | Point at a day | An upright line, and that day's payments light up in the list, which scrolls there |
| MO-11 | Point at a payment | Its day lights in the curve |
| MO-12 | Write `12.50 lunch` | Amount, name, category guess. The number counts down, the curve bends, the row rises in. Undo |
| MO-13 | Press a payment | Menu: change category, open in the book, remove |

## Limits

| ID | Part | Contract |
|---|---|---|
| MO-20 | Vessels | Four categories and Savings (1.25 wide). Grain is spent. The paper line is the limit. €500 is 82% of the height |
| MO-21 | Pull the line | Steps of €5. The amount, "left" and the foot follow live. Arrows €5, Page Up and Down €50 |
| MO-22 | Drag a name onto another vessel | Lends €20 of its limit. "Groceries lends Eating out €20" |
| MO-23 | Over the limit | The part above the line and the words turn `#e08a6e` |
| MO-24 | Foot | What can be saved with these limits. Back to before |
| MO-25 | December / January | The next month starts with the same limits |

## Book

- MO-30: columns 86, rest, 170, 120, 130, 48. Press a head to sort. The total follows the filter.
- MO-31: All, Out, In, Repeats, and search. Rows glide.
- MO-32: the category is a chip with a menu. Name and amount can be edited in place.
- MO-33: Import CSV opens the existing importer. Export saves `december.csv` with what the filter shows.

## In and out

- MO-40: a river of 12,500 grains. Incomes on the left, five ends on the right. The width is the amount.
- MO-41: point at an end or a branch: it brightens and the slab (270) explains it. "Move €500 to savings" is an offer, with Undo.

## Statistics

- MO-50: four streams over months, 11,000 grains. Point: the month and all four values.
- MO-51: This month, Picked time, In general. The brush below (72 high) has two handles and can be moved as a whole.
- MO-52: As shares shows each month as 100%.
- MO-53: press a category to see it alone. It moves to the base line, so it can be compared.
- MO-54: names stand at the end of their stream, not in a legend.

Keys: `1` to `5` tabs, arrows on the curve walk through days.

## Data

`transactions` in integer cents, `budgets`, `rules`. `totals`, `categorize`, `cents`, `fingerprint`, `preview` in `ledger.ts`, `Importer`. Forecast: spent so far, plus the daily average without repeating payments for the days left, plus repeating payments still to come.

- Currency: use `money` in `src/lib/dates.ts`. The euro is only sample data.
- Savings goal, account ("Card", "Bank") and lending between limits do not exist in the model. Lending can be two edits of `budgets` in one step.
- Demo only: import file, "no bank connected".
