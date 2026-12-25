# Migration and rollback plan

[Baseline](../architecture/SYSTEM.md) · [Database](../architecture/DATABASE.md) · [Backup protocol](../architecture/BACKUPS.md)

This is a rehearsal and future cutover plan. No connection, copy, migration or replacement of personal data is authorized by documentation approval. Use synthetic records in an isolated database and disposable vault for development.

## 1. Inventory and map

Identify source schema versions and counts, legacy IDs, links, missing fields, duplicate identities, time precision and file manifest. Treat each browser origin and the connected workspace as separate sources. Keep one provenance map per source. Preserve existing Alembic history and ORBIT names used by saved data, headers, configuration and plugin connections.

| Source | Target and safeguards |
|---|---|
| orbit_workspace plus orbit_tasks, orbit_subtasks, orbit_reminders | Preserve IDs and revision boundary. Reconcile split collections against their serialized workspace projection. Do not materialize two writable copies. |
| Craft, Mind, Body, Money, Home, People | Candidate mappings include Mind → Mental, Body → Health, Money → Money, Home → Routine and People → Social. Craft may be Logic or Money. Preview every mapping. Preserve the original classification and ask for ambiguous cases. |
| Free-text categories, disciplines, Obsidian boards | Preserve their source fields. Map explicitly to subcategories or tags without merging unrelated boards. |
| Important flag and Auto, Urgent or Normal urgency | Preserve quadrant and automatic mode. Proposed migration assigns representative low/high values of 25/75 to manual flags, labeled derived. Retain originals. No invented exact historical positions. |
| Scheduled day, deadline and optional task times | Preserve independent fields. Create a block only from a valid pair. Keep date-only records date-only. Never infer actual time from calendar placement. |
| Current status and completion | Preserve Inbox and Later separately and keep Waiting. Preserve UTC, day-only, undated and null outcomes. Prior edits absent from history remain unknown. |
| Focus sessions, timer, habits and diary | Import observed values and planned duration separately. Mark capped historical data. Avoid reconstructing pauses, sleep intervals, steps or time spent without evidence. Resolve open timers explicitly. |
| Project and goal strings | Resolve unique matches, retain unresolved text and create reviewed links. Prevent cycles and accidental merging of equal names. |
| Capture result string and files | Map known targets to linked outputs. Quarantine unresolved references. Verify decoded attachment sizes and content before replacing legacy inline data. |
| Notes, strokes and vault files | Preserve original stable paths, YAML, links and data. Store legacy paths as editable strokes where possible. Never infer original labels or shapes from flattened paths. |
| Payments, budgets, rules and repeats | Preserve integer cents, signs, dates and categorization. Retain legacy denomination evidence and flag ambiguous currencies. Treat templates separately from posted transactions. |
| Appearance, preferences, logs and approvals | Preserve compatible fields. Ignore retired styling. Review pending authority and automation rules before enabling. Never import secrets into browser settings. |

## 2. Rehearse on synthetic data

1. Build fixtures covering empty, legacy, current, ambiguous and corrupt input. Record counts, IDs, representative totals and source digests. Include a day-only completion, repeated update, merged note and partial upload.
2. Establish a recoverable pre-migration snapshot. Apply additive schema changes to the isolated copy. Keep existing reads working and prohibit incompatible writers during the switch.
3. Backfill in resumable batches keyed by source and ID. Emit proposed mappings, unresolved items and field-level differences without personal values in logs. Run twice to verify idempotency.
4. Compare old and new reads, counts by type and outcome, relationship integrity, money totals by denomination, file bytes, precision, timing and sample metrics. Quarantine invalid records visibly. An unexplained mismatch blocks promotion.
5. Exercise connected web, worker and connector fixtures, restart, repeat the checks and demonstrate rollback. Retain sanitized evidence with the requirement IDs.

## 3. Future owner-approved cutover

Present the owner with sources, proposed mappings, missing data, unresolved conflicts, downtime, backup coverage, rollback point and counts. Obtain separate approval for the actual data and destination. Pause writers and workers, capture a fresh consistent rollback copy and compare its revision with the approved preview. A changed source invalidates the preview.

Switch one domain at a time. Keep one write authority and a compatibility projection. Enable readers first, then normal writes, then one set of workers after reconciliation. Never silently upload IndexedDB, replace an unrelated vault or turn on outgoing messages. Retire legacy columns only after verified restoration and compatibility checks.

## 4. Abort and rollback

On integrity failure stop writes, preserve both versions and the operation journal, and identify whether new writes were accepted. Before new writes, restore the verified database and matching files in isolation, check them and redirect only after approval. After new writes, capture the delta and reconcile or replay authorized commands before rollback. Never overwrite newer records with an old copy without review.

The later PC-to-VPS move repeats this process with authenticated devices, a scoped file manifest and a fresh sync generation. Do not migrate local-only photos, host credentials or private CLI state by default. Keep the PC poller stopped while the VPS poller is active.
