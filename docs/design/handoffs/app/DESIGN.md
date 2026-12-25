# Design direction and system

Requirement IDs here start with `DS`. They apply to every page.
Source of every value: `reference/shared/app.css`, `reference/shared/kit2.css`, `reference/shared/app.js`, `reference/shared/kit2.js` and `../fold/shared/kit.css`. If a number here and a number there differ, the source wins. Report the difference.

## The idea

Core is a quiet instrument in a dark room. You think with it. It should feel precise, cold and heavy, like machined graphite, with one living material inside: grain. The grain is the data. It flows, gathers, parts around the pointer and settles into the shape of an answer.

| It is | It is not |
|---|---|
| Graphite in many shades, layered with shadow | Flat black, or a blue sci-fi screen |
| One orange, only for this moment | Colour used as decoration or status |
| Large light numbers, short plain sentences | Dashboards full of tiny labels |
| Grain that carries a real value | Particles as background decoration |
| Movement that explains where something went | Movement that plays by itself for show |
| Space that opens and closes on demand | Many equal cards in a grid |

## DS-01 Colour

| Role | Value |
|---|---|
| App background | `radial-gradient(1200px circle at 24% -6%, #313136, #1e1f22 42%, #131416 88%)` |
| Behind the app | `#0b0b0c` |
| Slab | `linear-gradient(160deg, #26272a, #1c1d20)` |
| Well (sunk) | `#0f1011` |
| Field | `#0d0e0f` |
| Card on a slab or well | `linear-gradient(160deg, #36373c, #27282c)`, quiet cards `#17181a` |
| Text high, normal, muted | `#f3eee6`, `#c0bcb5`, `#9a9790` |
| Warm light, used with alpha | `255, 243, 226` as `--warm` |
| Paper (main action, selection mark) | `#ece6db`, text on it `#1b1a18`, hover `#ffffff` |
| Ember (now, today, running timer) | `#ff7a3c` |
| Wrong or harmful | line `#c9674b` on fields and overlaps, `#e08a6e` for a limit that is passed, `#e79a83` for an overfull day |
| Drawing inks | Only on the drawing board. See [drawing](pages/drawing.md) |

- Ember has no other meaning. A warning, an error, a selected item or an expense is never ember.
- A selected item is a lighter surface (`--warm` at 12% to 20%) or a paper mark. It never changes colour.
- Settings lets a person choose Ember, Steel or Moss as the colour of now. One token drives all uses.

## DS-02 Surfaces

| Name | Class | Radius | Fill | Shadow | Use |
|---|---|---|---|---|---|
| Slab | `.a-sl` | 14 | slab gradient | `0 16px 30px #0007`, inset top edge `--warm` 12% | Main areas of a page |
| Well | `.a-sk` | 14 | `#0f1011` | `inset 3px 5px 14px #000b`, inset lower edge `--warm` 8% | Things that hold: trays, vessels, lanes |
| Smoke | `.a-sm` | 18 | `linear-gradient(140deg, rgba(88,86,88,.46), rgba(22,22,25,.8))`, `backdrop-filter: blur(20px) brightness(.72)` | `0 22px 40px #000b`, inset top edge `--warm` 30% | Only what floats: side sheet, focus bar, footers that sum up |
| Menu | `.a-mn` | 15 | `#28282beb`, blur 22 | `0 22px 44px #000d`, inset top edge `--warm` 30% | Menus |
| Bare | none | | | | Diagrams stand directly on the app background |

- Light comes from the top left. The upper edge is lighter and the shadow falls down. Wells have it the other way round.
- Do not put a slab inside a slab. Use a well or nothing.
- Smoke never lies on an empty background. It needs something behind it.

## DS-03 Type

Outfit everywhere, with tabular numbers.

| Role | Size | Weight | Tracking |
|---|---|---|---|
| Huge number (Money overview) | 72 | 200 | -0.05em |
| Agent sentence, writing desk | 34 to 38 | 250 | -0.03em |
| Page title `.a-h` | 40, line 1.1 | 250 | -0.035em |
| Panel title `.a-t` | 24, line 1.2 | 300 | -0.02em |
| Row, label `.a-l`, `.a-r` | 16.5 | 400 | 0 |
| Input | 17 | 400 | 0 |
| Chip, small button `.a-c` | 15.5 | 400 | 0 |
| Muted `.a-m` | 15 | 400 | 0 |
| Row detail `small` | 14 to 14.5 | 400 | 0 |

