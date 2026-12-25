# Measurement rules and worked examples

[Activity entry](../features/activities.md) · [Reports](../features/analytics.md) · [Snapshots](../features/review.md)

## M01 · Time accounting

1. Choose local date boundaries in the report zone. Convert to half-open UTC intervals [start, end). Use elapsed seconds. A day may span 23, 24 or 25 hours. Clip today at the as-of instant. Never classify future time as a gap.
2. Split intervals at report, hour, day, mode and pause boundaries. Union overlaps within a class. Keep exclusions and untracked intervals as distinct totals. A hidden or inaccessible interval must not be misclassified as inactivity.
3. Respect modes excludes configured time off. Ignore modes includes all available observations and discloses untracked portions. Custom selects modes explicitly. No view invents records during tracking-off time. Explicit observations during such time can appear in an inclusive report without filling the surrounding unknown time.
4. From the included and assessable timeline T subtract the union of recorded sleep and naps S. W = T − S is eligible waking time. With incomplete sleep or contradictory primary intervals label the result provisional. Show the unresolved duration. A missing sleep record is never evidence of zero sleep.
5. For resolved waking spans, E is the union of effective primary intervals. I is explicitly ineffective primary time. G = W − E − I is the implicit waking gap. Secondary records remain queryable and contribute zero additional primary seconds. If two primaries conflict, count their shared span at most once and require resolution before final classification. Never silently assign sleep and activity to the same instant.
6. Ineffective time = I + G. Effectiveness = 100 × E / W. Recording coverage = 100 × (E + I) / W. A zero or indeterminate denominator yields unavailable. Do not label a wholly unobserved day a measured failure. Show partial coverage and unknown periods alongside the score.
7. Sum eligible seconds before dividing when combining days. Never average daily percentages with different denominators. Round only for display. Provide source IDs and intervals for drill-down, including a gap's bounding records.

### Reference cases for tests

| Case | Expected result |
|---|---|
| 24 h, sleep 8 h, effective 11 h, explicit ineffective 1.5 h | W = 16 h, G = 3.5 h, total ineffective = 5 h, effectiveness = 68.75%, coverage = 78.125%. |
| Reclassify 30 min of that gap as doomscrolling | G = 3 h, I = 2 h, coverage = 81.25%, effectiveness unchanged. |
| Instead fill 30 min with restorative walking | E = 11.5 h, effectiveness = 71.875%. |
| One hour primary walk with one hour secondary learning | Health primary = 60 min, Logic secondary = 60 min, total effective = 60 min. |
| Recorded 50 effective hours of 80 weekdays, 6 of 32 on a tracked weekend | Respect an excluded weekend = 62.5%. Ignore = 56/112 = 50%. Custom weekend only = 18.75%. |
| Same weekdays, weekend entirely untracked | Inclusive view reports 50/80 observed waking hours and 48 untracked hours. No synthetic weekend score. |
| 23-hour local day, eight elapsed hours asleep | 15 eligible waking hours when fully tracked. |
| Work from 23:40 to 00:15 | 20 minutes on the first date and 15 on the second. |
| A 25-minute plan with 35 observed minutes | Record 35. Variance is +10. A pause contributes no active minutes. |

## M02 · Planning and delivery

Use the approved baseline revision selected for comparison and the same time scope for actuals. Distinguish a task estimate, sum of planned blocks, occupied calendar time (union), actual primary time, and outcome. Proposed definitions below are versioned calculation choices.

| Measure | Definition | Guard |
|---|---|---|
| Remaining work estimate | max(0, estimate − attributed actual) for open work | Show estimate overrun separately. No estimate means unknown. |
| Scheduled remaining | Future assigned duration less any explicitly removed portion | Do not subtract actuals twice. |
| Schedule adherence | Duration matching the intended task inside its planned union / planned union | 09:00–12:00 plan with work 09:00–10:15 and 10:45–11:30 gives 120/180 or 66.67%. |
| Estimation error | Attributed duration − original estimate, also relative to nonzero estimate | Completed untimed work is excluded with a count. |
| Postponements | Distinct confirmed moves later than the prior commitment | Ignore draft movement, edits within one gesture and replay. |
| Completion rate | Completed eligible instances / eligible commitments in the selected baseline | Show cancellations, skips, reopenings and unplanned completions separately. |
| Habit consistency | Satisfied / eligible recorded opportunities | Show unrecorded opportunities and paused periods separately. |
| Routine completion | Completed required applicable steps / applicable required steps | A skipped optional step never lowers it. |
| Goal progress | (value − baseline) / (target − baseline) for either direction | Show raw value and overachievement. Bound visual fill. Missing baseline or equal baseline and target needs a defined alternative. |
| Milestone goal | Completed eligible milestones / eligible milestones | No milestones yields unavailable. |

## M03 · Other domains

- **Finance.** Account balance = opening balance + signed posted movements. Income and spending exclude internal transfers. Apply refunds to their linked spending category. Unallocated spending remains in totals. Budget remaining = period limit + rollover + net reallocations − eligible net spending. Consolidation needs rate, pair and effective date. Savings rate requires positive income. Label projections separately.
- **Training.** Sum distinct active workout intervals after pauses. Per-exercise volume for comparable loaded sets = sum of external load × repetitions in one unit, with warmup inclusion stated. Show bodyweight, assisted, timed and distance measures separately. Best performances retain their contributing set IDs. Recovery and strength estimators require selected, versioned methods before display.
- **Knowledge.** Count distinct note creations, later revisions and accepted link changes separately. Exclude sync echoes and suggestions. Reading duration alone supplies no page count.
- **Insights.** State sample window, observation count, missingness, applicable modes, comparison baseline and supported sources. Separate correlation from cause. Suppress unsupported estimates. A forecast or inference may start a proposal, never a calendar edit.

## M04 · Reproducibility

A result records definition version, range, as-of instant, zone, mode filter, visibility scope, units, source revision, exclusions and uncertainty. Invalidate affected periods after correction, reclassification or link changes. Finalized reviews retain their original values and context. A rerun is a second labeled result.
