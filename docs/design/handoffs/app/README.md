# core app: final design handoff

Status: approved as a design, all 13 pages. No production code exists yet.
Scope: the shell, 13 pages with 34 tabs, their states and motion.
Preserve: routes, the workspace store, validation in `src/services/model.ts`, PostgreSQL and IndexedDB persistence, Obsidian and Telegram sync, permissions, existing themes, fonts and icon settings, and every feature that has no place in this design yet.
Out of scope: phone layouts, new integrations, a connected model, backend work that a page file marks as a decision.
Project rules: `AGENTS.md`.

## Open it

Serve the folder `docs/design` with any static server and open `handoffs/app/reference/index.html`. It lists every page, tab and state. The files load parts of `../fold` and `../components`, so serve all of `docs/design`.

| Address | Shows |
|---|---|
| `money.html?tab=2` | A tab |
| `?state=empty`, `loading`, `error` | A state |
| `?still` | Reduced motion |
| `overview.html?open=1` to `5`, `?view=column` | Open stat, column planner |
| `graph.html?note=3`, `projects.html?p=0` | An open note, an open project |

All data is made up. The clock stands at Tuesday 22 December 2026, 14:20.

## What to read

| File | Read it |
|---|---|
| [DESIGN.md](DESIGN.md) | First, always. Direction, colour, surfaces, type, grain, motion |
| [logo](logo/) | The logo files. Rules in DS-11 of DESIGN.md |
| [COMPONENTS.md](COMPONENTS.md) | First, always. Shell, shared parts, repeated behaviour |
| [STATES.md](STATES.md) | With every page. Empty, waiting, failed, with all texts |
| [CHECKS.md](CHECKS.md) | Before you call something done |
| `pages/<page>.md` | Only the page you build |
| `measures/<page>.md` | For exact boxes, type and colours at 1440 by 900 |
| [../components/SPEC.md](../components/SPEC.md) | When a page names a component such as D21 or G15 |
| [../fold/SPEC.md](../fold/SPEC.md) | For the planner on Overview: making room, writing rules, light |

| Page | IDs | Route | Exists today |
|---|---|---|---|
| [Overview](pages/overview.md) | OV | `/dashboard` | yes |
| [Quicknote](pages/quicknote.md) | QN | `/inbox` | yes |
| [Tasking](pages/tasking.md) | TK | `/tasks` | yes |
| [Rings](pages/rings.md) | RG | `/reminders` | yes |
| [Calendar](pages/calendar.md) | CA | `/calendar` | yes |
| [Zettelkasten](pages/notes.md) | ZK | `/knowledge` | yes |
| [Knowledge graph](pages/graph.md) | KG | `/graph` | yes |
| [Drawing](pages/drawing.md) | DR | new | part of a note |
| [Agent](pages/agent.md) | AG | `/jarvis` | yes |
| [Projects and goals](pages/projects.md) | PR | new | inside Tasking |
| [Money](pages/money.md) | MO | `/finance` | yes |
| [Review](pages/review.md) | RV | `/review` | yes |
| [Settings](pages/settings.md) | SE | `/settings` | yes |

## Who wins when two sources differ

1. `AGENTS.md`, existing data rules, permissions and validation.
2. The text of this package. Newer than Fold and the components package.
3. The running reference: exact look, motion and behaviour.
4. Screenshots and measures.

The reference is a design file. Copy its look and behaviour, not its architecture: short names, one global object and hand-written HTML do not belong in the app. The grain engine and the grain shapes may be ported almost as they are.

Do not build from `docs/design/exploration/`. It holds rejected versions.

## Order of work

| Step | What | Done when |
|---|---|---|
| 1 | Tokens as a `graphite` theme, Outfit weights 200 to 400, surfaces, shared controls | DS-01 to DS-05, CP-10 to CP-17 |
| 2 | Grain engine, grain elements, reduced motion | DS-06, DS-07, C-G checks |
| 3 | Shell: bar, tabs, sheet, menu, undo, drag, hold, states | CP-01 to CP-37, ST-01 to ST-06 |
| 4 | Overview | OV, with Fold F01 to F13 |
| 5 | Tasking, Calendar, Quicknote, Rings | Their IDs |
| 6 | Money, Review, Settings | Their IDs |
| 7 | Zettelkasten, Knowledge graph, Drawing | Their IDs |
| 8 | Agent, Projects and goals | Their IDs, after the decisions below |

One page per change. Each page keeps working with real data before the next begins.

## Decisions a person has to make

| Topic | Question | Until then |
|---|---|---|
| Projects and goals | Milestones, goals inside goals and goal values need new data | Build what the data allows, hide the rest |
| Tasking stages | Five stages against six task states | Mapping in [tasking](pages/tasking.md) |
| Priority plane | Free position needs two number fields | Dropping sets the quarter |
| Overlaps | Fold makes room by moving later tasks. Production allows overlaps | Ask before changing `model.ts` |
| Undo | Needs old values, and must go through sync too | Store the previous records of one change |
| Reminders | Loudness, weekdays, yearly, answered count are not stored | Hide these controls |

## Never

- Never show a number, curve or reason that does not come from data. Energy, pages read, "close to this" and forecasts without payments are the risky ones.
- Never remove an existing feature because it is not in a picture. Archive, Statistics and Timeline of Tasking, Recall, Habits, Radar, Decisions, focus history, CSV import and vault sync stay reachable.
- Never use euro because the sample does. `money` in `src/lib/dates.ts` decides.
- Never keep a token or password in browser settings.

## Prompt for Codex: start

```text
Read AGENTS.md, then docs/design/handoffs/app/README.md, DESIGN.md, COMPONENTS.md and STATES.md.

Build steps 1 to 3 of "Order of work": tokens, grain engine and shell. Match the reference in
docs/design/handoffs/app/reference exactly in look, motion and behaviour. Serve docs/design
to run it. Use it to read values, do not copy its architecture. Do not read docs/design/exploration.

Keep all routes, data, sync, permissions, themes, fonts and icon settings working. No new
dependencies without asking. Do not change src/services/model.ts in this step.

Verify in the real app with Playwright and synthetic data at 1440x900, 1100x720 and 1920x1080,
also with reduced motion. Compare with the screenshots. Run npm run typecheck, npm run lint,
npm run build and npm test. Update IMPLEMENTATION_STATUS.md.

Report every requirement ID as verified, failed, built but not verified, or blocked, with evidence.
```

## Prompt for Codex: one page

```text
Build the page in docs/design/handoffs/app/pages/<page>.md. Read AGENTS.md, DESIGN.md,
COMPONENTS.md and STATES.md first, then this page file, its measures and its screenshots.
Open its reference with every tab and with ?state=empty, loading and error.

Rebuild it one to one: layout, type, colours, grain, hover, drag, keyboard, motion, all states.
Use the shared parts from the shell step. Read and write through the workspace store and the
existing functions named under "Data". If the data for something does not exist, do what the page
file says. If it says "Needs a decision", stop there and ask. Never invent data.

Keep existing features of this route reachable. Run the page checks in CHECKS.md on the real page,
then typecheck, lint, build and test. Report each ID as verified, failed, built but not verified,
or blocked, with a screenshot next to the reference.
```

## Prompt for Codex: fix a difference

```text
Compare only <IDs> of docs/design/handoffs/app/pages/<page>.md with the real page. Put both
screenshots side by side at 1440x900. Find the cause, fix it, repeat the check. Change nothing else.
```
