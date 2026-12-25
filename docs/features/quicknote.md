# QuickNote and capture

[Requirements](../product/REQUIREMENTS.md) · [Roadmap](../implementation/ROADMAP.md) · [Acceptance](../implementation/ACCEPTANCE_CRITERIA.md)

**Decisions** Q5–7, Q16, Q46–47 · **Surface** QuickNote `/inbox` · QN, Write and Telegram

## User flow

Send an ordinary Telegram message or use Write. Save immediately, then review a suggestion. Edit, split into multiple drafts, combine sources or append to an existing record. Confirm the selected outputs and revisit them through the original.

## Records and dependencies

Keep original content, editable draft, source, received and authored times, file references, state, source delivery ID and a many-to-many result map with conversion IDs.

Depends on [integrations](../architecture/INTEGRATIONS.md), attachment storage and destination commands.

## Requirements and acceptance

| ID | Phase | Required behavior | Acceptance example |
|---|---|---|---|
| CAP-01 | 4 · P0 | Default ordinary messages to unprocessed. Allow explicit commands and a chosen quick-add type to bypass triage. Preserve originals. | Deliver a text message twice with one Telegram update ID. One inbox item exists. A deliberate second message with new identity is kept. |
| CAP-02 | 4 · P0 | Support desktop text, links, clipboard, images, documents and recordings with mixed content. Expose capabilities per source. | A caption and attachment remain together on conversion to a task. A failed upload keeps the draft and offers retry. |
| CAP-03 | 4 · P0 | Process to tasks, reminders, notes or expenses. Support splitting, merging, existing destinations, bulk sorting, archive and undo. | Split a gym plan and intended purchase. Create two tasks without posting the expected expense. Undo restores the inbox. |
| CAP-04 | 4 · P0 | Retain result identities on return to sorting. Reconcile previous outputs before creating more. | Reopen a processed item, amend its task, then confirm. Only one task exists. |
| CAP-05 | 6 · P1 | Support quick sketches and reusable illustration references. | A sketch can be linked into a note while remaining editable. |
| CAP-06 | 13 · P2 | Optimize phone capture and extend supported channels to voice, video, location and mixed files with explicit permissions. | Decline location or microphone access. Text capture remains usable and no synthetic attachment appears. |

## Exceptions and recovery

Preserve source identity if extraction fails. Retry a missing attachment separately from the message. If a result was edited after conversion, undo presents a conflict instead of deleting later work. Financial posting always requires an actual purchase.
