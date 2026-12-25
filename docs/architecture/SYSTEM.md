# System architecture

[Documentation map](../README.md) · [API](API.md) · [Database](DATABASE.md) · [Security](SECURITY.md)

This is the target design. The phases, owner controls and existing stack are agreed. Component boundaries, proposed tables, commands and transport names are engineering proposals to verify during implementation.

## Current baseline

| Boundary | Evidence in the repository | Consequence |
|---|---|---|
| Graphite web | [Routes](../../src/components/graphite/routes.ts), [workspace page](../../src/components/workspace-page.tsx), [store](../../src/services/workspace.ts) | Preserve the 13 URLs, 34 views, keyboard access and responsive navigation. |
| Persistence | [Local](../../src/services/local.ts), [server](../../src/services/server.ts), [validation](../../src/services/model.ts) | IndexedDB is a separate demo. Connected writes currently replace a revisioned workspace. |
| Python | [API](../../backend/api.py), [models](../../backend/models.py), [database](../../backend/db.py) | Single owner, loopback service, no public authentication. |
| Storage | [Record split](../../backend/migrations/versions/002_records.py) | Task, subtask and reminder rows coexist with remaining JSONB. |
| Integrations | [Worker](../../backend/worker.py), [vault](../../backend/vault.py) | Outbound Telegram polling and local file access depend on the host. |

## Proposed topology

```mermaid
flowchart TB
    B[Graphite web] --> T[Typed workspace boundary]
    T -->|connected| H[FastAPI routes]
    T -->|separate demo| I[IndexedDB demo]
    H --> S[Application services and policy]
    W[Workers] --> S
    S --> P[(PostgreSQL)]
    P -->|committed jobs| W
    W --> G[Telegram]
    G -->|polled updates| W
    W --> V[Local vault and file adapter]
    W --> A[Authorized provider adapters]
    V <--> F[Markdown and assets]
```

Start with a modular Python service and separate worker processes using the same application services. This keeps atomic changes within one database while allowing jobs to outlive a browser request. No additional broker is required by this design. Revisit deployment boundaries only with measured demand.

| Layer | Owns | Must preserve |
|---|---|---|
| Next.js and Graphite | Thin routes, shared sheets, views, interaction and state previews | No direct database, provider secrets or identity backend. |
| TypeScript workspace adapter | Input validation, drafts, pending state, legacy mapping and query refresh | Typed persistence and existing data compatibility. |
| FastAPI and Pydantic | Transport, validated request and response models, access scope, errors | Thin handlers. Validate even internal inputs. |
| Python application services | Commands, approvals, invariants, idempotency and transaction boundaries | The same decisions for web, bot, sync, automation and Agent. |
| SQLAlchemy and Alembic | Typed repositories, revisions, queries and staged schema changes | One commit per change set. Migrations are versioned and reversible where feasible. |
| Workers | Due occurrences, delivery attempts, file operations, imports and projections | Retry safely and report partial external effects. |
| Reporting | Versioned formulas and reproducible projections | Rebuildable caches. All reads obey visibility scope. |

## Deployment stages

1. **PC and web, phases 1–10.** Keep the current API on loopback and the web app on the trusted machine. Local worker availability depends on the host. Use Telegram as an optional private remote path. The browser does not acquire arbitrary filesystem or shell access.
2. **Authenticated VPS, phase 11.** Provision identity, device sessions, protected transport, recoverable backups and scoped synchronization before remote access. Use a local authorized adapter for files and CLI capabilities. Rehearse transfer and switch one writer and one poller at a time. Preserve the previous copy for rollback.
3. **Offline and native, phases 12–13.** Introduce an owner-scoped durable replica, mutation queue and device status. Desktop adds permitted directories, startup, tray, global shortcuts and notifications. Phone focuses on QuickNote, activities, workouts and common actions. Web access remains supported.

## A write through the system

A conversion request contains a source revision and selected destinations. The service checks permissions, validates all outputs, persists them with links and events, then commits. Workers reconcile portable files and notify subscribers. The UI distinguishes committed data, pending external work and an external failure. See [events](EVENTS.md) and [synchronization](SYNCHRONIZATION.md).

## Operational signals

Surface last successful backup, worker heartbeat, due queue age, retry backlog, last successful connector sync, unresolved conflicts and last projection revision. Keep diagnostics free of private payloads. Preserve existing Chrome click-to-render checks for navigation. Separate browser timing from server latency and worker delay. Establish numerical service targets from measured workloads.
