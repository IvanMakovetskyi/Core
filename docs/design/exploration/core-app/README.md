# One connected app

Exploration, not approved. The approved design in `docs/design/handoffs/` and the first round in `../core-mvp/` were not changed. No production code was changed and nothing was installed into the project.

Open `http://127.0.0.1:4412/exploration/core-app/index.html` while the `design` entry of `.claude/launch.json` serves `docs/design`.

## Round three, the current one

`core.html` (R11) joins the movement Grow (R6) and the colour rule Small marks (R7), adds your own colours, and lands without a blink. The choice of movement and colour rule was made by the user on 24 December 2026. It is still a reference, not an approved handoff.

### Your own colours

- Where: Settings, Colours holds all of them. The same picker opens from a life category (Settings, Categories), from the dot on a money limit (Money, Month), from an open project (Colour), and as a row of colours in New project.
- Twelve colours and a strip for any other hue. The strip keeps one lightness, so a colour never gets too dark or too pale. A line says when a colour is hard to tell from another one or close to the red of late things. It warns, it does not forbid.
- Life and money: no two categories of a kind share one of the twelve. Taking a used one swaps the two. The strip can still come close to another category, with the warning above.
- Projects look like the larger project they lie in, or like their life category, until they get a colour of their own.
- Where colours show: icon, thin edge or a small dot. Money colours only on the Money pages. A project colour on Projects, and as a dot beside its name on tasks.
- Every change is there at once on all pages, can be undone, and is kept in this browser under `core-reference-colours`. In the product they belong into the workspace data.
- In code: `shared/hues.js` and `hues.css`. Other colour rules in the strip below do not have the picker.

| | Colours |
|---|---|
| Life, first colours | `#9c8800` `#b467d1` `#f03a8a` `#13bd59` `#408eff` `#1db2bf` |
| Money, first colours | `#bcb815` `#f485fe` `#6967c3` `#0d816a` |
| Free | `#2662fe` `#f183a7` |

The closest pair of all twelve is 11 steps apart (OKLab). Within life it is 15, within money 19. For red-green blindness the closest life pair is at 8 and the closest money pair at 14. Lime and Orchid are lighter than the usual band for charts, which is accepted because they only colour small marks that stand beside a name.

### The blink: what it was

The large slabs stood, and then small things still moved. There were several causes, most of them outside the movement itself:

| Cause | What changed |
|---|---|
| Main one: the grain was there twice during a ride, once on the slabs and once on the sheet beneath. At landing one of them went away | Each grain is drawn once, the sheet is hidden until the slab stands |
| Small slabs swung past their place and came back up to 0.3 s after the large ones stood | No swing. All slabs land at the same moment |
| The grain clock went on during the ride, so grain jumped to a later position | A page has its own clock, which stops during a ride |
| A page prepared in advance had the height of the page before it, noticed that after opening and drew itself again | It is prepared at its own height |
| Rows got their category colour after they existed, and the browser faded it in | They have it from the start |
| The calendar drew itself three times | Once |
| Lists that scroll became a layer of their own at landing, and all their words were drawn again | They rest until somebody scrolls them. Not used on touch screens |
| Slabs lay between two pixels | They lie on whole pixels |

While a list is scrolled its grain now stays on its rows. Before it flew after them for almost a second.

Measured as pixels that change from one frame to the next after landing, of 1.3 million: about 15,000 before on most pages with grain, now 2,040 at most, and under 1,000 on 71 of 73 views. Measured on all 73 views in two different orders.

## Round two

Built on what was liked in round one: the movement of Weight and Plates, and a colour for every area. New: a colour for every category, rules against too much colour, and a movement that does not lag.

| Id | File | Movement | Colour rule |
|---|---|---|---|
| R6 | `6-grow-frame.html` | Grow. The pressed thing opens into the page | Frame and content. Areas colour the frame, categories the records |
| R7 | `7-lay-marks.html` | Lay. Slabs are put down one by one | Small marks. A category is an icon and a thin edge |
| R8 | `8-recut-families.html` | Recut. Slabs stay and change size | Three families. Six categories share three colours, light and deep |
| R9 | `9-track-one.html` | Track. Slabs run in grooves | One at a time. The rest is grey until you point at it |
| R10 | `10-hinge-quiet.html` | Hinge. Slabs close like lids | The larger, the quieter. Strength follows size |

