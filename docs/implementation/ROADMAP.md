# Delivery roadmap

[Backlog](BACKLOG.md) · [Dependencies](DEPENDENCIES.md) · [Release checks](ACCEPTANCE_CRITERIA.md) · [Migration](MIGRATION.md)

**Current scope is phase 0 only.** This is the approved order from Q85–86. Phases group independently testable changes. No dates, effort estimates or automatic deployments are implied.

| Phase | Priority | Deliverable | Scope | Exit evidence |
|---|---|---|---|---|
| 0 | P0 | Specification and architecture | Confirm feature contracts, data boundaries, acceptance examples and open decisions. | Review this documentation. No runtime change. |
| 1 | P0 | Backend foundation | Preserve current adapters, model versions and connectors. Establish transaction history, recovery and migration rehearsal. | Demonstrate an atomic write, undo, restart and isolated restore including Markdown and attachments. |
| 2 | P0 | Work organization | Introduce life categories, task lifecycle, recurrence, priorities, hierarchical projects, milestones and goals. | Organize a multi-project goal, reschedule a recurring instance and recover earlier state. |
| 3 | P0 | Planning and actuals | Deliver multiple blocks, events, templates, boundaries, independent tracking and measured effectiveness. | Compare a changed day with its original plan. Exercise all recording methods and reject stale schedule previews. |
| 4 | P0 | Capture and delivery | Connect QuickNote, Telegram, reminder conditions, durable jobs and multi-record processing. | Retry an update, split the result, snooze and acknowledge one alert with browser closed. |
| 5 | P0 | Daily use release | Integrate modes, routines, Overview, shared metrics, daily and weekly Review and settings. | Pass the P0 release journey, recovery and connected verification including earlier surfaces. |
| 6 | P1 | Knowledge and illustrations | Expand physical Markdown, hybrid blocks, drawing tools, reusable assets and scoped graph. | Reopen an illustrated note externally, edit its source and recover an external conflict. |
| 7 | P1 | Trackers and analytics | Typed observations, saved questions, widgets, advanced periods and permanent long-range reviews. | Reproduce a pinned report from source records and its original snapshot. |
| 8 | P1 | Fitness and health | Exercise library, concurrent sets, training programs, muscle map, personal records and private comparisons. | Log an interrupted workout, correct a set and compare two local-only photos. |
| 9 | P1 | Finance | Accounts and imports, then individual classification, rules, budgets, savings, debts, bulk recovery and optional cross-links. | Reconcile a ledger without requiring a clean inbox. Verify transfers, refunds, missing rates and duplicates. |
| 10 | P1 | Agent and automation | Codex CLI and API routing, scoped conversation, confirmed proposals and worker rules. | Switch providers with consent. Reject an expired approval and resume a waiting rule without duplicate effects. |
| 11 | P1 | Authenticated VPS and device sync | Harden access, stage transfer, synchronize permitted files and resolve conflicts. | Pass remote access and restore gates before redirecting clients or retiring interim sync. |
| 12 | P2 | Offline and desktop | Durable replicas, pending writes, local tools, native notifications, tray, startup, global capture and shortcuts. | Complete offline work across restart and reconcile once. Retain the web interface. |
| 13 | P2 | Advanced phone | Dedicated capture, workout entry, time logging, quick finance and reminders. | Verify phone interruption, denied permissions and offline replay with matching server state. |
| 14 | P2 | Insights and extensions | Evidence-backed patterns, later nutrition, authorized health and financial integrations. | Show the basis of each insight and a working manual flow when a provider is unavailable. |

## First usable release

The PC runs the web app, FastAPI, PostgreSQL and workers. The owner captures through desktop or Telegram, organizes tasks against projects and goals, approves a plan, records actual time, resolves gaps and reviews the day or week. The owner can take time off and return without clearing a backlog. Existing notes, Obsidian connections, drawings, Money, Agent commands and saved workspace behavior remain usable.

Demonstrate this journey early with existing controls and synthetic records, extending it in each P0 phase. Phase 5 is the combined release gate. A new feature page or schema cannot stand in for a working flow. Phase 6 expands the editor after baseline Markdown compatibility is secure. Phase 7 defines analytics sources that become available as their modules land.

## Scope boundaries

No VPS purchase, external provider subscription, native app, independent device sync or comprehensive offline replica is required for P0. No dedicated nutrition tracking at Health launch. The first deployment cannot promise always-on reminders while its host is off. Preserve the requested Knowledge → Analytics → Fitness → Finance → Agent → VPS order.
