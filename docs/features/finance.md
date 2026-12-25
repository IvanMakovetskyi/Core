# Money and financial recovery

[Requirements](../product/REQUIREMENTS.md) · [Roadmap](../implementation/ROADMAP.md) · [Acceptance](../implementation/ACCEPTANCE_CRITERIA.md)

**Decisions** Q5, Q12, Q52–57 · **Surface** Money `/finance` · MO

## User flow

Enter an expense individually or preview a file. Review candidate duplicates, confirm actual payments, see immediate totals and classify one at a time. After an absence group unresolved merchants, preview bulk changes and save a rule.

## Records and dependencies

Accounts, balances, currencies, transactions, linked transfer legs, merchant normalization, categories, reusable rules, dated budgets, savings goals, debts and assets. Separate forecast entries from posted movements.

Depends on [metrics](../product/METRICS.md), import identity, [storage](../architecture/STORAGE.md) and explicit posting approval.

## Requirements and acceptance

| ID | Phase | Required behavior | Acceptance example |
|---|---|---|---|
| FIN-01 | 9 · P1 | Support accounts, opening balances, signed income, expenses, refunds, cash, credit, transfers, debts owed either way, savings and later asset types. | Move funds between two accounts. Both reconcile and aggregate income and spending remain unchanged. |
| FIN-02 | 9 · P1 | Support manual, QuickNote, Telegram, CSV and spreadsheet entry. Preserve amount, sign, original currency, reporting rate and date. Preview ambiguous rows and duplicate candidates. | Two genuine identical purchases can both be approved. Replaying the same import is idempotent. Missing rates leave conversion incomplete. |
| FIN-03 | 9 · P1 | Include uncategorized posted payments immediately. Support individual edits and reusable merchant rules before bulk suggestions. | Return after three months. Total spending includes unresolved purchases before any sorting. Reclassifying one changes category totals only. |
| FIN-04 | 9 · P1 | Provide weekly and monthly limits, percentage allocations, per-category rollover, lending between limits, pacing, goals, recurring templates and forecasts. | Shift 20 between limits. Total allocation and posted balance are unchanged. A warning does not block a real overspend. |
| FIN-05 | 9 · P1 | Connect transactions optionally to life areas, events and projects. Report income per work hour, project results, hobby costs, subscription use, health spending, runway, savings and patterns when supported. | A missing usage denominator yields unknown. A restaurant expense can also belong to Social without doubling spend. |
| FIN-06 | 9 · P1 | Support bulk grouping and reviewed suggestions after manual flows. Keep confirmed rules distinct from uncertain guesses. | Preview 37 matches, exclude one and apply. Undo restores 36 classifications without changing the ledger. |
| FIN-07 | 14 · P2 | Consider bank feeds, statements and receipt recognition after provider selection. Reconcile actuals against forecast templates. | A matched payment replaces the forecast contribution without creating a second posted expense. |

## Exceptions and recovery

Currency and bank choices await implementation. Never strip currency symbols and silently reinterpret value. Separate limits from actual funds. An intended purchase is a task. Repeated templates, proposed AI edits and imported drafts do not post without confirmation. Preserve existing single-ledger behavior until migration.
