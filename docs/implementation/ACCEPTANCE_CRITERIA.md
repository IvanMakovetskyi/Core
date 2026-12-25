# Acceptance and release evidence

[Per-requirement checks](BACKLOG.md) · [Flows](../product/USER_FLOWS.md) · [Existing implementation status](../../IMPLEMENTATION_STATUS.md)

These are planned checks. A test described here has not necessarily run. Each ID in the [register](../product/REQUIREMENTS.md) has an acceptance example. Run the relevant examples, these shared journeys and the applicable design checks before reporting completion.

## Cross-feature scenarios

| ID | Related requirements | Setup and action | Pass condition |
|---|---|---|---|
| AC-01 | SYS-02, SYS-03, CAP-01, CAP-03 | On synthetic PostgreSQL, replay an update, split one capture into two records, fail the second destination, retry and restart. | Failed attempt leaves zero partial records. A successful retry yields one original and exactly two linked results. Undo survives reload. |
| AC-02 | TASK-03, PROJ-01, GOAL-02 | Move a priority point, create a deep branch, attempt a cycle and link shared goal evidence twice. | Exact coordinates survive. Cycles fail. Each contributor counts once per goal. |
| AC-03 | PLAN-01, PLAN-05, ASSIST-04 | Lock a meeting, propose changes, cancel, change availability and submit stale approval. Then approve a fresh plan and undo. | Only the fresh approved diff changes blocks. Existing overlaps persist. Locked and unrelated records remain unchanged. Test manual entry before Agent integration. |
| AC-04 | TIME-01, TIME-02, TIME-04, STAT-01 | Run all [metric reference cases](../product/METRICS.md), including DST, a nap, a timer overrun and secondary activity. | Daily buckets sum to observed elapsed time. No double credit, future gaps or missing sleep treated as zero. |
| AC-05 | REM-02, REM-03, MODE-02 | Close the browser, snooze in a simulated Telegram channel, complete the task, restart the worker and enter Vacation. | Acknowledgement and completion stay independent. Suppressed alerts never flood on restart. Ambiguous delivery remains visible. |
| AC-06 | ROUT-02, MODE-03, REV-02, HOME-01 | Interrupt Sunday, edit its template, resume, save the review and later correct an activity. | Original step state and snapshot survive. Labeled recalculation agrees with matching Overview filters. |
| AC-07 | SYS-04, SYS-05, NOTE-01 | Rehearse migration and isolated restore with legacy data, ambiguous categories and a corrupt manifest. | Mappings and counts reconcile. Corruption prevents replacement. No real file, connector or personal workspace changes. |
| AC-08 | NOTE-02, DRAW-04, GRAPH-01 | Round-trip an illustrated note, move a file and create concurrent edits including a restricted reference. | Markdown remains readable, sources editable, conflicting versions recoverable and private graph data hidden. |
| AC-09 | TRACK-01, STAT-03, REV-04 | Save a custom chart across measured, zero, missing and excluded periods. Compare it to a saved review. | Coverage and source evidence explain differences. A copied query cannot mutate the original. |
| AC-10 | FIT-02, FIT-06, HLTH-03 | Alternate exercises, pause, reload and correct a set. Attach a local-only photo. | One elapsed workout, independent set order, no rest timer and no unauthorized preview or upload. |
| AC-11 | FIN-01, FIN-02, FIN-03 | Import probable duplicates and uncategorized expenses, move funds and correct a category. | Reconciliation is possible before sorting. Transfers have no spending effect. Unknown rates remain explicit. |
| AC-12 | ASSIST-02, AUTO-02, AUTO-03 | Decline CLI-to-API context transfer, simulate a rule and restart while a real run awaits confirmation. | No unintended content transfer, simulation effects or double execution. Recheck scope before resuming. |
| AC-13 | SYS-08, SYS-09, SYS-10 | Revoke a device during offline edits, replay on authorized devices and force a same-field conflict. | Unauthorized replay fails. Safe changes merge once. Competing versions survive and a resolved change can sync. |
| AC-14 | SYS-07, SYS-11, SYS-12 | Verify web navigation across the existing routes, then exercise future phone quick actions and disconnected providers in their own phases. | No inaccessible actions or fake provider data. Reconnecting does not duplicate captures. |

## Definition of done for a change

1. Cite product and design IDs, applicable phase, known gaps and updated decision history. Verify the schema upgrade, reversal or documented recovery path, migration compatibility, service validation and public response types.
2. Test success, invalid input, empty state, concurrency, retry, cancellation, permissions, disconnected operation, undo and restart. Assert record counts, time and finance invariants alongside user-facing results. Include connector failures and rollback when applicable.
3. Keep the separate IndexedDB demo regression suite. Also run the affected workflow against isolated PostgreSQL and FastAPI with synthetic data, including worker and sync behavior where relevant. A demo pass cannot establish connected correctness.
4. For affected screens follow [AGENTS.md](../../AGENTS.md) and the [handoff checks](../design/handoffs/app/CHECKS.md). Use the reference clock of 22 December 2026 at 14:20 and synthetic fixtures. Serve all of docs/design. Check Chrome at 1440 × 900, 1100 × 720, 1920 × 1080 and narrow widths, keyboard and pointer, focus return, interruptions, reduced motion and still mode. Verify loading, empty, failed, disconnected and no-results states as applicable.
5. Verify Back, Forward, deep links, reload and resize. Measure first navigation from click to next rendered screen. Record viewport, timing method and evidence of comparisons. Keep test clocks and sample records outside runtime.
6. Before committing run `npm run typecheck`, `npm run lint`, `npm run build` and `npm test`. Backend changes also require relevant Python tests, migration rehearsal and connected workflows. Never run destructive tests on personal data.
7. Update implementation status with scope, versions or revision, environment, test commands, evidence, failures and unverified cases. Keep private records, credentials, real backups and generated outputs out of the repository.

## Phase 0 documentation check

Confirm all 90 decisions, 22 feature contracts, roadmap phases 0–14, unique product IDs, phase and backlog agreement, working relative links, valid examples and intact design sources. Record documentation evidence separately from software verification.
