# Custom trackers

[Requirements](../product/REQUIREMENTS.md) · [Roadmap](../implementation/ROADMAP.md) · [Acceptance](../implementation/ACCEPTANCE_CRITERIA.md)

**Decisions** Q9, Q64 · **Surface** Review, Settings and domain-specific entry points

## User flow

Define a tracker such as chess rating in Logic. Enter a value, link a goal and pin a chart. Edit a historical value and inspect the resulting change. Reuse the tracker in a routine.

## Records and dependencies

Definition versions, category, input type, unit, frequency, aggregation, target, display, reminder, source permissions, missing policy and formula dependencies. Observations have time, source, revision and optional file.

Depends on [metrics](../product/METRICS.md), [goals](goals.md), modes and reminders.

## Requirements and acceptance

| ID | Phase | Required behavior | Acceptance example |
|---|---|---|---|
| TRACK-01 | 7 · P1 | Support yes/no, integer, decimal, rating, duration, clock time, single or multiple choice, text, photo, counter and calculated value across all six categories. | A zero counter and false answer are recorded values. An unanswered field stays unknown. |
| TRACK-02 | 7 · P1 | Configure daily or multiple observations, sum, average, latest, counts and targets where meaningful. Assign source, mode, reminder and chart. | Record two cups and one cup. Daily sum is three, a disabled day creates no miss and no automatic zero. |
| TRACK-03 | 7 · P1 | Version definitions and keep corrected history. Detect circular formulas and incompatible units. | Change a unit without a conversion. Historical values are labeled separately. A formula referencing itself cannot be saved. |
| TRACK-04 | 7 · P1 | Connect observations to goals, routines, statistics and alerts. Deduplicate imported observations by source. | Reimport a measurement twice. One observation contributes to its goal. |

## Exceptions and recovery

Disallow meaningless aggregations such as averaging text. Calculated fields use a restricted expression vocabulary with input visibility checks. Recompute dependent periods after corrections. Preserve the distinction between explicit zero, absent, excluded and inaccessible.