`?motion=1` to `10` and `?accent=1` to `10` mix them, and so does the strip at the lower edge.

### Why it lagged and what changed

- All grain of a page was worked out and drawn again in every frame, also while the page moved. Now it stands still during a ride and is drawn 30 or 60 times a second at rest (`shared/pace.js`).
- The grain of a page lay on one sheet above the slabs and ran after them. Now it is cut out and travels with its slab.
- The libraries moved every slab by script. Now a spring is worked out once and the browser plays it (`motion/slabs.js`). Only transform and opacity change. No library is needed for this.
- A page was built after the press. Now it is built while you point at its name, and eight views stay ready.

| Page change, 1440 × 900, Chrome, this computer | R1 | R4 | R6 to R10 |
|---|---|---|---|
| 95 percent of the frames under | 24 ms | 24 ms | 12 ms |
| 99 percent of the frames under | 30 ms | 35 ms | 12 to 18 ms |
| Slowest frame | 35 ms | 241 ms | 18 ms |

R1 and R4 already gain from the calmer grain in this table. The first page change after a cold start of the browser can still hold one frame of about 150 ms. From a press to the first moving frame it takes 20 to 45 ms. With the processor slowed to a quarter, a first visit without pointing before still holds 170 to 290 ms while the page is built.

### Colours

| Areas, pale and light | | Categories, deep and full | |
|---|---|---|---|
| Today | `#ffc577` | Money | `#9c8800` |
| Do | `#fea387` | Mental | `#b467d1` |
| Plan | `#b1b7fa` | Social | `#f03a8a` |
| Know | `#7de7db` | Health | `#13bd59` |
| Look back | `#c8e679` | Routine | `#408eff` |
| System | `#bccdde` | Logic | `#1db2bf` |

- What runs now is white hot, what needs you is `#ff5a5a`. No category is a red.
- Every pair of categories is at least 15 steps apart (OKLab), and every category is at least 15 from every area colour. For red-green colour blindness the closest pair is at 8, which is the lower limit, so a category always comes with its icon, texture or name.
- In R8 two categories of a family differ only in light and deep. There the icon carries the difference.
- One place decides the category of a record: `shared/cats.js`. It takes it from the task, block, project, goal or ring. Notes, payments and the graph have no life category and stay as they were.

## Round one

| Id | File | Movement, library | Accent |
|---|---|---|---|
| R1 | `1-plates-ember.html` | Plates, GSAP | One ember |
| R2 | `2-rail-ice.html` | Rail, Motion | Ember and ice |
| R3 | `3-wave-roles.html` | Wave, anime.js | A colour for each meaning |
| R4 | `4-weight-areas.html` | Weight, React Spring | A colour for each area |
| R5 | `5-dust-life.html` | Dust, Tween.js | Colour lives in the data |

## What was picked and where it is

Six areas, 13 pages, 42 tabs, 72 views, and Colours as the 73rd in `core.html`. An address is `#page/tab/view`.

| Pick | Place | What changed |
|---|---|---|
| SH9 | Everywhere | The island is carried by its grip or by any empty part, glides to an edge, moves with the arrow keys, goes home with Home, and is remembered. It opens towards the side that has room |
| OV9 | Overview | Columns stay. Circle is a second view and shows only real time. Now, Morning, Evening and After a break share the same day on the left |
| QN8 | Quicknote | To sort repaired: cards were about 20 px wide, now they fill the tray. Take apart is a view of To sort |
| TK9 | Tasking | Overview comes first. One task is gone; a task opens in a sheet. The old Week merged into Line |
| RG8, RT8 | Rings | Rings, Routines and History became three tabs of one page |
| CA8, PL8 | Calendar | Layers is a view of Week. Planning is a tab |
| PR9, GO8 | Projects and goals | The grain in a vessel leans, rises to the hand and rocks. Inner vessels follow later |
| ZK8 | Zettelkasten | The tab Notes is gone |
| KG8 | Knowledge graph | Map and Missing links |
| Drawing | Drawing | The approved page. The tool wheel opens on a right press |
| MO9 | Money | Limits are lines on Month. Repeating and Import are views of Book |
| RV8, DW8 | Review | One page: Review, Numbers, Journal, Wall |
| AG9 | Agent | Desk, What it did, Automations |
| SE8, MD8, MV9, TG9 | Settings | Settings, Life modes, Connections, Data |

