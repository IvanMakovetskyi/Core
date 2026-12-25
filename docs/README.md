# core · Product and engineering guide

**Phase 0 · Documentation only.** The owner approved a personal life management system for one person, starting with the web application and a backend on the main PC. This package records the 90 discovery decisions and describes the target system. [Implementation status](../IMPLEMENTATION_STATUS.md) records what has actually been built and verified.

## Where to start

| If you want to… | Open |
|---|---|
| Review the product direction | [Vision](product/VISION.md) and [eight end-to-end flows](product/USER_FLOWS.md) |
| See what ships first | [Roadmap](implementation/ROADMAP.md) and [backlog by phase](implementation/BACKLOG.md) |
| Find a feature and its acceptance examples | [Requirements register](product/REQUIREMENTS.md) with 22 linked feature specifications |
| Check a previous answer or unresolved choice | [Decision register](product/DECISIONS.md) and [open questions](product/OPEN_QUESTIONS.md) |
| Understand the concepts and rules | [Domain model](product/DOMAIN_MODEL.md), [business rules](product/BUSINESS_RULES.md) and [metrics](product/METRICS.md) |
| Plan a service change | [System](architecture/SYSTEM.md), [database](architecture/DATABASE.md), [API contract](architecture/API.md) and [events](architecture/EVENTS.md) |
| Protect and move data | [Storage](architecture/STORAGE.md), [synchronization](architecture/SYNCHRONIZATION.md), [security](architecture/SECURITY.md), [integrations](architecture/INTEGRATIONS.md) and [backups](architecture/BACKUPS.md) |
| Prepare a release | [Dependencies](implementation/DEPENDENCIES.md), [migration](implementation/MIGRATION.md) and [acceptance criteria](implementation/ACCEPTANCE_CRITERIA.md) |
| Check existing app behavior or visuals | [Operating instructions](../README.md), [repository conventions](../AGENTS.md) and [approved Graphite handoff](design/handoffs/app/README.md) |

## First release in one minute

Capture a thought on desktop or Telegram. Turn it into a task and a note. Link a project and goal, plan one or more blocks, then record actual time independently. Review where the day went, preserve unmeasured values and plan next week. Take a vacation without creating work for the day you come back.

The first release retains local files, PostgreSQL, the separate IndexedDB demo, Obsidian and Telegram. The PC must be running for its workers to operate. Automated scheduling is optional and always needs approval. Advanced knowledge, analytics, training, finance and Agent capabilities follow before the later VPS and device phases.

## Using this specification

1. Start with the phase and its requirement IDs. Open the linked feature, shared rules and affected design contract. Use the current status for baseline evidence.
2. Distinguish agreed behavior from engineering proposals. Database relations, endpoint names and examples describe future contracts. No application, file migration, deployment or personal-data operation follows automatically from this documentation.
3. Keep existing behavior and saved data compatible until a replacement has evidence. Continue to use the unmodified design handoff for visual decisions. Document unresolved differences before changing an affected surface.
4. When a requirement changes, update its example, the decision record and both indexes. Keep IDs stable. Attach verification evidence only after a real check.
