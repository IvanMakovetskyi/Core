# core implementation status

## Phase 0 · Product and architecture documentation

**SYS-01 · Documentation verified.** The [project guide](docs/README.md) connects the [90 discovery decisions](docs/product/DECISIONS.md), [requirements](docs/product/REQUIREMENTS.md), [proposed architecture](docs/architecture/SYSTEM.md) and [approved phases 0–14](docs/implementation/ROADMAP.md). The initial target is the web application on the owner's PC. VPS hosting, native desktop and advanced phone support come later.

| Check | Documentation evidence |
|---|---|
| Scope | 45 Markdown files including the guide, 22 feature specifications and 13 links to existing Graphite page contracts. |
| Traceability | Q1–Q90 in order. 118 unique requirement IDs including 12 system requirements. Every ID, phase, source, behavior and acceptance example matches its [backlog entry](docs/implementation/BACKLOG.md). |
| Navigation and examples | A read-only check reached all 45 files from the guide, resolved 479 relative links, checked Markdown table widths, parsed both JSON examples and checked requirement references in [14 acceptance scenarios](docs/implementation/ACCEPTANCE_CRITERIA.md). |

**Remaining scope.** The [open decisions](docs/product/OPEN_QUESTIONS.md) identify implementation choices. SYS-02 through SYS-12 and the feature contracts describe target behavior. Existing partial implementation and earlier evidence follow below. No application implementation, migrations, personal data operations, builds, runtime tests or new visual comparisons were performed for this documentation pass.

## Name

Renamed from ORBIT to core on 23 December 2026, with the CL01 icon (DS-11). Storage keys, database tables, environment variables, request headers, the Obsidian plugin id and folder names keep the old name so existing data and connections still work. Build and all 45 Playwright tests passed on a separate copy with the rename, taken before the shared section route was added.

## Desktop frontend

The [approved app handoff](docs/design/handoffs/app/README.md) governs all 13 desktop routes and 34 views. The [component specification](docs/design/handoffs/components/SPEC.md) and [Fold specification](docs/design/handoffs/fold/SPEC.md) supply details. [Graphite routes](src/components/graphite/routes.ts) list the tabs in URL order. The desktop uses the workspace store, the existing model and persistence boundary, local Outfit, React, GSAP, SVG and a shared canvas ticker.

The accepted fallbacks keep overlaps everywhere, map Inbox and Later to Backlog, Scheduled to Planned and Next to Doing, and save priority by quadrant. Unsupported project milestones, nested goals, arbitrary progress, notification loudness, custom weekday sets, yearly reminders and kept counts remain outside this data model. The app uses recorded values, the workspace time zone and its currency formatter.

The workspace uses one Graphite shell and one set of screens at every width. Narrow windows use a compact header and horizontal scrolling for wide scenes. Old bookmarks open the current page. Numeric tabs and record links select Graphite views. Find, Tasking, Calendar, Quicknote and Rings share Graphite editors. Backups still accept earlier appearance fields, which have no effect on the theme. The connected database, worker and connectors are unchanged.

## Browser performance

All desktop destinations share [one entry](src/app/%5Bsection%5D/page.tsx). [WorkspacePage](src/components/workspace-page.tsx) selects the active screen from the URL. The first bundle includes the desktop screens. [WorkspaceLink](src/components/graphite/navigation.tsx) uses browser history for in-workspace navigation. Direct visits still go through Next.

On localhost:3000, a fresh Chrome context opened Overview at 1440 × 900 with synthetic records. From each navigation click to the first animation frame observing the destination content, the median across the other 12 pages fell from 2,047 ms to 82 ms. The slowest switch fell from 8,106 ms to 121 ms. Previously Chrome decoded about 72 MiB of additional development JavaScript during that sequence. Afterward the 12 switches fetched no additional JavaScript or server-component responses. This measures navigation after the initial workspace load. A cold dev server still compiles the shared entry, and a direct reload still loads the workspace. Production startup now loads about 229 KiB more decoded JavaScript in the measured desktop session (1,289 KiB total). In return, the next 12 switches completed in 41–74 ms each without downloading page chunks.

The [grain renderer](src/components/graphite/grain.tsx) shares seeds and drift and caches stationary targets. Rings resolves each reminder’s local time before drawing. Review indexes records by date. Ten-second Chrome DevTools Protocol samples in development gave the following averages. Script time per frame uses the change in ScriptDuration divided by observed animation frames. These are local samples with the default grain density and motion enabled.

| View | Script time per frame | 95th percentile frame interval | Main thread tasks over 50 ms |
| --- | ---: | ---: | ---: |
| Overview waiting preview | 3.73 ms | 8 ms | 0 |
| Overview | 3.45 ms | 7 ms | 0 |
| Rings | 3.60 ms | 8 ms | 0 |
| Review | 4.59 ms | 10 ms | 0 |

## Verification record