- Nothing smaller than 13 px. No uppercase labels and no wide letter spacing.
- Hierarchy comes from size and weight 200 to 300, not from bold.
- Exact sizes per element are in [measures/](measures/).

## DS-04 Space and size

| Part | Value |
|---|---|
| Page edge | 24 px left and right, 20 to 24 below |
| Gap between slabs | 12 to 14 |
| Row | 52 high at least, radius 10, 14 inside |
| Chip | 44 high, radius 10, 14 inside |
| Field | 52 high, radius 11, 16 inside |
| Button | 50 high, radius 9 |
| Smallest target | 44. Exceptions: short blocks in a time grid, links inside running text |

## DS-05 Words

- Plain and short. Say what is true: "4 left today", "€180 left. At this pace it ends €108 over."
- Buttons say what happens: "Find a time", "Spread them out", "Let it rest". Never "Submit" or "OK".
- A number is never invented. If something was not measured, the screen says so.
- No exclamation marks, no praise, no em dashes.
- Anything not connected says so where it is used: "Written examples, no model connected", "Example data, no bank connected".

## DS-06 Grain

One engine (`Z.g` in `../components/shared/grains.js`) and one placement layer (`P.live` in `reference/shared/app.js`). Build one engine for the app and share it.

**A grain** has a resting place, a brightness and an ember flag. It is a square of 1.25 px. Colours come from tables of ten steps: light `rgba(255,246,232, .04 to .99)`, ember `rgba(255,122,60, .3 to 1)`, dark `rgba(27,26,24, .05 to .66)` on paper.

**Each frame** (dt in seconds, R(i, n) a fixed random number of grain i):

```
target   = resting place + drift(0.6 px, sin(t * 0.9 + i), cos(t * 0.8 + 1.7 i))
near pointer (distance d < part): target moves away by (1 - d²/part²) * part * 0.34 / (d + 1), times the offset
position += (target - position) * (1 - e^(-dt * k * (0.55 + 0.9 R)))  + velocity * dt
velocity *= e^(-dt * 4.5)
brightness follows its target at 9 per second. Below 0.02 it is not drawn
```

`k` is the speed, 5 to 11. `part` is the radius that opens around the pointer, 20 to 40.
A burst adds velocity away from a point, 260 px/s by default, times 0.3 to 1.3.

**One canvas per area.** An area scans for elements with `data-g`, reads their boxes every fifth frame and shares its grains between them by size and share `n`. When an element appears, moves or goes, its grains travel. They are never faded out and drawn again.

| `data-g` | Shape | Used for |
|---|---|---|
| `fill` | A line of grain as long as the value | Progress, length of a task |
| `vess` | A filled vessel with a bright moving surface | Load of a day, limits, projects, trays |
| `dust` | Loose cloud | Amount without an exact value |
| `blob` | Round cloud | A note, a point on a plane |
| `ring` | Circle | Goals, empty states |
| `wave` | Standing wave | Loudness, sound |
| `path` | Curve through points `p` | Energy, trends |
| `bars` | Upright bars | Runs, days |
| `line` | Thin straight line | Axes, separators that belong to data |
| `tick` | A tick | Done |
| `link` | A curve between two elements | Relations in notes, goals, automations |

Attributes: `v` value 0 to 1, `n` share of grains, `b` brightness, `e` ember, `s` seed, `p` points.

| Area | Grains |
|---|---|
| Small area, rail, sheet | 1,000 to 2,600 |
| Page with vessels | 4,000 to 7,000 |
| Main diagram | 8,200 to 12,500 |

Rules:

- Grain always stands for a value, a relation or a state. If you cannot name it, remove it.
- Under text the grain gets darker, and the text gets a soft shadow of the background colour.
- Off screen means no drawing. One animation loop for the whole page. Device pixel ratio capped at 2.
- A canvas that changes size is redrawn in the same frame (`reference/shared/smooth.js`), so nothing blinks while a panel moves.
- The canvas is `aria-hidden`. The value is also in text or in the label of its element.

## DS-07 Motion

| Name | Value | Use |
|---|---|---|
| Answer | `cubic-bezier(.2, 1, .3, 1)`, .2 to .5 s | Everything a person triggers |
| Large surface | `cubic-bezier(.4, 0, .1, 1)`, .56 s | Panels that change the layout |
| Fold springs | Fold F13 | Planner, widget and keys on Overview |
| Grain | speed `k` above | Data |

