# Requirements register

[Decision record](DECISIONS.md) · [Backlog by phase](../implementation/BACKLOG.md) · [Evidence](../../IMPLEMENTATION_STATUS.md)

The register contains 12 cross-cutting requirements and 106 feature requirements. Each feature file defines its own IDs, phase, flow, dependencies, records and acceptance examples. The [implementation gates](../implementation/ACCEPTANCE_CRITERIA.md) apply in addition. Planned scope is not a completion claim.

## Reading the contracts

P0 covers phases 0–5, P1 phases 6–11, P2 phases 12–14. A phase is the target for the named behavior. Preserve any existing subset in earlier phases. An optional link to a later module activates only when a real source is available. The release order does not authorize delaying safeguards needed by an earlier feature.

Keep Graphite design IDs separate from product IDs. For example, TK covers the Tasking visual contract and TASK covers domain behavior. Legacy constraints remain active until compatible persistence and interfaces exist. [Business rules](BUSINESS_RULES.md) apply across all surfaces.

## System contracts

| ID | Phase | Requirement | Acceptance example |
|---|---|---|---|
| SYS-01 | 0 · P0 | Trace all 90 decisions to product, feature, architecture and delivery documents. | All decisions present once. All relative links resolve. No application behavior changed. |
| SYS-02 | 1 · P0 | Keep PostgreSQL, IndexedDB demo, typed contracts, vault and Telegram compatible during incremental migration. | Legacy fixtures round-trip in isolation. No automatic upload of demo data or secrets. |
| SYS-03 | 1 · P0 | Execute atomic versioned commands with idempotency, compensating undo, ordered history and recoverable worker jobs. | A mid-command failure leaves no partial writes. A stale update cannot overwrite and a retry cannot double count. |
| SYS-04 | 1 · P0 | Provide encrypted scheduled database and file backups, restore preview, recycle bin, record history and integrity checks. | Recover to an isolated target and restart with external effects disabled. A damaged bundle fails safely. |
| SYS-05 | 1 · P0 | Inventory legacy data and preview mapping and conflicts. Require separate approval before actual personal data migration. | An ambiguous source category stays unresolved. Cancelling the preview leaves all source files and records untouched. |
| SYS-06 | 2 · P0 | Introduce six life roots, custom nested subcategories and explicit source mappings. Preserve original names and IDs. | Two legacy board names can share a root without becoming one board. Cyclic parent changes fail. |
| SYS-07 | 5 · P0 | Preserve the Graphite shell, approved surfaces, accessibility, saved data and connected end-to-end flow across P0. | The connected acceptance journey and the separate demo regressions both pass with recorded evidence. |
| SYS-08 | 11 · P1 | Move to an authenticated single-owner host only after hardening, staged recovery and cutover rehearsal. | Deny anonymous access. Confirm a revoked client cannot replay. Demonstrate rollback without concurrent writers. |
| SYS-09 | 11 · P1 | Synchronize authorized changes and files with explicit conflict resolution, history and independent device scopes. | Compatible fields merge. Conflicting money edits and files preserve both versions. Private assets stay off excluded devices. |
| SYS-10 | 12 · P2 | Add full offline personal workflows with a durable queue and native desktop integration while retaining web. | Restart offline, recover pending edits, reconnect and replay once. Unsupported local tools show unavailable. |
| SYS-11 | 13 · P2 | Prioritize phone capture, timing, notifications, workouts and fast financial entry. | A quick action survives interruption and replay without duplicating an underlying record. |
| SYS-12 | 14 · P2 | Add further connectors only with explicit authorization, context limits, unit mapping and a manual fallback. | A missing provider causes no invented observation or unintended transfer. |

## Feature contracts

