# Knowledge graph

Route: `/graph`. Today: `src/app/graph/page.tsx`.
Open: [reference/graph.html](../reference/graph.html). Exact boxes, sizes and colours: [measures/graph.md](../measures/graph.md).
Code: `reference/pages/graph.js`, `reference/views/graph.js`.
Shared rules: [DESIGN](../DESIGN.md), [COMPONENTS](../COMPONENTS.md), [STATES](../STATES.md).

A map you can read. Choosing a note opens it beside its neighbours, with the reason for each link.

![Knowledge graph](../screenshots/graph-map-1440x900.jpg)

Pictures: [Map](../screenshots/graph-map-1440x900.jpg), [Search](../screenshots/graph-search-1440x900.jpg), [Split](../screenshots/graph-split-1440x900.jpg), [Missing](../screenshots/graph-missing-1440x900.jpg), [Empty](../screenshots/graph-empty-1440x900.jpg).

| ID | Part | Contract |
|---|---|---|
| KG-01 | Map | Notes are clouds. The size is the number of links. Lines are grain. Every name can be read, and names never lie over each other |
| KG-02 | Left | "Light up a word" (270 wide), then subjects (210) with a little of their grain |
| KG-03 | Foot | Zoom out, in, fit. On the right "3 links are missing" |

| ID | Trigger | Result |
|---|---|---|
| KG-10 | Type a word | Matching notes stay lit, everything else falls to the background. Enter opens the first |
| KG-11 | Press a subject | Only its notes stay lit. Again: all |
| KG-12 | Hover a note | It and its neighbours light up, the rest dims |
| KG-13 | Press a note | The map slides aside in .6 s and zooms to 1.25. The note opens on 46% of the width |
| KG-14 | All / Two steps / One step | How far around the note the map shows |
| KG-15 | Beside it, and why | Cards, 206 wide: the neighbour and one sentence why they are linked. Press walks there. Back returns |
| KG-16 | Drag the background, wheel | Pan, zoom .6 to 3.2 at the pointer |
| KG-17 | Escape | Closes the note. The map comes back to where it was |

## Missing links

- KG-20: pairs of notes that may belong together, with the reason between them. Link them on paper, or No.
- KG-21: Link them closes the gap: the two ends of grain meet and pulse once (.52 s), then the pair leaves. Undo.
- KG-22: right slab, 356 wide: notes that stand alone, each with a menu to link it.

Keys: Tab walks through the notes in reading order, Enter opens, Escape closes.

## Data

`notes.links` and `[[links]]` in the text. The current page has positions that do not change between visits. Keep that: a person learns where things are.

Demo only: reasons and suggested pairs are written examples. Production may suggest from shared tags and words, and must say what it used. The sentence with the link can serve as the reason.