TypeScript, ESLint, the production build and all 47 Playwright tests passed. The suite includes 21 Graphite tests and 26 regression tests. The connected database, worker, vault and Telegram were outside this browser run.

[Desktop Playwright coverage](tests/graphite.spec.ts) runs on the separate IndexedDB demo origin in Chrome. Its clock starts on 22 December 2026 at 14:20 UTC and advances for GSAP and the hold timer. The navigation test covers all desktop destinations without further route or script requests, Back, Forward, viewport changes and reload. The waiting-state test checks canvas pixels during motion, after resize and with reduced motion. The screenshot records differ from the handoff fixture. Compare generated `test-results/graphite/<route>-<tab>.png` files against the [approved captures](docs/design/handoffs/app/screenshots). [Responsive tests](tests/layout.spec.ts) check all 13 pages at 1440 and 390 pixels, including old bookmarks. [Appearance tests](tests/appearance.spec.ts) restore a backup with an old theme, font and icon family and verify Graphite styling. A passing flow verifies its listed assertions only.

A Chrome comparison at 2548 × 1293 used identical synthetic records, time and still mode on both ports. The Overview screenshots from port 3000 with saved Ember, Midnight and Rose themes matched the original Graphite reference on port 3150 pixel for pixel. The empty Overview preview also matched across both ports. These checks isolate styling from differences in personal and demonstration data.

| Checks | Status | Evidence and limits |
| --- | --- | --- |
| C-01, C-02 | Built, visual parity unverified | Open all views at 1440 × 900, 1100 × 720 and 1920 × 1080. Check for page errors, empty content and offscreen header controls. Visual inspection found layout and grain differences. No pixel equivalence assertion. |
| C-03 | Verified for routing and reduced mode | All 34 views open with the system preference. Animation timing has no frame-by-frame assertion. |
| C-04 | Verified for page previews | Loading and error on 13 pages, empty on 12. Settings has no empty design. |
| C-05, C-06, C-07 | Partial | Selected pointer, keyboard, focus restoration, persistence and undo paths below. No exhaustive control or screen reader sweep. |
| C-08, C-G1–C-G5 | Sampled | The four ten-second samples above averaged below the 8 ms script target. Full coverage of throttled drags, continuity, offscreen work and readability remains open. |
| C-10 | Verified | Next stays 56 CSS pixels high across row hovers. |
| C-11–C-13 | Built, timing unverified | Open Money, Week and Money, return focus on Escape. Stat keys and suggested trays use local hover styles. |
| C-20, C-22, C-23 | Verified with the overlap decision | Write a timed task, move its start, reload, drag Read from 17:00 to 17:50 on Column and undo. The neighbour stays at 18:00. Ring pointer placement remains unverified. |
| C-21, C-24, C-25 | Partial | Clear and restore tested. A gap opens a draft. Repeated placement, divider gestures and finishing from Next still need checks. |
| C-30, C-40, C-42 | Verified | Drag a Quicknote to Notes and undo. Hold a Tasking row and undo. Drag to Doing and move by keyboard. |
| C-31, C-41, C-43 | Built, unverified | Quick add classification, week shelf, priority quadrant. |
| C-50, C-62 | Verified | Add Water on the ring and undo. Book a suggested time and undo. |
| C-51, C-52, C-60, C-61, C-63–C-65 | Built, unverified | Ring drag, recurrence lane, calendar carry, conflicts, month and dial. |
| C-70, C-71, C-74 | Unverified | Linked page navigation, moving folders and PNG clipboard require additional interactive checks. |
| C-72, C-73 | Verified in part | Direct Missing links navigation, Map, open note, Escape. Draw and undo a line. Box drawing unverified. |
| C-80–C-82 | Verified with workspace records | Agent proposes a time before scheduling, approval and undo. Project keyboard navigation. A 12.50 expense reduces the balance by 1,250 cents, undo restores it. |
| C-83–C-85 | Built, unverified | Limit adjustment, lending and selection of a statistics interval. |
| C-86–C-88 | Verified for transitions | Ask and Escape. Advance Sunday through four steps. Turn off motion in Words, reload and check Controls. |

## Design coverage and differences

Ranges cover the IDs present in each [page contract](docs/design/handoffs/app/pages). “Built” means the corresponding surface exists. Unless a specific check above verifies it, its exact appearance, motion and interaction details remain unverified. “Partial” identifies known differences. “Blocked” identifies fields or connections unavailable to this frontend.

