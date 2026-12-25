# ORBIT components (explore stage)

Twenty working variants for each of the twelve shared parts, in the approved style of 19 Fold
(`../../handoffs/fold/SPEC.md`). Variant 01 of each set follows what Fold uses now. No variant is approved until the user picks it.

Open: run the `design` entry of `.claude/launch.json`, then http://localhost:4412/exploration/orbit-components/index.html

| Page | IDs | Page | IDs |
|---|---|---|---|
| Buttons | B01 to B20 | Day column | C01 to C20 |
| Switches | S01 to S20 | Task rows | T01 to T20 |
| Stat keys | K01 to K20 | Task editor | E01 to E20 |
| Widgets | W01 to W20 | Capture | N01 to N20 |
| Grain diagrams | D01 to D20 | Top bar | H01 to H20 |
| Day ring | R01 to R20 | Notices | M01 to M20 |

Round two, built from the picks, is in `../orbit-components-2`. This folder is kept as history.

- Link straight to a variant with its ID, for example `ring.html#R08`.
- Picks are kept in this browser only. **Copy picks** gives a list to paste.
- `sheet.js` holds the shared tools, `sheet.css` the shared looks, `sets/` one file per part.
- All data is synthetic. Saving, deleting, voice and the assistant are simulated and labelled as demo.
- Made for windows of 1100 px and wider. Phone layouts are not explored here.
