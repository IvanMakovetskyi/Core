# Drawing

Route: new, for example `/drawing`. Today: `src/features/knowledge/drawing.tsx` (`Illustration`).
Open: [reference/drawing.html](../reference/drawing.html). Exact boxes, sizes and colours: [measures/drawing.md](../measures/drawing.md).
Code: `reference/pages/drawing.js`, `reference/views/drawing.js`.
Shared rules: [DESIGN](../DESIGN.md), [COMPONENTS](../COMPONENTS.md), [STATES](../STATES.md).

A dark sheet and a pen. One press turns the sketch into something an image model can use.

![Drawing](../screenshots/drawing-draw-1440x900.jpg)

Pictures: [Draw](../screenshots/drawing-draw-1440x900.jpg), [Wheel](../screenshots/drawing-wheel-1440x900.jpg), [Options](../screenshots/drawing-options-1440x900.jpg), [Copied](../screenshots/drawing-copied-1440x900.jpg), [Library](../screenshots/drawing-library-1440x900.jpg), [In a note](../screenshots/drawing-in-a-note-1440x900.jpg), [Empty](../screenshots/drawing-empty-1440x900.jpg).

## Draw

| ID | Part | Contract |
|---|---|---|
| DR-01 | Sheet | The whole page, 1000 by 620 units. Name at the left, Tools, Options and Copy for AI at the right, undo, redo and Export SVG at the foot |
| DR-02 | Tools | Select V, Pen P, Line L, Arrow A, Box B, Ellipse O, Text T, Eraser E |
| DR-03 | Inks | Paper `#ece6db`, Ash `#8f8b84`, Sand `#c9b28a`, Rust `#c9674b`, Moss `#93a184`, Steel `#8a9ab0` |
| DR-04 | Widths | 2, 4, 8, 16 |

| ID | Trigger | Result |
|---|---|---|
| DR-10 | Hold the right button, or Tab | The wheel opens under the pointer: 344 px, tools on radius 142, inks on 84, one after another every 12 ms. Move and let go to choose. The centre names it |
| DR-11 | Draw | The pen is smoothed. The line follows without delay |
| DR-12 | `Shift` | Straight lines at 45 degrees, square boxes, round ellipses |
| DR-13 | Select | A bar over the selection: colour, copy, delete. Arrows move 4 px |
| DR-14 | Space, wheel | Pan, zoom .2 to 6 at the pointer |
| DR-15 | Copy for AI, or `C` | PNG, 1600 wide, dark lines on white, 56 px space around, goes to the clipboard. A card (520 wide) shows exactly what was copied for 9 s, with "Copy the words too" and Options |
| DR-16 | The clipboard refuses | The card says so and offers Save PNG |
| DR-17 | Options | Wide sheet: picture as the AI sees it, style (Flat vector, Ink drawing, Clean diagram, Soft 3D, Photo), format (As drawn, Square, Wide, Tall), Number the parts, and the words, which can be edited |

The words list what is on the sheet: boxes, arrows, texts and where they are. They come from the shapes, not from a model.

## Library

- DR-20: cards 300 at least. The picture is on top, name, note and age below. The last one is an empty sheet.
- DR-21: on hover the drawing is drawn again, stroke by stroke, 38 ms each. Copy for AI and more appear.
- DR-22: more: What the AI will see, Pin, Duplicate, Save PNG, Delete. Pinned ones come first.

## In a note

- DR-30: the note on 42%, the board on the rest. The drawing inside the text follows the pen live.
- DR-31: it is kept as SVG, so it stays sharp and can be edited.
- DR-32: underlined words in the text belong to parts of the drawing. Pressing one selects those parts on the board.

Keys: tool letters, `Ctrl Z`, `Ctrl Y`, `Ctrl A`, Delete, `C`.

## Data

`note.drawing` holds paths and colours today. Shapes, text, width and drawings without a note need new fields. Old strokes must still open. No picture is sent anywhere: the person pastes it.
