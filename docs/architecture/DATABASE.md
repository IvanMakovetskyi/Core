# PostgreSQL design

[System](SYSTEM.md) · [Migration](../implementation/MIGRATION.md) · [Domain model](../product/DOMAIN_MODEL.md)

## Storage conventions

Existing Alembic history starts at [001_workspace](../../backend/migrations/versions/001_workspace.py) and [002_records](../../backend/migrations/versions/002_records.py). Keep orbit_workspace, orbit_tasks, orbit_subtasks, orbit_reminders, orbit_connectors and compatibility keys recognizable. The logical names below are proposed targets for future migrations. Map existing rows in place where possible.

- Preserve opaque legacy IDs and stable client-generated IDs. New mutable records carry ID, revision, created_at, updated_at and optional archived_at or tombstone. Use explicit foreign keys. Scope uniqueness to the owning workspace and connector as appropriate.
- Use time-zone-aware instants stored in UTC, DATE for calendar days, IANA zone and local anchor for repeating rules. Retain source precision, including undated completion. Use half-open intervals and positive duration checks. Store exact integer time units for measured elapsed time.
- Keep integer cents for legacy money. Plan explicit currency, integer minor units, unit scale and dated decimal rates for additional currencies. Avoid binary floating-point conversion of money.
- Prefer constrained columns and relation tables for queryable facts. Reserve versioned JSONB for configuration, source metadata, snapshots and typed event payloads. Keep binary assets outside the main workspace row. Validate stored payload versions on import.

## Proposed relations

Columns below emphasize identity and cardinality. Common audit fields are implicit. Link tables normally use the pair of foreign keys as their key.

| Area | Logical relations and key fields | Constraints and access paths |
|---|---|---|
| Core | workspaces, preferences(scope,key,version,value), categories(parent_id,root_key,name), tags, source_map(connector,external_id,entity_id) | Six stable root keys. Unique connector identity. Index parent and scope. |
| Projects | projects(parent_id,category_id,status,start_day,target_day), milestones(project_id,due_day,outcome), goals(kind,baseline,target,unit,window,source), project_goals, goal_observations | Self-FK with cycle checks under serialized hierarchy changes. Recursive traversal, no product depth limit. |
| Tasks | tasks(project_id,category_id,state,outcome,estimate,deadline,urgency,importance,urgency_mode), subtasks(task_id,position), task_dependencies(task_id,requires_id), task_goals, task_notes, task_tags | Coordinates 0–100. Unique edges and cycle guard. Index open state, project and deadline. Preserve checklist order. |
| Recurrence | series(zone,local_anchor,rule,version), occurrences(series_id,original_slot,override,outcome), series_exceptions | Unique original slot per series. Preserve moved occurrences. |
| Plans | plan_versions(parent_id,approved_at), task_blocks(task_id,start_at,end_at,locked), events, availability_windows, template_versions, day_assignments, proposals(base_revision,diff,expires_at) | End after start. Range and task indexes. Allow overlaps. Retain historical placements through versions. |
| Actuals | activities(start_at,end_at,role,classification,category_id,source,task_id,block_id), session_segments, sleep_intervals, active_timers | Nullable end only for open entries. Index intersecting intervals, task and activity source. Resolve primary conflicts before final reporting. |
| Inbox | captures(original,draft,state,source,received_at), capture_results(capture_id,result_id,operation_id), file_links | Many-to-many conversion. Unique source delivery key when present. |
| Alerts | reminders(anchor,zone,subject,condition,series_id), reminder_occurrences(due_at,state), delivery_attempts(channel,status,receipt), acknowledgements | One logical channel delivery per occurrence and escalation. Index due unfinished work. |
| Modes and routines | mode_versions, mode_intervals, routine_versions, step_definitions, routine_runs(version_id,slot,state), step_runs(run_id,step_id,draft,outcome) | Unique run and step identities. Historical runs pin definition versions. |
| Documents | notes(file_id,folder,title,revision), folders, note_links, note_properties, drawings(source_file,preview_file), drawing_instances, files(content_digest,size,policy), file_versions, sync_bases | Unique canonical path per root with platform-aware collision detection. Index both edge directions. |
| Money | accounts(currency,opening), transactions(account_id,day,amount,category_id,transfer_id), transfer_pairs, budget_versions, allocations, import_batches, merchant_rules, debt_entries, savings_targets, rates | Index account and day. Balance checks on linked legs. Import occurrence key separate from probable duplicate fingerprint. |
| Measurements | tracker_versions(type,unit,aggregation), observations(tracker_id,observed_at,source,value), habit_opportunities, goal_sources | Typed value matches definition. Index source and date. Keep explicit false and zero. |
| Fitness | exercise_definitions, muscle_links, program_versions, workouts, exercise_instances(workout_id), sets(instance_id,position,load,reps,duration,distance), body_measures, private_photos | Concurrent exercise instances. Ordered sets unique within instance. Separate access scope for photos. |
| Reports | metric_versions, saved_queries, widget_layouts, review_drafts, review_snapshots, snapshot_evidence, reflections, decisions | Immutable final snapshots and traceable overrides. Derived summaries keyed by scope and formula version. |
| Intelligence | threads, messages, memories, context_grants, provider_usage, automation_versions, runs, step_attempts, approvals | Bind approvals to exact operations and scope. Store secret references only. |
| Reliability | commands, change_sets, entity_versions, change_events, outbox, consumer_receipts, conflicts, backup_manifests | Unique command key, event positions and consumer receipts. Partial index on ready jobs. |
| Access | owner, devices, sessions, grants, device_cursors, audit_entries | Single owner. Revocation time, expiry, device scopes and per-source sync cursor. |

## Consistency boundaries

Use specific relation tables for core domain links. For cross-module links such as a capture result, use a stable entity registry keyed by ID and kind, or typed junctions with enforceable foreign keys. Avoid dangling arbitrary IDs. Index both parent lookups and reverse references used by delete previews.

Lock relevant revisions in stable order, validate invariants after acquiring locks, write state and history in the same transaction. Retry serialization failures only with the same idempotency identity. Validate dependency and project graphs against concurrent reciprocal changes. Never enforce non-overlap on task blocks. Persist link history for as-of reports.

Group queries by date range and permission, batch related records and examine query plans on synthetic deep hierarchies, dense timelines and large imports. Rebuild projections from authoritative facts. Check results against direct calculations before promoting any cache.
