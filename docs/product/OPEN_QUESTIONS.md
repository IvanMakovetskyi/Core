# Decisions reserved for implementation

[Approved decisions](DECISIONS.md) · [Delivery order](../implementation/ROADMAP.md)

The owner approved the product direction and ordering. These details remain open or have proposed engineering defaults. Resolve them at the relevant phase, record the outcome and update its tests. They do not block writing the specification.

| Ref | When | Decision to resolve | Current boundary or proposed default |
|---|---|---|---|
| O-01 | 1 | Backup location, custody, retention exceptions and recovery objectives | Use the approved retention pattern as a configurable starting point. Rehearse before handling personal records. |
| O-02 | 1–2 | Legacy field mappings and ambiguous personal categories | Preview candidate mappings. Keep original data and require separate approval before real migration. |
| O-03 | 2 | Automatic urgency curve, no-deadline score, threshold tie and legacy coordinates | Exact 0–100 axes are agreed. Proposed 50 threshold and 25/75 import values need fixture review. Preserve manual values. |
| O-04 | 2–4 | Repeated and missing local times, missing monthly dates, leap-day behavior and late reminder catch-up | Preview each resolved slot in the chosen zone. Never duplicate jobs silently. Avoid retrospective alert floods. |
| O-05 | 3–5 | Plan baseline for adherence, sleep confirmation, unresolved overlap handling and mode precedence | Keep input versions. Label ambiguity and provisional results. Use the worked examples before tuning. |
| O-06 | 4–6 | File size limits, permitted media types, vault subfolders and sync mappings for multiple task blocks | Preserve the existing root and unsupported fields. Require an explicit choice before lossy writeback. |
| O-07 | 5–7 | Default routine content, chart presets, aggregation eligibility and review questions | Offer editable defaults. Do not infer a personal schedule or targets. |
| O-08 | 6 | Hybrid editor, drawing model, renderer and mathematical expression support | Prove a lossless Markdown, source and preview round trip before selecting libraries. |
| O-09 | 8 | Exercise conventions, muscle weighting, estimated recovery and personal record estimators | Validate formulas and units before release. Keep raw data, subjective observations and estimates distinct. |
| O-10 | 9 | Banks, file formats, primary and supported currencies, rates and account opening balances | Explicitly deferred by the owner. Preserve historical cents and manual entry first. |
| O-11 | 10 | CLI invocation, isolation, provider models, costs, limits and consent granularity | General questions default to Codex CLI when configured. No silent transfer or automatic paid fallback. |
| O-12 | 11 | VPS, enrollment, identity implementation, backup destination and approved device scopes | No VPS currently provisioned. PC loopback first. Remote service requires a separate readiness check. |
| O-13 | 12–13 | Desktop wrapper, local database, OS support and phone packaging | Web remains primary. Full desktop and laptop, fast phone actions. No tablet-specific target. |
| O-14 | 14 | Statistical evidence thresholds, nutrition workflows, wearables and bank adapters | Choose with real requirements in their phase. No nutrition tracking in the initial Health module. |

## How to settle an item

Record the choice, rationale, affected IDs and acceptance example alongside the original reference. Engineering details can be settled by evidence and compatibility tests. Return to the owner for new product trade-offs, sensitive device or data choices and explicitly reserved approvals. Never treat a proposed default as permission to migrate data or connect a service.
