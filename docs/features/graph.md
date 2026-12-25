# Knowledge graph and relationships

[Requirements](../product/REQUIREMENTS.md) · [Roadmap](../implementation/ROADMAP.md) · [Acceptance](../implementation/ACCEPTANCE_CRITERIA.md)

**Decisions** Q48–51 · **Surface** Knowledge graph `/graph` · KG

## User flow

Start in knowledge-only view. Select a node, inspect its local neighborhood, follow an edge or open a missing reference. Review suggestions before creating persistent relationships.

## Records and dependencies

Edge IDs, relation type, source and destination anchors, provenance, approval state, confidence where applicable and optional display layout. Search indexes and inferred matches are rebuildable.

Depends on [knowledge](knowledge.md), [access policy](../architecture/SECURITY.md) and typed entity links.

## Requirements and acceptance

| ID | Phase | Required behavior | Acceptance example |
|---|---|---|---|
| GRAPH-01 | 6 · P1 | Offer Knowledge, Local, Projects, Personal and Everything views with filters and clustering. Limit all traversals to permitted entities. | A restricted journal note contributes no label, edge, count or suggestion to an unauthorized graph. |
| GRAPH-02 | 6 · P1 | Support typed links, unlinked mentions, isolated notes, missing references and approved suggestions. | Dismiss a shared-tag suggestion. Reopening shows no new permanent edge. Approving a different one creates a traceable relation. |
| GRAPH-03 | 6 · P1 | Synchronize portable links where representable and preserve internal references during renames. | Opening a renamed note from a task follows the correct target. Removing it leaves a recoverable missing reference. |

## Exceptions and recovery

An edge cycles legally in a knowledge graph. Bound traversal by visited IDs. Project ancestry and task dependencies remain acyclic. A suggestion is never proof of a relationship. Prevent private context leaking through shared indexes.
