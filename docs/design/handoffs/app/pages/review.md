# Review

Route: `/review`. Today: `src/app/review/page.tsx`, `src/features/review/*`.
Open: [reference/review.html](../reference/review.html). Exact boxes, sizes and colours: [measures/review.md](../measures/review.md).
Code: `reference/pages/review.js`, `reference/views/review.js`.
Shared rules: [DESIGN](../DESIGN.md), [COMPONENTS](../COMPONENTS.md), [STATES](../STATES.md).

Compare two weeks, ask one question, and close the week in eight minutes.

![Review](../screenshots/review-stats-1440x900.jpg)

Pictures: [Stats](../screenshots/review-stats-1440x900.jpg), [Ask](../screenshots/review-ask-1440x900.jpg), [Sunday look](../screenshots/review-sunday-look-1440x900.jpg), [Sunday close](../screenshots/review-sunday-close-1440x900.jpg), [Sunday keep](../screenshots/review-sunday-keep-1440x900.jpg), [Sunday choose](../screenshots/review-sunday-choose-1440x900.jpg), [Sunday plan](../screenshots/review-sunday-plan-1440x900.jpg), [Wall](../screenshots/review-wall-1440x900.jpg), [Wall large](../screenshots/review-wall-large-1440x900.jpg), [Empty](../screenshots/review-empty-1440x900.jpg).

## Stats

| ID | Part | Contract |
|---|---|---|
| RV-01 | Measures | 370 wide: Focus, Finished tasks, Sleep, Spent, New notes, Pages read. Value, before, change, grain |
| RV-02 | Mirror | This week up, last week down, 8,600 grains. One sentence names the biggest change |
| RV-03 | Point at a day | Both values of that day |
| RV-04 | Last week / Usual week | What to compare with. How many weeks make a usual week is open. Eight is the proposal |
| RV-05 | Ask it | A bar of 72 px at the foot. Press: it rises over the page in .6 s |
| RV-06 | The sentence | "How does focus change by hour over four weeks?" Three underlined words open menus. The diagram flows into the new answer |
| RV-07 | Answer | One sentence with the finding. Keep on the dashboard |

A change is only good or bad to the person. No green and red, no arrows with a mood.

## Sunday

| ID | Step | Contract |
|---|---|---|
| RV-10 | Progress | Five parts of grain: Look, Close, Keep, Choose, Plan. Any can be pressed |
| RV-11 | Look | The week in one sentence and seven bars |
| RV-12 | Close | What stayed open: Next week, Later or Let go. The choice stays visible and can be changed. Let go strikes the row through at 40% |
| RV-13 | Keep | One thing worth keeping. It becomes a note |
| RV-14 | Choose | Three things at most. A fourth press changes nothing and says "Three is enough. Take one away first." |
| RV-15 | Plan | Seven days with what is fixed. Drag the chosen ones in, use the menu, or let "Find the empty days" do it. Start over |
| RV-16 | Finish | The button says "Begin the week". Then: "Review saved. See you on Sunday." The plan is in Tasking |

Back and Go on at the foot, Enter goes on. Nothing is lost when you leave in the middle.

## Wall

- RV-20: five approved diagrams per set: Time, Energy, Money, Mind. One is larger.
- RV-21: press the name to enlarge it over the wall. Escape brings the wall back. The diagram keeps running.

| Set | Diagrams |
|---|---|
| Time | Hours of the week D23, Pace of the month D21, One day D26, Energy by hour D25, The year so far D30 |
| Others | See `SETS` in `reference/views/review.js` |

## Data

`sessions`, `tasks.done`, `habits.sleep`, `transactions`, `notes`, `reviews`, `decisions`. `statistics` in `src/features/tasking/statistics.ts`, `usePeriod`. Keep Habits, Radar and Decisions reachable.

Pages read and energy are not recorded. Leave them out. A week without data shows no change, not -100%.
