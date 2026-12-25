# Changes, jobs and undo

[API transport](API.md) · [Conflict handling](SYNCHRONIZATION.md)

## Three histories

A domain change such as task completion records an action. A timed activity records an interval. A measurement records an observation. Keep them separate. Deriving time from the gap between command timestamps would misreport idle time as work.

## Proposed command lifecycle

1. Identify actor, source device or connector, command ID, expected revisions and requested scope. Validate origin and permission. Recheck approval and mode even for queued operations.
2. Look up the idempotency receipt. For a matching accepted request return the stored authorized outcome. Reject key reuse with different content. Scope the key to owner and source.
3. Acquire the required locks, compare revisions, validate references and side effects. Write typed facts, versions, a change set, events, outbox entries and receipt together. On failure roll back the entire database mutation.
4. After commit publish changes for rendering, sync, aggregate invalidation and external jobs. File writes and Telegram calls are independently recoverable.
5. Undo submits a compensating command referencing the original change set and its expected current versions. If later edits intervene, offer a diff. Record the compensation itself and invalidate dependent projections.

## Event envelope

| Field | Use |
|---|---|
| event_id, change_set_id, command_id | Deduplication, atomic grouping and retry lineage |
| workspace_position, entity_id, entity_revision | Ordered feed and per-record conflict detection |
| kind, schema_version | Typed payload and compatible replay |
| occurred_at, recorded_at, effective_day | Time of the underlying action, ingestion and calendar-only precision where applicable |
| actor, source, correlation_id, parent_event_id | Provenance across workers and rule chains |
| previous_version, resulting_version, changed_fields | Bounded undo and audit without copying private file bodies into logs |

Assign a commit-consistent workspace position, for example by advancing a locked workspace counter in the transaction. Never advance a sync cursor past an uncommitted earlier position. A rolled-back operation emits no event.

| Example | Downstream use |
|---|---|
| capture.processed | Link all outputs, remove inbox badge, prepare asset jobs |
| task.completed or task.reopened | Recompute completion counts and conditional reminders |
| block.moved | Recompute schedule diff and affected notification times |
| activity.corrected | Invalidate old and new intervals, category and goal totals |
| mode.applied | Recheck queued prompts and eligible opportunities |
| review.finalized | Preserve snapshot and linked decisions |
| file.conflicted | Pause replacement and offer explicit reconciliation |

## Background processing

Claim a bounded batch of due jobs with leases. Record the attempt number, next attempt time and consumer receipt. Use limited backoff with jitter for transient failures, no blind retries for invalid commands, and a visible terminal failure with reviewed retry. On restart resume expired leases, reconcile pending deliveries and evaluate due mode policy before dispatch. Bound escalation and catch-up.

A delivery accepted externally immediately before a crash can have an unknown outcome. Use provider receipts when available. Report uncertain delivery and allow reconciliation. Never replay external effects when rebuilding statistics or restoring a backup. Rule runs carry parent lineage, depth and step budgets. Stop recursive triggers and explain the stop.

## Retention

Keep change evidence separate from debug logs. Sensitive payloads inherit source permissions. Expiring an undo window can remove retained versions according to policy. A deleted file's contents must never be recoverable from an unrestricted audit entry. Preserve aggregate provenance or mark the contributing source unavailable.
