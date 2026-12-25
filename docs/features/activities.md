# Actual activity and sleep

[Requirements](../product/REQUIREMENTS.md) · [Roadmap](../implementation/ROADMAP.md) · [Acceptance](../implementation/ACCEPTANCE_CRITERIA.md)

**Decisions** Q8, Q15, Q19–20, Q24–30, Q38–39 · **Surface** Calendar, Overview, Tasking and Review

## User flow

Start, pause, resume and stop a timer, enter past work, confirm or adjust a proposed interval from a plan, or select a gap. Edit boundaries and inspect affected totals. Add secondary activities to a primary interval.

## Records and dependencies

Record actual intervals with start, end, source, primary or secondary role, effective classification, optional task, block, project and purpose. Record sleep separately. Keep original planned and elapsed durations.

Depends on [time accounting](../product/METRICS.md), categories and interval history.

## Requirements and acceptance

| ID | Phase | Required behavior | Acceptance example |
|---|---|---|---|
| TIME-01 | 3 · P0 | Support all four capture methods. Preserve pauses and elapsed time beyond estimates. Resume an active timer after restart. | Work 35 minutes on a 25-minute target with a separate 5-minute pause. Credit 35 minutes across disjoint periods. |
| TIME-02 | 3 · P0 | Attribute primary time once. Keep independent secondary durations for multitasking and expose unresolved overlaps. | Walk for 60 minutes with 45 minutes of secondary learning. Credit 60 minutes to primary effectiveness, with 45 visible separately. |
| TIME-03 | 3 · P0 | Record effective time by category including chosen restorative rest. Record ineffective time explicitly or derive gaps. Capture intent without a media history. | A learning video and doomscrolling can have different classifications. Filling 20 minutes of a gap with logged distraction increases coverage only. |
| TIME-04 | 3 · P0 | Support dated sleep, naps, cross-midnight spans and corrections. Separate missing values from zero. | A 23:00–07:00 sleep contributes one hour and seven hours to adjacent ordinary days. A missing end prevents a final rate. |
| TIME-05 | 3 · P0 | Link completion to existing time or leave time unmeasured. Retain original planned history on edits. | Finish a task twice through a retried request. It has one transition and no fabricated duration. |

## Exceptions and recovery

Offer to split overlapping primaries or mark one secondary. Keep unresolved measurements visible until reconciled. A timer left running through an outage needs review if its boundaries are uncertain. Tracking-disabled periods do not become gaps.
