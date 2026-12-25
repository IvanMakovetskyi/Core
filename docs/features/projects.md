# Projects and milestones

[Requirements](../product/REQUIREMENTS.md) · [Roadmap](../implementation/ROADMAP.md) · [Acceptance](../implementation/ACCEPTANCE_CRITERIA.md)

**Decisions** Q18, Q35, Q85 · **Surface** Projects and goals `/projects` · PR

## User flow

Open a root, expand a branch and select a project. Add milestones or tasks, attach resources, then inspect time, costs and progress. Move a branch with a preview of affected rollups.

## Records and dependencies

Project with parent, description, status, dates, category defaults and goal links. Ordered milestones have IDs, dates, completion state and related tasks. Link notes, expenses and actual time by stable identity.

Depends on [domain model](../product/DOMAIN_MODEL.md) and category registry.

## Requirements and acceptance

| ID | Phase | Required behavior | Acceptance example |
|---|---|---|---|
| PROJ-01 | 2 · P0 | Support arbitrary-depth nesting, multiple roots and moving entire branches. Reject cycles transactionally. | Move a twelve-level branch. All descendants remain linked. Moving its root below a descendant fails. |
| PROJ-02 | 2 · P0 | Track milestones, including undated ones, separately from tasks. Link one project to multiple goals. | Complete a milestone without completing its linked tasks. Each affected goal uses its own progress rule. |
| PROJ-03 | 2 · P0 | Roll up distinct descendant tasks, outcomes, actuals and expenses when available. Show direct versus inherited values. | A shared work session linked from two paths contributes once. A project without eligible work displays no completion ratio. |
| PROJ-04 | 2 · P0 | Preserve history when archiving. Preview the disposition of children and open work before destructive changes. | Cancel a removal preview. All links, deadlines and membership stay intact. |

## Exceptions and recovery

Do not infer historical project membership from a current parent after a move. Use the effective relation at the time or label a current-structure report. Missing source modules yield an unavailable measure. Archived branches remain addressable from historical reports.
