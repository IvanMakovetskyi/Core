# Calendar and planning

[Requirements](../product/REQUIREMENTS.md) · [Roadmap](../implementation/ROADMAP.md) · [Acceptance](../implementation/ACCEPTANCE_CRITERIA.md)

**Decisions** Q19–20, Q39–43, Q45 · **Surface** Calendar `/calendar` · CA and Overview planner · OV

## User flow

Place a task on a day, divide it into blocks and compare estimates with scheduled time. Overlay actuals. At week setup choose a template per day, edit this week, optionally request suggestions and approve a reviewed diff.

## Records and dependencies

Task blocks and standalone events carry start, end, zone and lock. Retain plan revisions, availability, preferred hours, category targets and versioned template assignments. The proposal stores its input revision and full diff.

Depends on [tasks](tasks.md), workspace clock, [activities](activities.md) for comparison and [modes](life-modes.md) for exclusions.

## Requirements and acceptance

| ID | Phase | Required behavior | Acceptance example |
|---|---|---|---|
| PLAN-01 | 3 · P0 | Support multiple blocks per task, free events, overlaps, locks, conflict indicators and independent resizing. Keep deadline separate. | Schedule 2 + 3 + 3 + 4 hours for one 12-hour task. Resize the first across a neighbor. Only that block changes. |
| PLAN-02 | 3 · P0 | Switch Planned, Actual and Comparison. Filter tasks, events, routines, habits, reminders, deadlines, focus reservations, availability, modes, sleep and activities as available. | Hide events and show actuals. The underlying plan and deadline remain unchanged. |
| PLAN-03 | 3 · P0 | Version reusable day and week templates with fixed commitments and flexible windows. Distinguish availability from work. | Customize Tuesday on a template. Existing days keep their earlier configuration. |
| PLAN-04 | 3 · P0 | Make scheduling optional. Generate deterministic proposals considering priorities, deadlines, dependencies, estimates, commitments, breaks, preferred hours, capacity, targets and available history. | A blocked task and locked event are preserved. Unplaced work includes a reason. Disabled scheduling yields no proposal. |
| PLAN-05 | 3 · P0 | Always require owner approval before applying generated changes. Revalidate locks and revision. Apply the selected diff atomically with undo. | Reject, expire or stale a proposal. Zero blocks move. Approve a fresh preview, undo and reload to recover the previous plan. |

## Exceptions and recovery

Plan revisions preserve the comparison baseline. No activity is created by an elapsed block. A manual overlap remains legal. A proposed collision is disclosed and never silently repaired by moving neighbors. Recalculating a proposal invalidates earlier approval.
