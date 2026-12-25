# ORBIT pages, round two

Exploration, not approved yet. Open `index.html` through a server that serves `docs/design` (the project's `design` entry, port 4412). Round one is in `../orbit-app/`.

URLs: `page.html?v=1` is reference 6, `?v=2` is reference 7. Add `&tab=2` for a tab and `&still` for reduced motion.

## Overview

`overview.html` (OV1) is the approved Fold layout made of the approved components: R22 ring, C23 column, T21 rows, K21 keys, W21, W22, W25 to W28, diagrams D21, D24, D25, D27, D30, D39 to D41, N25 capture, B23 buttons, and the bar and undo in the style of H21 and M30. The approved files in `docs/design/handoffs/` are unchanged.

Different from Fold: the ring is the lighter R22, the slim planner is a 310 px column instead of 122, another day opens as a side sheet, and the money follows the example month of the Money page.

## References

| ID | Name | Tabs | Idea |
|---|---|---|---|
| QN6 | Trays that step aside | To sort, Sorted, Archive | Four trays for sorting. Press Quick add and they slide to the edge, become the types to choose from, and the middle turns into a writing desk. |
| QN7 | Many at once | To sort, Sorted, Archive | The unsorted things lie on a table above four drawers. Quick add turns the table into a sheet of lines: every line is its own thing and shows where it will land while you write. |
| TK6 | Overview and three rooms | Overview, Priorities, Week, Board | A new overview shows today, the week, what matters and every stage at once. Each part opens its own full view: priorities, week or board. |
| TK7 | One set of cards | Overview, Priorities, Week, Board | There is only one set of cards. Change the view and they walk to their new places, from the overview to priorities, week and board, so you never lose sight of a task. |
| RG6 | Ring and distance | Today, Repeating | Today is the ring of the next 24 hours. Repeating puts everything that comes back on one line, near things large and far things small, with every later time as a small mark. |
| RG7 | The ring unrolls | Today, Repeating | Both tabs are one field of grain. Today is a ring you can click to place something, Repeating unrolls it into a lane for each habit with its marks for the next weeks. |
| CA6 | Week with a finder | Week, Month, Day | The wide day and thin strips stay. Find a time slides in from the left, the free places start to glow in every day, and the three best ones carry a number. |
| CA7 | Carry the time | Week, Month, Day | All hours of the week stay open, and the day you choose grows. To find time, pick up a length or a waiting task: every place it fits lights up and it snaps into the nearest one. |
| ZK6 | Folders and a trail | Folders, Trail | The folder tree holds everything, the page sits in the middle. Follow a link and the sidebar makes room: the next note opens beside the last one, older ones fold to spines. |
| ZK7 | One long path | Path, All notes | Folder, list, note, next note. Every step opens to the right and everything behind it folds, so the way back is always on screen, folders included. |
| KG6 | Map, then map and page | Map, Missing links | The whole field is the start. Choose a note and the map slides aside and moves to it, while the page opens on the right. The map keeps following what you read. |
| KG7 | The note gathers its own | By subject, By time, By size | Opening a note rearranges the field itself: what points here comes to the left, what it leads to goes to the right, and the rest rests at the edge. |
| DR6 | Draw, copy, paste | Draw, Library, In a note | The canvas is empty except for the drawing. Tools open in a wheel at the pen, and one button puts a clean white image on the clipboard for any AI. |
| DR7 | Sketch beside its brief | For the AI, In a note, Only the drawing | What you draw and what the AI will get are on screen together. The words under the picture write themselves from the shapes, and saved sketches wait in a strip on the left. |
| AG6 | Presence and flow | General, Automations | General is almost empty: a field that answers, what it may see, and the change itself before you agree. Automations is the drawing of what flows without you. |
| AG7 | One field, two uses | Talk, Automations | In Talk the field sits beside the conversation and moves while it thinks. In Automations the same grains spread over the day, one lane for each thing that runs. |
| PR6 | All, one, year, goals | Overview, Year, Goals | The overview is the row of projects. Open brings one project, led by its road: choose a stretch and everything below belongs to it. The year and the goals are their own tabs. |
| PR7 | Opens where it stands | Overview, Year, Goals | No page change. The project you press takes the space, the others stay as spines beside it, and its tasks hang along the road from top to bottom. |
| MO6 | Pace and four rooms | Overview, Limits, Book, In and out, Statistics | The overview answers one question. Limits, the book, the river and the statistics each have their own tab and read the same payments. |
| MO7 | The line and its payments | Overview, Limits, Book, In and out, Statistics | The pace stands beside the payments that made it: point at a day and its rows light up. Limits hand out one salary bar, statistics are streams over a range you pull. |
| RV6 | Stats, Sunday, wall | Stats, Sunday, Wall | Two weeks face to face, and the question waits underneath: press it and it rises over the whole page. Sunday keeps its five calm steps, the last one now plans the next week. |
| RV7 | One sentence, one split Sunday | Stats, Sunday, Wall | Asking and comparing become one sentence. Sunday shows the past week and the next one together, and the wall is arranged by you. |
| SE6 | General, then two finer ways | General, Look, In words | General is the quiet list you know. Look has the live screen in the middle, In words reads the rest aloud. All three are the same settings, so a change in one is a change in all. |
| SE7 | The answer beside it | Settings | Every group has a preview that shows what the setting does, not only how it looks. Switch the same group between controls and a sentence. |

## What is real and what is an example

- Works inside a reference: dragging, typing, drawing, menus, undo, filters, CSV export, SVG export, the image for an AI on the clipboard.
- Forgotten on reload: every change. Nothing is saved, and pages do not share changes with each other.
- Not connected: Telegram, Obsidian, any bank, any AI model, voice, calendar accounts. Answers from the agent are written examples.
- All data is made up. The clock stands at Tuesday 22 December 2026, 14:20.

## Checked

Chrome, against these files:

- All 70 tabs at 1440, 1100 and 1920 wide and with reduced motion: no script errors, no sideways scrolling.
- About 1,170 automatic presses on buttons in all tabs. One error was found on the overview and fixed.
- Gestures with a real pointer: planner drag, resize of the divider, hold to finish, undo, write and land on the planner, week and board, plan next week, wall, limits, range, milestone, pen.

Known: at 720 px of height the picture in DR7 is cut and short calendar blocks lose their second line. Below 1080 px of width nothing is designed. Production code was not touched, so typecheck, lint, build and tests were not run.
