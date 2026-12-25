# Statistics and analysis

[Requirements](../product/REQUIREMENTS.md) · [Roadmap](../implementation/ROADMAP.md) · [Acceptance](../implementation/ACCEPTANCE_CRITERIA.md)

**Decisions** Q8, Q27, Q31, Q57, Q65–69 · **Surface** Review, Overview and module reports

## User flow

Open a preset, change period, compare cohorts and drill down to contributors. Save a question, pin it to a dashboard or use it in a review. For example, compare weekly primary Logic duration over six months with the previous six months.

## Records and dependencies

Versioned metric definition, query, source dimensions, filters, zone, mode policy, group, aggregation, comparison, visualization and pinned destinations. Store source revision and coverage with results.

Depends on [metric definitions](../product/METRICS.md), [events](../architecture/EVENTS.md) and authorized source records.

## Requirements and acceptance

| ID | Phase | Required behavior | Acceptance example |
|---|---|---|---|
| STAT-01 | 5 · P0 | Compute shared daily and weekly measures with precise interval splitting, coverage and all three mode filters. Provide record drill-down. | An hour crossing midnight appears in both days in proportion. Overview and Review agree at identical scope. |
| STAT-02 | 7 · P1 | Support day, yesterday, week, month, quarter, year, rolling 7/30/90/365, all history, life periods and custom ranges. Compare previous, prior year, weekday, before/after, target, baseline and planned/actual. | Compare the same month last year and drill into a changed week. Returned contributors reproduce the total. |
| STAT-03 | 7 · P1 | Build saved charts from allowed sources, filters, groups and aggregations. Offer area, line, bar, stacked, donut, heatmap, radar, scatter, distribution, ring, timeline, table, indicator and Graphite grain views. | Pin a chart, change a filter on a copy and reload. The original definition is intact. |
| STAT-04 | 7 · P1 | Offer domain reports on task accuracy, calendar adherence, project investment, money, training, knowledge, goals and routines as sources become available. | A disabled source shows unavailable. It never generates a flat zero trend. |
| STAT-05 | 14 · P2 | Detect patterns, correlations, anomalies and forecasts. Include observation counts, scope, supporting evidence, uncertainty and optional explanations. | Insufficient observations suppress a claim. A proposed work-hour change remains uncommitted until approved. |

## Exceptions and recovery

Distinguish missing observations from genuine zero counts. Hide private contributors and recompute for the permitted subset. Resolve stale caches before finalizing a review. Never infer causation, sleep quality, energy, reading counts or an unrecorded reason from unrelated measures.
