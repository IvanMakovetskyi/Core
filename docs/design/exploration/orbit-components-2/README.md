# ORBIT components, round two (explore stage)

The user's picks from `../orbit-components` combined, following their note for each part. The style is 19 Fold
(`../../handoffs/fold/SPEC.md`). Nothing here is approved until the user picks it.

Open: run the `design` entry of `.claude/launch.json`, then http://localhost:4412/exploration/orbit-components-2/index.html

| Page | IDs | What the user asked for | Where it is |
|---|---|---|---|
| Buttons | B21 to B25 | Grained, unfolding icons, hold to delete, smoke, keycap click, lamp for timers, working state everywhere | Every family has all of them |
| Switches | S21 to S25 | Grain mark for text, glyphs for icons, size when always visible, roller for a few | Every family has all four |
| Stat keys | K21 to K25 | Level inside, small grain pictures, grain numbers with more info, info in grain on hover | K22, K21, K23, all |
| Widgets | W21 to W30 | Smoke, bare until touched, better scrub, one line when small, info on hover | All; point to read, click to hold, arrows by keyboard |
| Grain diagrams | D21 to D44 | Keep the picked ones, plenty of them | D21 to D32 picked, D33 to D44 new |
| Day ring | R21 to R25 | Grain and plan together, thinner plan, text as grain, the rest as sections | R21 grain tasks, R22 grain words, R23 both, R24 energy inside, R25 name in grain |
| Day column | C21 to C25 | Drag, add in free time, slim strip, energy side, grain inside, exact time | All; pull sideways while dragging for 1 minute steps, C25 has a magnified ruler |
| Task rows | T21 to T25 | Length bar, stronger hold to finish, details and actions on hover | All |
| Task editor | E21 to E30 | Different by situation, another time picker | E21 to E23 make, E24 to E28 open, E29 and E30 quick |
| Capture | N21 to N25 | Whole screen, info line, type by click, side that changes with the type | All |
| Top bar | H21 to H25 | Actions, days in the middle, menu as icon tabs or dock | All |
| Notices | M21 to M32 | Different by kind | Two for each of six kinds |
| General parts | G01 to G24 | Dropdown, pop up, filters and other shared parts | Five groups |

- "Text as grain and other as sections" for the ring can be read two ways, so R21, R22 and R23 show each reading.
- Link straight to one with its ID, for example `ring.html#R23`. Picks are kept in this browser only.
- `kit2.js` holds grains, buttons, hold, scrub and the day model. `conf.js` lists the pages. `sheet.js` comes from round one.
- All data is synthetic. Saving, deleting, connecting and the assistant are simulated.
- Made for windows of 1100 px and wider. Phone layouts are not explored here.
