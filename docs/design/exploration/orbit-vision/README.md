# ORBIT vision

**19 Fold is the approved layout.** Its specification is `../../handoffs/fold/SPEC.md`, and the component variants built on it are in
`../orbit-components` and `../orbit-components-2`. Everything else here is kept as history.

Four rounds of interactive directions for the whole ORBIT dashboard: ten separate ideas (01 to 10), then five
compositions built from the parts the user picked (11 to 15), then three UX studies (16 to 18), then two merged layouts (19 and 20). All of them show the same synthetic Tuesday at 14:20
(`shared/orbit.js`), so only the design differs. This set explores spatial model, material, light and the form of the
agent. It is separate from `../orbit-pages`, which explores individual pages.

## Open it

```
python -m http.server 4411 --bind 127.0.0.1 --directory docs/design/exploration/orbit-vision
```

Then open http://127.0.0.1:4411/. The `design-vision` entry in `.claude/launch.json` runs the same server.

- In the gallery, pick Layout, Widgets, Closing and Motion from 19 or 20, then use **Copy my mix**.
- Inside a reference, `[` and `]` step to the previous and next one.
- Add `?still` to freeze canvas motion (the system reduced-motion setting turns everything off) and `?bare` to hide the review strip.

## Round four: merge and give space back

| Picked by the user | From | Where it lives now |
|---|---|---|
| Widgets that rise on the right | 18 Halo | `U.deck` and `U.keys` in `shared/ux2.js`. A widget grows out of its key and returns to it |
| Adding something new | 17 Rise | `U.typing`: type anywhere, the line is drawn in grains |
| Circle and column | 16 Desk | `U.planner`, without the relief inside the ring |
| More ways to close things | New | Close, fold (20), resize or slim down (19), hide the stats, or press Space to clear the screen |
| Less space taken | New | Modules, days, tasks without a time and stats are now a menu, a strip, a button and a narrow rail |
| Better animation | New | Springs move every panel and the planner together (`U.springs`) |

| ID | Name | Widgets | Closing |
|---|---|---|---|
| 19 | Fold | One at a time, beside a divider | Drag the divider either way, or use the buttons |
| 20 | Open | Up to three, stacked | Fold to a title or close each one |

Shortcuts: type to capture, Space clears or restores, Escape closes, Alt+1 to 5 open stats. The user approved 19 Fold after this round.

## Round three: UX and interactions

The user chose 13, 14 and 15 as the best, and asked for a day planner that switches between circle and column with easy
time edits, fast quick stats, and fast capture.

| Feedback or request | What was built |
|---|---|
| Relief's control buttons help a lot | The same measure and view buttons, larger, wherever the week is shown. In 18 they also drive the planner |
| Flow has a good layout but small interactions | Every new control is at least 44 px (blocks scale with time). Blocks drag, resize and push each other |
| Horizon's bottom clock | 17: the arc is the planner, and turns into a full circle or a column |
| Circle or column | One curve in `shared/ux.js` (`U.planner`) that unrolls. Same gestures in both |
| Easy time updates | Drag a block, drag its ends, click for exact time and length, arrow keys, undo for everything |
| Quick stats | `U.stats` and `U.stage`: money, week, goals, energy, notes. Each has one direct action |
| Fast add, write, note | `U.capture`: one line becomes a task, note, reminder or expense. Times, days, lengths and amounts are read from the text |

| ID | Name | Reach stats | Capture |
|---|---|---|---|
| 16 | Desk | Five keys, always visible (1 to 5) | A line that is always open (N) |
| 17 | Rise | Five numbers on top, answer fills the sky | Start typing anywhere |
| 18 | Halo | Hold a slab to peek, click to keep (1 to 5) | Hold empty space or right-click, then flick |

Rules proposed by the designer: later tasks make room when something is moved, finished tasks never move, and nothing can
be placed in the past. Data lives in memory only and resets on reload. No layout is approved yet.

## Round two: decision map

| Picked by the user | From | Where it lives now |
|---|---|---|
| Color use, dark shadows and layers | 01 Monolith | `shared/kit.css`: graphite slabs, sunken wells, one light that casts every shadow |
| Wheel of time blocks | 02 Aperture | `K.wheel` in `shared/kit.js` |
| Cards | 03 Smoke | `.glass` in `shared/kit.css` |
| Particles, movement, diagrams (must be preserved) | 05 Field | `K.field` and the `K.g` diagrams, used in all five |
| Terrain graph, but navigation was hard | 06 Terrain | `K.g.terrain`. Free rotation is gone: day, hour and view are separate controls in 13 |

Added by the designer, not picked by the user: orange is reserved for the present moment.

| ID | Name | Layout | Best for |
|---|---|---|---|
| 11 | Core | Wheel in the middle, grains answer inside it | One clear focal point |
| 12 | Strata | Glass panes in depth over graphite | Moving from now to the year |
| 13 | Relief | Terrain, one day or grid, steered by slabs and wheel | Planning the week |
| 14 | Flow | Slab grid fed by one particle field | Daily use |
| 15 | Horizon | Giant wheel below, agent above | Talking to the agent |

No round-two layout is approved yet.

## Round one

| ID | Name | Material and shadow | Agent |
|---|---|---|---|
| 01 | Monolith | Graphite, warm light | Light inside a slit |
| 02 | Aperture | Gunmetal, ember core | The hot core |
| 03 | Smoke | Smoked glass, petrol and rust | A line of glass at the bottom |
| 04 | Exploded View | Prussian ink, bone line | The innermost sphere |
| 05 | Field | Mercury grains on ink | The same matter as the data |
| 06 | Terrain | Obsidian, lichen contour | A narrator |
| 07 | Gravity | Plum, dusty rose | A hand that rearranges the table |
| 08 | Sentence | Slate, slow daylight | The author |
| 09 | Night Flight | Titanium, sodium | A co-pilot readout |
| 10 | Mercury | Black chrome, oil film | A body you hand decisions to |

## Limits

- Agent behaviour, voice and approvals are simulated. Modules other than the dashboard are labelled as outside the reference.
- These are desktop references, designed for 1100 px and wider. Mobile layouts are not explored here.