| Feature | Interview | IDs | Delivery phases |
|---|---|---|---|
| [Tasks and priorities](../features/tasks.md) | Q17–18, Q24, Q32–34, Q37–38, Q43 | TASK-01 – TASK-07 | 2 (P0), 3 (P0) |
| [Projects and milestones](../features/projects.md) | Q18, Q35, Q85 | PROJ-01 – PROJ-04 | 2 (P0) |
| [Goals and progress](../features/goals.md) | Q18, Q35–36 | GOAL-01 – GOAL-04 | 2 (P0) |
| [Calendar and planning](../features/calendar.md) | Q19–20, Q39–43, Q45 | PLAN-01 – PLAN-05 | 3 (P0) |
| [Actual activity and sleep](../features/activities.md) | Q8, Q15, Q19–20, Q24–30, Q38–39 | TIME-01 – TIME-05 | 3 (P0) |
| [QuickNote and capture](../features/quicknote.md) | Q5–7, Q16, Q46–47 | CAP-01 – CAP-06 | 4 (P0), 6 (P1), 13 (P2) |
| [Reminders and notifications](../features/reminders.md) | Q21, Q34, Q44, Q76 | REM-01 – REM-06 | 4 (P0), 5 (P0), 12 (P2), 13 (P2) |
| [Routines and Sunday planning](../features/routines.md) | Q6, Q14, Q41, Q45 | ROUT-01 – ROUT-04 | 5 (P0) |
| [Life modes and returning after time off](../features/life-modes.md) | Q16, Q21, Q31, Q34 | MODE-01 – MODE-04 | 5 (P0) |
| [Overview and widgets](../features/overview.md) | Q6, Q16, Q65–68 | HOME-01 – HOME-04 | 5 (P0), 7 (P1) |
| [Reviews and snapshots](../features/review.md) | Q14, Q31, Q65, Q68–70 | REV-01 – REV-04 | 5 (P0), 7 (P1) |
| [Knowledge and Markdown](../features/knowledge.md) | Q10–11, Q22, Q48–49 | NOTE-01 – NOTE-05 | 1 (P0), 6 (P1), 11 (P1) |
| [Illustrations and drawing library](../features/drawing.md) | Q11, Q22, Q49–50 | DRAW-01 – DRAW-04 | 6 (P1) |
| [Knowledge graph and relationships](../features/graph.md) | Q48–51 | GRAPH-01 – GRAPH-03 | 6 (P1) |
| [Custom trackers](../features/trackers.md) | Q9, Q64 | TRACK-01 – TRACK-04 | 7 (P1) |
| [Statistics and analysis](../features/analytics.md) | Q8, Q27, Q31, Q57, Q65–69 | STAT-01 – STAT-05 | 5 (P0), 7 (P1), 14 (P2) |
| [Health and personal measurements](../features/health.md) | Q13, Q30, Q58–64 | HLTH-01 – HLTH-04 | 8 (P1), 14 (P2) |
| [Training and physical progress](../features/fitness.md) | Q13, Q58–62 | FIT-01 – FIT-07 | 8 (P1), 13 (P2) |
| [Money and financial recovery](../features/finance.md) | Q5, Q12, Q52–57 | FIN-01 – FIN-07 | 9 (P1), 14 (P2) |
| [Agent and provider choices](../features/agent.md) | Q71–76 | ASSIST-01 – ASSIST-05 | 10 (P1) |
| [Automation builder](../features/automations.md) | Q73, Q75–76 | AUTO-01 – AUTO-04 | 10 (P1) |
| [Settings and devices](../features/settings.md) | Q21–23, Q72–83, Q88 | PREF-01 – PREF-05 | 1 (P0), 5 (P0), 10 (P1), 11 (P1), 12 (P2) |

## Existing Graphite screens

Use the [registered routes](../../src/components/graphite/routes.ts) for URL and tab order. The references below connect the visual contracts to product requirements. They describe the transition from the current UI to the target behavior.

| URL and handoff | Current screen | Product IDs | Compatibility boundary |
|---|---|---|---|
| [Dashboard · OV](../design/handoffs/app/pages/overview.md) | [Overview](../../src/features/graphite/overview.tsx) | HOME, PLAN, TIME | Keep the ring, column, expandable stat panels and keyboard entry. |
| [Inbox · QN](../design/handoffs/app/pages/quicknote.md) | [QuickNote](../../src/features/graphite/quicknote.tsx) | CAP | Retain original cards and attachments when moving to multiple outputs. |
| [Tasks · TK](../design/handoffs/app/pages/tasking.md) | [Tasking](../../src/features/graphite/tasking.tsx) | TASK, TIME | Read legacy quadrants until exact numeric axes persist. |
| [Reminders · RG](../design/handoffs/app/pages/rings.md) | [Rings](../../src/features/graphite/rings.tsx) | REM | Derive answered counts only from recorded responses. |
| [Calendar · CA](../design/handoffs/app/pages/calendar.md) | [Calendar](../../src/features/graphite/calendar.tsx) | PLAN, TIME, MODE | Keep overlap handling while adding multiple blocks and actuals. |
| [Knowledge · ZK](../design/handoffs/app/pages/notes.md) | [Zettelkasten](../../src/features/graphite/notes.tsx) | NOTE | Preserve current note identities and vault behavior. |
| [Graph · KG](../design/handoffs/app/pages/graph.md) | [Knowledge graph](../../src/features/graphite/graph.tsx) | GRAPH | Retain the knowledge view when adding other entity types. |
| [Drawing · DR](../design/handoffs/app/pages/drawing.md) | [Drawing](../../src/features/graphite/drawing.tsx) | DRAW | Older paths remain visible and exportable. |
| [Jarvis · AG](../design/handoffs/app/pages/agent.md) | [Agent](../../src/features/graphite/agent.tsx) | ASSIST, AUTO | Preserve local commands and honest provider state. |
| [Projects · PR](../design/handoffs/app/pages/projects.md) | [Projects and goals](../../src/features/graphite/projects.tsx) | PROJ, GOAL | Add milestone and target controls only with persistent support. |
| [Finance · MO](../design/handoffs/app/pages/money.md) | [Money](../../src/features/graphite/money.tsx) | FIN | Preserve the current ledger, imports and currency formatter. |
| [Review · RV](../design/handoffs/app/pages/review.md) | [Review](../../src/features/graphite/review.tsx) | REV, STAT, ROUT, TRACK | Preserve Sunday planning and distinguish missing observations. |
| [Settings · SE](../design/handoffs/app/pages/settings.md) | [Settings](../../src/features/graphite/settings.tsx) | PREF, MODE | Respect Graphite-only styling, backups and connector visibility. |

Health and Training (HLTH and FIT) are future experiences. Their placement remains a design decision. Existing features without an assigned new page remain accessible.

## Trace a change

For example, Q42 requires approval of generated schedules. PLAN-05 specifies the observable behavior. BR-04 extends it to Agent and automation. The proposed API uses preview and approval commands. AC-03 exercises a stale proposal. Record actual evidence against the affected IDs only after testing.

The owner corrections in [decisions](DECISIONS.md) take precedence over earlier suggestions. Technical proposals and [open questions](OPEN_QUESTIONS.md) do not create new product approvals.
