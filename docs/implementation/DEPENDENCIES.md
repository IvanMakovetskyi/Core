# Delivery dependencies

[Roadmap](ROADMAP.md) · [Requirements](../product/REQUIREMENTS.md) · [Open decisions](../product/OPEN_QUESTIONS.md)

The release order is fixed by Q86. The table distinguishes prerequisites for a working capability from optional later integrations.

| Work | Requires first | Safe early behavior |
|---|---|---|
| Foundation | Existing contract inventory, synthetic fixtures, versioned migration and rollback design | Keep the workspace adapter and separate demo until compatibility is demonstrated. |
| Project, goal and task relations | Stable IDs, categories, graph consistency checks and command history | Use task, milestone and manual progress sources. Attach tracker sources when available. |
| Historical planning | Versioned tasks, zones and source precision | Preserve current overlap behavior. Record plan revisions before comparing actuals. |
| Effective time | Interval arithmetic, sleep, roles, gap resolution and completeness | Treat active periods as Normal until mode history is available. Validate calculations with fixtures before UI expansion. |
| QuickNote results | Destination commands, file staging and idempotency | Keep existing capture available from day one. Expense conversion uses the compatible single ledger until phase 9. |
| Notifications | Durable occurrence IDs, worker receipts and access checks | In-app and configured Telegram first. Apply mode suppression before modes ship. |
| Sunday and Overview | Saved routine runs, planner diff, metrics and snapshots | Provide a manual step for a future module. Never render sample health or provider data. |
| Hybrid editor | Portable file reconciliation, conflict base, drawing identity | Preserve plain Markdown and existing paths during cutover. |
| Advanced analytics | Shared calculation library, visibility propagation and history | A missing source is unavailable. Add each adapter with its domain. |
| Health and finance | Typed observations, policy-controlled assets, account and unit decisions | Apply privacy and finance protections locally before remote device identity ships. |
| Agent and automation | Typed commands, scoped grants, approval, simulation and durable worker | Keep local commands useful. A model is never required for manual work or deterministic scheduling. |
| Remote host | Owner authentication, protected transport, verified backup, restore test and scoped connectors | Keep all browser service traffic local until the remote gate passes. |
| Device replicas | Ordered feed, tombstones, conflict UI, stable file versions and revocation | Expose pending state. Preserve the separate demo origin. |

## Avoiding circular dependencies

- Define the task, project and goal identifiers together. Add the edges and rollups after each type can be saved independently.
- Finalize interval math before using it for Review, goals, scheduling history or Agent answers. The P0 calculator is the basis for the phase 7 query builder.
- Reserve an attachment ID before linking an illustration. A note can render a placeholder while its preview is pending. No drawing needs a preexisting note.
- Give an approved plan change a dedicated service independent of the Agent. Routines, manual planning and future model proposals use the same service.
- Use permission checks at local service boundaries from the beginning. Phase 11 adds remote identity while preserving command permissions.

## Design dependencies

[Graphite handoff](../design/handoffs/app/README.md) covers the 13 existing routes. Future Health, new mode controls, native desktop affordances and phone-specific experiences need compatible design work when scheduled. Do not invent route registrations or replace approved screens in the documentation phase.
