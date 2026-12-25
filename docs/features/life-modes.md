# Life modes and returning after time off

[Requirements](../product/REQUIREMENTS.md) · [Roadmap](../implementation/ROADMAP.md) · [Acceptance](../implementation/ACCEPTANCE_CRITERIA.md)

**Decisions** Q16, Q21, Q31, Q34 · **Surface** Settings, Calendar, Review and notification policy

## User flow

Select Normal, Weekend, Vacation, Recovery or a custom mode. Apply now, for a range or on a repeating schedule. Preview affected expectations and reminders. At return review outstanding items in groups and start today.

## Records and dependencies

Mode definition and version, local calendar rules, effective intervals, manual overrides, module policies, alert exceptions, tracking policy and statistical inclusion. Retain the policy applied to each historical interval.

Depends on workspace time zone, [metrics](../product/METRICS.md) and recurrence engine.

## Requirements and acceptance

| ID | Phase | Required behavior | Acceptance example |
|---|---|---|---|
| MODE-01 | 5 · P0 | Configure tracking, routines, planning prompts, habit expectations, reviews, streak treatment and allowed reminders independently. | A repeating Weekend allows gym logging and suppresses a work routine. Voluntary use remains possible. |
| MODE-02 | 5 · P0 | Vacation defaults to no tracking, obligations, automatic prompts or streak penalties. Pause eligible recurring work without creating a backlog. | After a week away there are no fabricated failures, ineffective hours or seven accumulated morning prompts. |
| MODE-03 | 5 · P0 | Offer Respect modes, Ignore modes and Custom selection for reports. Retain original records when policies change. | Compare a week both ways. An untracked day stays unknown even when included. |
| MODE-04 | 5 · P0 | Offer recovery after absence with grouped tasks, captures, uncategorized spending, projects and routines. Allow batch decisions or skipping recovery. | Return after 21 days, postpone three selected tasks and open today without clearing anything else. |

## Exceptions and recovery

Proposed precedence is a manual selection over a dated range over a repeating rule over Normal. Resolve equal-priority collisions before activation. A cutover inside a running activity prompts review of the interval. Keep essential persistence and explicit manual edits available while passive tracking is off.
