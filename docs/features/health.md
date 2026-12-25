# Health and personal measurements

[Requirements](../product/REQUIREMENTS.md) · [Roadmap](../implementation/ROADMAP.md) · [Acceptance](../implementation/ACCEPTANCE_CRITERIA.md)

**Decisions** Q13, Q30, Q58–64 · **Surface** Health overview, Activity and Trackers · future design

## User flow

Choose visible metrics, enter observations or review an import. Open a day to inspect its source, correct an error or remove an accidental duplicate. Pin selected observations to Overview.

## Records and dependencies

Optional source connections, dated observations, source identity, measured units, quality or subjective rating, body measurements and private file links. Preserve existing diary fields.

Depends on [activities](activities.md), [trackers](trackers.md), [fitness](fitness.md) and file permissions.

## Requirements and acceptance

| ID | Phase | Required behavior | Acceptance example |
|---|---|---|---|
| HLTH-01 | 8 · P1 | Support steps, distance, active time, sleep intervals and subjective quality, body measures, workouts, mood, stress, motivation, energy, hydration, resting and other heart rates and lifestyle measures. | A diary walking flag never becomes a step count. Missing energy stays unmeasured. Unused groups can be hidden. |
| HLTH-02 | 8 · P1 | Keep manual and device provenance. Reconcile overlapping sources before combining them. Use one shared sleep history. | An imported sleep interval matching a manual record is flagged for reconciliation. It is never subtracted twice. |
| HLTH-03 | 8 · P1 | Default sensitive metrics to restricted access. Support selective local retention and per-device visibility. | A disallowed device sees no private measurement in reports, search or previews. |
| HLTH-04 | 14 · P2 | Defer dedicated food logging and nutrient features. Decide device connectors separately. | The initial Health release has no nutrition prompts, defaults or tracking obligations. |

## Exceptions and recovery

Do not derive health claims from missing readings. Display estimates as estimates. Preserve original sources and corrections independently. A disconnected service must leave manual recording available.
