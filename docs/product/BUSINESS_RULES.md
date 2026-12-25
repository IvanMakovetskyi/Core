# Cross-module rules

Each rule applies to every entry point, including worker actions and future offline replay. [Feature requirements](REQUIREMENTS.md) carry the testable examples.

## BR-01 · One confirmed change

Validate the complete selection before applying it. A successful operation publishes one coherent change set and its history. Retrying the same intent has one effect. Undo is a new conditional change through the same validation, persistence and sync rules. A new edit on a dependent record forces review. External messages already delivered cannot be recalled by local undo. Confirm destructive actions, bulk replacements and personal data migration.

## BR-02 · Task state and placement

| Board lane | Compatible state | Meaning |
|---|---|---|
| Backlog | Inbox or Later | Awaiting triage or deliberately deferred |
| Planned | Scheduled | Intended work, possibly awaiting a precise interval |
| Doing | Next | Current actionable work |
| Waiting | Waiting | Blocked or pending a response |
| Completed | Completed | Outcome recorded, duration optional |

Cancellation is a separate outcome. Archival is an independent visibility flag. Preserve the existing defaults on legacy clients. Allow intentional skips between states. A lane move is never proof of actual time. Show any removed future blocks before confirming a transition that would clear them. Reopening records a new event and retains the prior outcome. Keep undated imported completions undated.

## BR-03 · Priority

Urgency runs left to right, Importance bottom to top. Both are integers in [0,100]. Proposed threshold is 50 inclusive on the high side. Low urgency and high importance means Plan it. High/high means Do now. High urgency alone means Hand over. Low/low means Let go. Persist both coordinates and the urgency mode. An automatic deadline policy updates derived urgency only. Preserve manual pins. Preserve legacy quadrant flags until the typed migration supports the new values.

## BR-04 · Plans require consent

Manual overlaps remain legal on every planner. No neighbor displacement on drag or resize. Never convert elapsed plans to actuals automatically. A generated plan has no scheduling effect before the owner inspects and approves its exact changes. Recheck ownership, revision, locks, conflicts and availability at application time. Any changed proposal needs fresh approval. An automation, a template or an Agent grant cannot bypass this. Recurrences previously defined by the owner follow that approved rule. Changes to those rules need explicit scope.

## BR-05 · Series and time

Use an occurrence identity based on series and original local slot including zone and any repeated-hour distinction. A moved occurrence keeps its key. Store exceptions, skips and independent outcomes. Split a series for “this and future” while preserving earlier history. Generate in bounded windows and skip suppressed occurrences on restart. Reminders and task repeats are independent. Acknowledging a reminder cannot complete a task without an explicit completion action.

## BR-06 · Time off and attention

Apply the effective policy at the time of each obligation, then recheck at delivery. A paused obligation produces neither a miss nor a streak penalty. Quiet hours, opt-outs and per-channel settings apply to existing queued work. Manual edits stay available. Distinguish untracked vacation from ineffective time and unknown data. Reporting filters never modify history.

## BR-07 · Evidence and privacy

Every aggregate uses visible, permitted records and carries the calculation version, scope and completeness. Unknown, excluded, disconnected, stale and zero are distinct. Keep proposals, inferred relationships, medical estimates, forecasts and observations distinguishable. Recheck scope for derived values, exports, linked files and AI context as well as direct reads.

## BR-08 · Money and units

Preserve signed integer cents for existing data. New currency support requires explicit units, currency and conversion evidence. A budget reallocation changes limits only. A transfer changes account positions but contributes no net income. Proposed purchases, forecast recurrences and unconfirmed imports never alter posted balances. Keep original source values when a unit changes.

## BR-09 · Portable files

A note is one document even when displayed in several collections. A linked drawing shares a source. A copy has a new identity. Preserve stable links, unfamiliar Markdown, YAML, local-only assets and unresolved conflicts. Missing external content does not imply permission to delete. Disable automatic replacement when the source changed after preview.