| Moment | Motion |
|---|---|
| Change tab | New view comes 34 px from the side you go to, .5 s. The old one leaves 20 px in .2 s |
| Open the side sheet | From 46 px right, .42 s. Closes in .24 s, 30 px |
| Open a menu | 7 px down and from 98%, .22 s |
| Rows and cards that change place | Glide .48 s. New ones fade in from 94%, .32 s |
| First content of a view | 12 px up, .45 s, each next one 40 ms later, five steps at most |
| Number changes | Counts for .42 s |
| Something moves to another place | 700 grains fly in an arc 60 px high, .85 s. The target rings once, .7 s |
| Press | 1.5 px down, chips also to 97%, .12 s |

- Animate transform, opacity and grain. Width and flex change only for large surfaces, never on hover.
- Every motion can be interrupted and goes on from where it is.
- Hover never moves neighbours, and never paints outside its own element.
- **Reduced motion**: same end states at once, no drift, no fly, no burst. It follows the system setting and the Motion setting. Hold to finish still needs the hold. Try any page with `&still`.

## DS-08 Three corrections from the last review

These were asked for by the user. Do not bring the old behaviour back.

| ID | Was | Now |
|---|---|---|
| DS-08a | Overview: hovering a task made the row grow and the list jump | The row keeps its 56 px. Title lifts 9 px, details fade in below, the time is replaced by three actions in the same place. No other row moves |
| DS-08b | Overview: opening a stat blinked and re-laid out several times | Planner, panel and rail move together in one .56 s curve, the canvas is redrawn in the same frame, and the old content stays until the new one is ready |
| DS-08c | Stat rail: the light followed the pointer over neighbours | Only the key under the pointer gets one step lighter. The chosen one is `lifted` with a paper line on its left. No glow |
| DS-08d | Quicknote: pointing at a card lit a whole column with a sweep | The suggested tray only gets a quiet static tone. No sweep, no frame |

## DS-09 Access

- Every drag has a keyboard way and a menu way. See the tables on each page.
- Focus ring: 1.5 px in the text colour, 4 px away. Inputs use their inner ring.
- Closing a sheet, menu or panel returns focus to what opened it.
- Changes are announced with `role="status"`. Failures use `role="alert"`.
- Contrast: muted text on slab is about 5 to 1. Do not go darker than `#9a9790` for text a person must read.

## DS-10 Sizes of window

| Width | Behaviour |
|---|---|
| Above 1300 | Full layout |
| 1240 to 1300 | Overview rail narrows to 120 |
| 1080 to 1240 | Page name hides in the bar, Write is an icon, side panels narrow (values on each page) |
| Below 1080 | Not designed. Keep the current responsive pages there until a phone design exists |

Smallest height 620. Tested at 1100 by 720, 1440 by 900 and 1920 by 1080.

## DS-11 Name and logo

The name is core, always lowercase, also at the start of a title. Until 23 December 2026 the project was called ORBIT.

The logo is the day ring with one cut, and an orange hand in the gap: now. The same ring is the o of the name.

| File | Use |
|---|---|
| [core-icon.svg](logo/core-icon.svg) | App icon and browser tab |
| [core-symbol-dark.svg](logo/core-symbol-dark.svg) | Symbol alone on graphite |
| [core-symbol-light.svg](logo/core-symbol-light.svg) | Symbol alone on paper |
| [core-symbol-one-colour.svg](logo/core-symbol-one-colour.svg) | Where only one colour is possible |
| [core-logo-dark.svg](logo/core-logo-dark.svg) | Symbol and name on graphite |
| [core-logo-light.svg](logo/core-logo-light.svg) | Symbol and name on paper |

- Ring: outer 100, stroke 10. The cut and the hand sit at the lower left. Do not turn, fill or recolour them.
- Orange is only for the hand. The letters stay paper or graphite.
- Free space around the logo: half the ring's height. Smallest symbol: 16 px. Smallest full logo: 20 px high.
- The letters are drawn shapes. Do not type the name in a font next to the symbol where the full logo fits.

These keep the old name on purpose, because saved data and connections depend on them: storage keys, database tables, environment variables, request headers, the Obsidian plugin id and folder names.
