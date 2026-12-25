# Routines and Sunday planning

[Requirements](../product/REQUIREMENTS.md) · [Roadmap](../implementation/ROADMAP.md) · [Acceptance](../implementation/ACCEPTANCE_CRITERIA.md)

**Decisions** Q6, Q14, Q41, Q45 · **Surface** Review Sunday, Overview and linked tools

## User flow

Choose a template, configure weekdays, conditions and steps, then start a run. Morning can collect sleep and energy, review priorities and open the day. Sunday opens the previous week, inbox, commitments, finance, projects, workouts, templates, time allocation and plan preview.

## Records and dependencies

Version a routine definition and ordered step definitions. Each scheduled or manual run pins a version, step state, draft answers, linked actions, due window and completion times.

Depends on [calendar](calendar.md), [reviews](review.md), [life modes](life-modes.md) and step destinations.

## Requirements and acceptance

| ID | Phase | Required behavior | Acceptance example |
|---|---|---|---|
| ROUT-01 | 5 · P0 | Allow required, optional and conditional steps, instructions, time estimates, questions, recurrence and module actions. Provide skip and postpone controls. | Skip an optional step. A missing required answer is highlighted before finalization. A false condition creates no debt. |
| ROUT-02 | 5 · P0 | Save progress after each step. Resume the same run after reload and keep past answers when templates change. | Leave Sunday halfway, revise its template and restart. Resume the original version without repeating a completed action. |
| ROUT-03 | 5 · P0 | Open real modules and return to the correct step. Support manual substitutes for unavailable integrations. | A disconnected bank leaves manual review available. An unavailable training module can be omitted. |
| ROUT-04 | 5 · P0 | Keep draft planning separate from committed changes. Require final approval of any generated plan. | Cancel the last step. No proposed blocks are applied. Previously confirmed inbox edits remain visible. |

## Exceptions and recovery

An interrupted run retains draft progress. A completed external action cannot be undone by simply stepping backward. Show affected records and use their normal undo path. At return from absence offer one current run, with older missed runs available for inspection.
