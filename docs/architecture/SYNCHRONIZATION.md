# Synchronization and conflict handling

[Storage](STORAGE.md) · [Migration](../implementation/MIGRATION.md) · [Event ordering](EVENTS.md)

## Staged behavior

**Current and initial PC.** The revisioned workspace rejects a stale replacement. Preserve edits and offer reload, comparison or export. Browser demo data stays isolated. Obsidian is the interim Markdown transport. A host outage disables connected features. Do not imply durable offline operation until replay and recovery have passed.

**Authenticated devices.** Register device scope, bootstrap an authorized snapshot at a consistent position, fetch permitted file manifests, and then consume ordered changes after that position. Keep receipts, local versions and cursors separate per workspace and device. Recheck grants on every batch. Reconcile scope changes including redactions and revocations.

**Full offline client.** Atomically save a local edit and its pending command with base revision, operation ID, dependency IDs and changed fields. Show local, pending, synchronized, failed or conflicted state. On reconnect refresh access, fetch deltas into a server shadow, reconcile local changes, replay independent commands in order, then advance the cursor only after local durable application. A missing cursor requires a fresh scoped base while preserving the pending queue.

## Merge policy

| Case | Expected resolution |
|---|---|
| Separate records or disjoint compatible fields | Merge against the shared base, validate the combined record and keep provenance. |
| Same field, different values | Show base, local and remote. Choose or manually edit. Never silently take the latest clock. |
| Markdown with non-overlapping edits | Three-way merge when structure and references survive. Otherwise preserve both. |
| Concurrent drawing edits | Preserve both source versions and their previews. Choose a winner or a copy. |
| Delete against edit | Retain tombstone and edited version. Confirm restore, copy or deletion. |
| Money or conflicting time changes | Require explicit review of divergent semantic edits, even if different fields changed. |
| Revoked scope | Stop replay, protect the pending copy and surface a permission problem without leaking content. |
| Duplicate delivery | Resolve by command or provider key. Similar titles and times alone cannot authorize deduplication. |

A resolution is a new versioned command with both parent references. If a third edit intervenes, refresh the comparison. Compact tombstones only after devices have acknowledged them or require older replicas to bootstrap again. Never resurrect a deleted record through a stale offline import.

## Obsidian transition

Track the last matched identity and content on both sides. Keep the existing task mappings and note paths during transition. Block IDs take precedence over heuristic matching. Surface ambiguous moves and missing items. Preserve fields without Markdown equivalents, including estimates, dependency links and additional planned intervals. Do not collapse a multi-block schedule to a single external prefix without an explicit mapping.

Retire Obsidian only after independent device synchronization demonstrates Markdown, YAML, renames, embeds, attachments, drawings, offline divergence and recovery. Use one writer per managed root during cutover. Retain the previous folder and bridge configuration for rollback. Confirm switching off the bridge with the owner.