## Left out because of the picks

- The Real time page (AC). Real time is still written with Write, and gaps are filled from Overview. The page for two things at once, two records on the same minutes, a timer nobody stopped and the last eight days has no place now.
- Things only the other version of a page had: project tree with archive and delete, a ring written as a sentence, distance rings in the graph, statistics from your own question, a Telegram conversation, field by field conflicts.
- The catalogues of components and states. Pages still show their states with `?state=empty`, `loading` or `error`.

## One set of records

Tasks, notes, goals, projects, payments, captures, reminders and calendar blocks exist once. A payment written in Book is in Month, a capture taken apart leaves the trays, a ring done on the day ring moves in the list. A view that slept while its records changed is built again. The morning plan on Overview stays as it was, for the comparison.

Telegram, the proposal, the Agent and the larger totals in Settings and Review are written examples. Nothing is sent. Only the place of the island and your colours are kept in the browser.

## Where colour goes

Surfaces stay as approved. Colour answers five questions: what to press, what runs now, where you are, what needs you, what is finished. On most views one place is lit as the first to look at: a bright upper edge, a bar beside the headline, or a coloured number. The list is in `shared/keys.js`.

## Files

| File | Holds |
|---|---|
| `build.cjs` | Makes `derived/` and the eleven pages from the approved sources. Stops when a source changed |
| `gallery.cjs` | Makes `index.html` |
| `shared/map.js` | Areas, pages, tabs, views |
| `shared/router.js` | Mounting, addresses, bar |
| `shared/look.js`, `keys.js`, `app.css` | Accents |
| `shared/pace.js` | When the grain is drawn |
| `shared/cats.js`, `cats.css` | Categories of records and how they show |
| `shared/hues.js`, `hues.css` | Your own colours: picker, rules, storage, marks |
| `motion/` | One file for each library of round one, `slabs.js` for rounds two and three, `base.js` for what they share |
| `sets/` | The picked pages |
| `vendor/` | The libraries and their licences |

## Checks

Chrome, synthetic data, 22 December 2026, files served from disk.

- Round three, `core.html`: 73 views at 1440 × 900, 1100 × 720, 1920 × 1080 and 760 × 900, no script errors. The 35 earlier flows and 15 new ones for the colours, with pointer and keyboard, all passed.
- Round three: from a press to the first moving frame 21 to 43 ms. 95 percent of the frames under 7 ms, 99 percent under 18 ms, the slowest 106 ms on the first page change after a cold start.
- Round three: memory from 8 to 18 MB over 150 page changes.
- The ten earlier references were opened again after these changes: no script errors.
- 72 views in all ten references with movement at 1440 × 900: no script errors.
- 72 views at rest. Round two: 1100 × 720 (R6, R10), 1920 × 1080 (R7), 760 × 900 (R8), 1440 × 900 (R9). Round one: 1440 × 900 (R1, R4, R5), 1100 × 720 (R1), 1920 × 1080 (R2), 760 × 900 (R3). No script errors.
- 35 flows with pointer and keyboard, passed in R1 and in each of R6 to R10.
- 150 page changes in one session (R9): nothing left behind, memory from 8 to 18 MB and levelling off.
- When a slab has landed and its grain comes alive, no more than 0.5 percent of the picture changes (R6, R10).
- Every address in the sources leads to its place.
- Reduced motion: views change at once.
- 220 of the 303 features of the first round were found by their words. The rest are the catalogues, other wording and the parts named above. That count was not checked row by row.

Not checked: Firefox, Safari (the movement curves need a version from 2023 or later), a touch screen, a screen reader.
