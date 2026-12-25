# Overview and widgets

[Requirements](../product/REQUIREMENTS.md) · [Roadmap](../implementation/ROADMAP.md) · [Acceptance](../implementation/ACCEPTANCE_CRITERIA.md)

**Decisions** Q6, Q16, Q65–68 · **Surface** Overview `/dashboard` · OV and Fold

## User flow

Open today, inspect Next, start or complete work, type to capture, expand a stat and follow its source. Return to the previous planner position. Keep the ring and column, divider, Clear and existing keyboard access.

## Records and dependencies

Read projections for local day, commitments, activity, coverage, category shares, goals, inbox and available observations. Store layout separately from observations.

Depends on [metrics](../product/METRICS.md), [planner](calendar.md) and current mode.

## Requirements and acceptance

| ID | Phase | Required behavior | Acceptance example |
|---|---|---|---|
| HOME-01 | 5 · P0 | Show today’s plan, running activity, effective duration, coverage, category distribution, commitments, task and weekly progress. Keep existing Money, Week, Goals, Energy and Notes accessible. | With no planned blocks, recorded hours remain visible. Without an energy observation the panel says unmeasured. |
| HOME-02 | 5 · P0 | Offer return-from-absence and current routine actions without blocking today. Use the same editors and undo as the source modules. | Move a block here, inspect Calendar, undo there and reload. Both planners agree. |
| HOME-03 | 7 · P1 | Configure widget order, visibility, comparisons, selected records, custom charts and layouts by mode. Preserve Graphite expanding panels. | Pin a chart to Weekend. Normal keeps its layout and the same filter returns the same result in Review. |
| HOME-04 | 7 · P1 | Offer category, time, task, goal, project, habit, routine, QuickNote, sleep, money, health and body widgets as sources become available. | An unavailable source retains its configuration with a clear empty or disconnected state. |

## Exceptions and recovery

Load the current day independently of failed panels. Keep stale values labeled with their measurement time. A new widget may require a design extension. Preserve existing shortcut destinations or show the revised binding explicitly.
