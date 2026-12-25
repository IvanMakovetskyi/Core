# Goals and progress

[Requirements](../product/REQUIREMENTS.md) · [Roadmap](../implementation/ROADMAP.md) · [Acceptance](../implementation/ACCEPTANCE_CRITERIA.md)

**Decisions** Q18, Q35–36 · **Surface** Projects and goals `/projects` · PR

## User flow

Choose an outcome, choose its evidence, preview the calculation and save. Open a progress point to inspect the contributing observations. Close, extend or revise the target with a history entry.

## Records and dependencies

Goal, reason, target date, metric source, baseline, direction, target value, unit, evaluation window and progress history. Direct task and project relationships are optional.

Depends on [metrics](../product/METRICS.md) and project links.

## Requirements and acceptance

| ID | Phase | Required behavior | Acceptance example |
|---|---|---|---|
| GOAL-01 | 2 · P0 | Support numeric, increasing, decreasing, accumulated, frequency, completion, milestone and explicit manual goals. | For a decreasing goal from 80 to 70, measuring 75 yields 50%. Three of five equal milestones yields 60%. |
| GOAL-02 | 2 · P0 | Allow direct task links, multiple projects and shared contributors. Deduplicate by source ID in each goal. | One completion linked directly and through a project counts once in that goal. |
| GOAL-03 | 2 · P0 | Show current value, target, period, unit, as-of time and measured or manual origin. Preserve past targets. | Change the goal after a weekly snapshot. Opening the original still shows its old target. |
| GOAL-04 | 2 · P0 | Enable each source as its module becomes available. Keep the definition when disconnected. | A goal linked to an unavailable measurement shows unknown until an observation arrives. |

## Exceptions and recovery

Zero denominators and missing baselines require correction. Allow manual observations explicitly labeled as such. A missed frequency window remains historical. A newly edited target cannot manufacture a prior achievement.
