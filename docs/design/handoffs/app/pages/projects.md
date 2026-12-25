# Projects and goals

Route: new, for example `/projects`. Today: `src/features/tasking/context.tsx`.
Open: [reference/projects.html](../reference/projects.html). Exact boxes, sizes and colours: [measures/projects.md](../measures/projects.md).
Code: `reference/pages/projects.js`, `reference/views/projects.js`.
Shared rules: [DESIGN](../DESIGN.md), [COMPONENTS](../COMPONENTS.md), [STATES](../STATES.md).

Each project is a vessel that fills. Goals show how today's work reaches the year.

![Projects and goals](../screenshots/projects-overview-1440x900.jpg)

Pictures: [Overview](../screenshots/projects-overview-1440x900.jpg), [Opened](../screenshots/projects-opened-1440x900.jpg), [Task sheet](../screenshots/projects-task-sheet-1440x900.jpg), [Year](../screenshots/projects-year-1440x900.jpg), [Goals](../screenshots/projects-goals-1440x900.jpg), [Empty](../screenshots/projects-empty-1440x900.jpg), [Opened 1100 by 720](../screenshots/projects-opened-1100x720.jpg).

## Overview

| ID | Part | Contract |
|---|---|---|
| PR-01 | Vessels | One column per project, equal width. Name, what it is, next step, percent and days left at the foot. Grain height is progress |
| PR-02 | Press one | It opens in .6 s to the full width. The others become spines of 64 px that keep their level |
| PR-03 | Inside, left | Milestones. Filled mark is done. Each opens to its tasks: 720 ms hold to finish, press for the sheet, "Add a step to capture" |
| PR-04 | Inside, right | The goal it serves with its grain, then Notes, Time, Money, History |
| PR-05 | Start the next step | Starts the focus bar with the first open task |
| PR-06 | Finish a task | The level of the vessel rises, the percent counts up |

Inside needs 760 for two columns. Below that the right side goes under the left.

## Year

| ID | Part | Contract |
|---|---|---|
| PR-10 | Roads | One per project, then one per goal. Grain shows how far the work is. Today is an ember line over all |
| PR-11 | Milestones | Points on the road. Drag to another day, arrows 1 day, `Shift` and arrows 7 days. Undo |
| PR-12 | Range | Three months, Half a year, Year. The roads stretch, the points glide |

## Goals

| ID | Part | Contract |
|---|---|---|
| PR-20 | Four columns | This year, This quarter, This month, This week. Links of grain between them |
| PR-21 | Hover or choose a goal | Its chain lights up from year to week, the rest falls to 22% |
| PR-22 | Foot | The chosen one: how far, Split it, Update, and Start now for this week |
| PR-23 | Split it | Adds a smaller step in the next column, linked to this one. Undo |
| PR-24 | Update | Menu: A little further (10%), Done, Start again. Undo |

Keys: left and right walk through projects, Escape closes, Enter opens.

## Data

`projects` (title, goal), `goals` (target date, why), tasks with `project`. Progress is finished tasks of the project divided by all, and it is shown only when there are tasks.

Not in the model: milestones, goals inside goals, goal values, project money. Add them to `src/services/model.ts` and the backend first. **Needs a decision.** Until then build Overview with tasks in one list, Year with goal dates, and hide the rest.
