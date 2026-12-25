# Checks

"Verified" is about the reference, tested in Chrome with real mouse and keyboard input on 23 December 2026. Production is untested because it does not exist.

Fixture for production: synthetic data like `reference/shared/data.js`, clock fixed at 22 December 2026, 14:20. Never real records.

## For every page

| ID | Check | Expected | Reference |
|---|---|---|---|
| C-01 | Open each tab at 1440 by 900 | No error, matches the screenshot | verified, 34 tabs |
| C-02 | 1100 by 720 and 1920 by 1080 | Nothing cut, nothing on top of something else | verified, 34 tabs in both sizes. At 1100 some task and note titles end with an ellipsis |
| C-03 | Reduced motion | Same end states, nothing moves by itself | verified, 34 tabs |
| C-04 | `empty`, `loading`, `error` | Texts from STATES.md. The bar still works | verified |
| C-05 | Press every visible control once | Something true happens, no error | verified, 585 presses. Overview, Quicknote, Tasking and Review again after the last fixes |
| C-06 | Keyboard only | Every action is reachable, focus is visible and returns | verified for sheets, menus, tabs and the actions below. Full screen reader test not done |
| C-07 | Change something, press Undo | Exactly the old state | verified on the flows below |
| C-08 | Drag with 4x CPU slowdown | Follows the pointer | not tested |

## Grain

| ID | Check | Expected |
|---|---|---|
| C-G1 | Resize a panel | No blink, no empty frame |
| C-G2 | Scroll or tab a diagram out of view | It stops drawing |
| C-G3 | Watch a page for 10 s | One animation loop. Under 8 ms of script per frame on a normal laptop. This is a target, it was not measured |
| C-G4 | Change a value | Grains flow to the new shape. They do not fade and start again |
| C-G5 | Read text over grain | Always readable |

## The three corrections

| ID | Steps | Expected | Reference |
|---|---|---|---|
| C-10 | Overview: move slowly over all rows in Next | Rows stay 56 px and in place. Details and actions appear inside | verified, frame by frame |
| C-11 | Overview: press Money, Week, Money | One smooth movement of .56 s, no jump, no blink | verified, frame by frame |
| C-12 | Overview: move over the five stat keys | One key lighter at a time, neighbours unchanged | verified, frame by frame |
| C-13 | Quicknote: move over the cards | The suggested tray gets a quiet tone, nothing sweeps | verified |

## Flows

| ID | Page | Steps | Expected | Reference |
|---|---|---|---|---|
| C-20 | Overview | Drag Read on the ring, 50 minutes later | "17:50 to 18:35. 1 other made room" | verified |
| C-21 | Overview | Press two gaps | Two blocks | verified |
| C-22 | Overview | Type `gym at 21:15 for 20m`, save | "Gym, 21:15 to 21:35", on the planner | verified |
| C-23 | Overview | Column: drag, Undo | 17:55, then 17:00 again | verified |
| C-24 | Overview | Hold a row | Finished goes from 4 to 5 | verified |
| C-25 | Overview | Divider, then Space | The day grows to the whole width | verified |
| C-30 | Quicknote | Drag a card to Notes, Undo | 1, then 0 | verified |
| C-31 | Quicknote | Quick add an expense, then a note | The kind follows the words, the desk stays open | verified |
| C-40 | Tasking | Hold a row, Undo | "3 left today", then "4 left today" | verified |
| C-41 | Tasking | Drag from the shelf to Friday | "Fri", vessel rises | verified |
| C-42 | Tasking | Drag to Doing | Card and dust change | verified |
| C-43 | Tasking | Drag on the plane | The order follows | verified |
| C-50 | Rings | Press the ring, write Water, Enter | A point at that time | verified |
| C-51 | Rings | Drag Call Mom | "Today 16:30" | verified |
| C-52 | Rings | Press a lane | It opens in place | verified |
| C-60 | Calendar | Carry one hour to Thursday | Lands at 16:00. Undo names it | verified |
| C-61 | Calendar | Carry a waiting task | It leaves the line, the next one comes | verified |
| C-62 | Calendar | Find a time, choose, Book it | On Saturday 16:30, panel closed | verified |
| C-63 | Calendar | Drag a block to a thin day | Moves, and names the overlap | verified |
| C-64 | Calendar | Double click a day in Month | That day opens | verified |
| C-65 | Calendar | Drag on the dial | Column follows | verified |
| C-70 | Zettelkasten | Follow a link | Trail with two pages and one line of grain | verified |
| C-71 | Zettelkasten | Drag a note to Library | It is there | verified |
| C-72 | Knowledge graph | Open a note, Escape | Opens, then closes | verified |
| C-73 | Drawing | Draw a line, Undo, box | Kept, removed, kept | verified |
| C-74 | Drawing | Copy for AI | PNG in the clipboard, card shows it | verified, card and image |
| C-80 | Agent | Press "Plan the afternoon" | An answer and a change to confirm. Nothing changed yet | verified |
| C-81 | Projects | Open, Right arrow, Escape | core, Agent, closed | verified |
| C-82 | Money | Write `12.50 lunch` | €180 becomes €168 | verified |
| C-83 | Money | Pull the Groceries line | The amount and what can be saved follow | verified |
| C-84 | Money | Drag Groceries onto Eating out | "Groceries lends eating out €20" | verified |
| C-85 | Money | Picked time | "June to November: €6,312" | verified |
| C-86 | Review | Ask it, Escape | Rises over the page, then 72 px again | verified |
| C-87 | Review | Go on four times | Seven days with the chosen things to place | verified |
| C-88 | Settings | Words: change motion | Scene and controls follow | verified |

## Known limits of the reference

- Nothing is saved. A reload brings the example back.
- Some waiting tasks in Calendar and neighbour texts in Zettelkasten end with an ellipsis at 1440. That is meant.
- Short blocks in the time grid are lower than 44 px. The sheet and the keyboard cover them.
- Only Chrome on Windows was tested. No touch, no Safari, no Firefox.
- Frame times were filmed on one computer. Longest frame while opening a stat 136 ms while recording, 4 of 119 over 34 ms.
