# Reviews and snapshots

[Requirements](../product/REQUIREMENTS.md) · [Roadmap](../implementation/ROADMAP.md) · [Acceptance](../implementation/ACCEPTANCE_CRITERIA.md)

**Decisions** Q14, Q31, Q65, Q68–70 · **Surface** Review `/review` · RV, Stats, Sunday and Wall

## User flow

Review the elapsed day, resolve gaps, reflect on priorities and record decisions. On Sunday compare the prior week and configure the next. Save a snapshot. Reopen it later to compare the original with a current recalculation.

## Records and dependencies

Draft, period, zone, mode filter, questions, responses, decisions, source revision, metric versions, values, coverage, linked records and approved plan reference. Retain personal observations alongside calculated results.

Depends on [analytics](analytics.md), [routines](routines.md), [time accounting](../product/METRICS.md).

## Requirements and acceptance

| ID | Phase | Required behavior | Acceptance example |
|---|---|---|---|
| REV-01 | 5 · P0 | Provide daily and weekly reviews of planned versus achieved work, effectiveness, categories, goals and open commitments. Include available money and training summaries. | A day with no sleep observation shows uncertainty. Late tasks appear for triage without automatic rescheduling. |
| REV-02 | 5 · P0 | Store immutable finalized results, written reflections and decisions. Retain original and offer labeled recalculation. | Correct an activity after finalization. The original result stays unchanged and the recalculation cites the revised source. |
| REV-03 | 5 · P0 | Preserve Sunday, Habits, Radar, Decisions, Stats, Wall and focus history. Resume saved Sunday progress. | Reload after selecting next week’s tasks. IDs and draft placements survive without committing them. |
| REV-04 | 7 · P1 | Support monthly and yearly reviews, custom questions, extended comparisons and saved inquiries. | A year view includes January when opened in June. A question edited in June leaves prior answers readable. |

## Exceptions and recovery

Keep an interrupted draft separate from a finalized snapshot. If a record becomes private, redact its drill-down and affected sensitive values for unauthorized viewers. Restoration preserves the original calculation version. Unsupported historical recalculations must say why.