| Requirements | Status | Implementation or difference |
| --- | --- | --- |
| DS-01–DS-10, DS-08a–d | Built, partial | [Styles](src/app/graphite) and [grain engine](src/components/graphite/grain.tsx). Some icons and data-driven grain patterns differ. The shell uses local Outfit and Lucide. |
| CP-01–05, CP-10–17, CP-20–23, CP-30–37 | Built, partial | [Shell](src/components/graphite/shell.tsx), [controls](src/components/graphite/controls.tsx), [motion](src/components/graphite/motion.tsx). Some tab exits, sheet dismissal, card flights, per-diagram readouts and keyboard alternatives differ. |
| ST-01–06 | Built, partial | [States](src/components/graphite/states.tsx). Outline, retry and empty actions are separate from real persistence errors. Continuous outline-to-data morphing remains incomplete. |
| OV-01–05, OV-10–28, F01–F13 | Built, partial | [Overview](src/features/graphite/overview.tsx) and [planner](src/features/graphite/planner.tsx). Overlap policy replaces automatic displacement. Stat diagrams, available widgets, gap writing and unroll differ from Fold. Energy has no source. |
| QN-01–04, QN-10–23 | Built, partial | [Quicknote](src/features/graphite/quicknote.tsx). Sorting creates real records. Bulk sorting is one edit. Stagger and desk feedback differ. |
| TK-01–06, TK-10–15, TK-20–23, TK-30–33, TK-40–45 | Built, partial | [Tasking](src/features/graphite/tasking.tsx). Priority points use derived positions. The task sheet includes deadline, details, parts and focus controls. |
| RG-01–04, RG-10–16, RG-20–22, RG-30–31 | Built, unsupported fields blocked | [Rings](src/features/graphite/rings.tsx). Recurrence uses planned occurrences. RG-22 needs delivery and response data. |
| CA-01–04, CA-10–14, CA-20–24, CA-30–34, CA-40–42, CA-50–54 | Built, partial | [Calendar](src/features/graphite/calendar.tsx). Week, finder, month and day use real blocks. The example energy profile and external calendar are unavailable. |
| ZK-01–03, ZK-10–18, ZK-20–23 | Built, partial | [Notes](src/features/graphite/notes.tsx). Current collections and Markdown links drive the tree and trail. The grain connector uses page locations. |
| KG-01–03, KG-10–17, KG-20–22 | Built, partial | [Graph](src/features/graphite/graph.tsx). Deterministic node placement and shared tags replace example positions and suggested reasons. |
| DR-01–04, DR-10–17, DR-20–22, DR-30–32 | Built, partial | [Drawing](src/features/graphite/drawing.tsx). Existing SVG coordinates, paths and colours persist. Width and shape metadata are session-only. DR-32 has no stored word-to-stroke associations. |
| AG-01–04, AG-10–14, AG-20–24 | Built, partial | [Agent](src/features/graphite/agent.tsx). Local commands, slot proposals and current automation fields. No connected model or speech service. Arbitrary step chains and historical undo are unavailable. |
| PR-01–06, PR-10–12, PR-20–24 | Built, unsupported fields blocked | [Projects](src/features/graphite/projects.tsx). Tasks drive progress. Milestones, nested goals, splitting and manual percentages need a future schema. |
| MO-01–04, MO-10–13, MO-20–25, MO-30–33, MO-40–41, MO-50–54 | Built, partial | [Money](src/features/graphite/money.tsx). Payments and limits drive the curves and projections. Transfers to savings and connected banking are unavailable. |
| RV-01–07, RV-10–16, RV-20–21 | Built, partial | [Review](src/features/graphite/review.tsx). Recorded metrics and Sunday planning. Some wall charts, question controls and saved insights differ. No page count is inferred from reading time. |
| SE-01–05, SE-10–13 | Built, partial | [Settings](src/features/graphite/settings.tsx). Look supports Words. Time, Agent and Data handle time zone, permissions, profile and backups. Connected workspaces expose Telegram under Notices and vault sync under Data. Browser display preferences are local to this origin. |

## Personal backend

FastAPI validates the workspace with Pydantic. SQLAlchemy and Alembic persist tasks, subtasks and reminders in separate typed PostgreSQL tables. Other workspace fields share a revisioned JSONB row. A single transaction covers all four tables. Worker state is private. The Telegram worker accepts private admin text and captions, /note, /task and /remind 15m messages. The admin chat has a scoped command menu, guided prompts, paginated task review and Ring acknowledgment and snooze controls. Telegram delivery is controlled in Settings → Notices. Due reminders use the same inline button format as command replies. The worker records the latest Telegram acceptance receipt separately from in-app alerts. This is a loopback service for one trusted OS user. It has no public authentication or tenant isolation.

Task sync reads Kanban category files and columns, preserves block IDs, imports completion dates as calendar dates and tracks checked cards without dates separately. Matching uses block IDs, card content, unique titles and finally board position. Concurrent edits and missing counterparts are reported. No automatic deletion. The sync service keeps pre-edit copies under ignored .local/vault-history.

Obsidian desktop commands and the web integration panel run separate task and Markdown note syncs. Automatic intervals are opt-in. Note title and body are synchronized. YAML remains on disk.

Settings → Data → Notes vault → Import habits reads front matter only from Daily/Diary (fallback Daily/Dairy). Missing values remain unknown. The importer never writes diary files.
