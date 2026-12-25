# Service contracts

[System boundary](SYSTEM.md) · [Command lifecycle](EVENTS.md) · [Access policy](SECURITY.md)

## Existing endpoints

The [current FastAPI app](../../backend/api.py) serves a local client. Preserve the current X-Orbit header, origin rules and compatible wire format while migrating.

| Request | Current behavior |
|---|---|
| GET /workspace?after=N | Revision and data, or 204 on a matching nonzero revision |
| PUT /workspace | Revisioned snapshot plus optional syncTask. Stale edits return 409. |
| GET or PUT /telegram | Read configuration status or change delivery preference |
| GET /sync | Vault availability and per-kind runs |
| POST /sync/{kind} | Trigger tasks, notes or habits exchange |

## Proposed versioned interface

The paths below are a design for implementation. Keep the legacy adapter during migration. Support old reads through projections. Reject a legacy write that would silently erase split blocks, links or fields outside its schema. A versioned endpoint must enforce the same command rules as a legacy or worker call.

| Family under /v1 | Read contract | Write or action contract |
|---|---|---|
| categories, tasks, projects, goals | GET collection or /{id}, search and filters, task history and project tree | POST create, PATCH fields, POST /tasks/{id}/complete, /reopen, /move, /occurrences or /projects/{id}/reparent |
| timeline, blocks, events, activities, sleep | GET /timeline with from, to, zone, layers and mode scope | POST /blocks, /activities or /sleep, PATCH an interval, POST /activities/{id}/stop |
| plans, templates | GET plan versions, availability, template versions and proposed diff | POST /plans/preview, POST /plans/{id}/approve or /reject, POST template assignments |
| captures, files | GET originals, previews and outputs by ID | POST /captures, /files/stage, /captures/{id}/process, /captures/merge |
| reminders, routines, modes | GET occurrences, due status, active run and applicable policy | POST occurrence acknowledgement, snooze or explicit completion, PATCH run steps, POST mode preview and activation |
| notes, drawings, graph | GET files by authorized ID, versions, links or local neighbors | POST or PATCH a document version, POST /graph/links after confirmation |
| finance | GET accounts, ledger, balances, periods and limits | POST /finance/imports/preview or /commit, /finance/transfers, /finance/budget-versions |
| trackers, observations, workouts | GET definitions, history and record evidence | POST observations, workout instances, sets or finalization. PATCH individual corrections. |
| metrics, reviews | GET definitions, reports and snapshot evidence | POST /metrics/query, /reviews/drafts, /reviews/{id}/finalize or /recalculate |
| agent, automations | GET scoped conversations, grants, costs, rule runs and pending proposals | POST messages, provider switch consent, simulation or run actions. Effects use ordinary domain commands. |
| changes, conflicts, operations | GET /changes?cursor=…, /conflicts/{id}, /operations/{id} | POST /changes/{id}/undo or /conflicts/{id}/resolve with expected versions |
| sessions, devices, settings, backups | GET authorized sessions, effective preferences and recovery status | Revoke a device, PATCH settings, request backup or an isolated restore preview. Confirm replacement separately. |

### Transport rules

- Request and response types are distinct Pydantic schemas. Reject unknown writable fields, invalid references, nonpositive intervals and unsupported precision. Return public fields only. Keep TypeScript types and validation aligned through contract fixtures.
- Mutations use a stable Idempotency-Key. Updates also carry expected revisions, for example If-Match for one record and a revision map for batches. Authorize replays again. Successful creation returns 201, synchronous update 200, queued work 202 with operation ID. GET may return an ETag.
- Order collections by a stable sort key and ID. Return items and nextCursor scoped to the query and access policy. Bound page size, file bytes and query complexity. Make date-only and UTC instant fields distinct. Ranges use exclusive end.
- Use 401 for missing required identity, 403 for policy denial, 404 for unavailable resources, 409 for domain conflicts, 412 for a failed If-Match, 422 for validation, 429 for throttling and 503 for transient service loss. Include code, message, field paths, correlation ID, retryability and permitted recovery details. No raw exceptions, SQL, secrets or private paths.

### Example · split one capture

POST /v1/captures/c17/process with Idempotency-Key op17 and If-Match "4". This synthetic request names two new outputs.

```json
{
  "outputs": [
    {"key": "a", "kind": "task", "title": "Practice chess", "category": "Logic"},
    {"key": "b", "kind": "note", "title": "Opening ideas"}
  ],
  "links": [{"from": "a", "to": "b", "relation": "reference"}]
}
```

```json
{
  "changeSetId": "cs17",
  "revision": 5,
  "results": {"a": "task31", "b": "note28"},
  "externalWork": [{"kind": "writeMarkdown", "state": "pending"}]
}
```

Same-key retry after a lost response returns the original identities even when the original revision is now old. A different operation on revision 4 returns a conflict. An invalid second destination commits neither destination.

### Example · schedule preview

POST /v1/plans/preview accepts a local date range, template revisions, selected tasks, locks and constraints. Return proposal ID, expiry, base revisions, changes with before and after, conflicts and unplaced reasons. POST /v1/plans/{id}/approve accepts only an owner-reviewed proposal with matching versions. A changed selection produces a fresh preview. Expired or conflicted proposals leave all blocks untouched.

### Example · report

POST /v1/metrics/query selects a definition and version, time zone, from, exclusive to, mode selector, filters and grouping. Return each bucket's value, unit, numerator, denominator, coverage, excluded and unknown time, reason for null, source revision and authorized evidence cursor. Reject an incompatible unit or grouping. The server selects data scope independently of client-supplied filters.
