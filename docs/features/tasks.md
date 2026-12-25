# Tasks and priorities

[Requirements](../product/REQUIREMENTS.md) · [Roadmap](../implementation/ROADMAP.md) · [Acceptance](../implementation/ACCEPTANCE_CRITERIA.md)

**Decisions** Q17–18, Q24, Q32–34, Q37–38, Q43 · **Surface** Tasking `/tasks` · TK, plus shared task sheet

## User flow

Create from Write, QuickNote or a project. Triage from Inbox. Organize in list, matrix, week or board. Schedule one or more blocks. Start work or complete directly. Inspect history, reopen or archive. Retain archive, timeline, statistics and focus history.

## Records and dependencies

Task ID, title, Markdown details, life category and subcategory, project, goal links, tags, notes, attachments, subtasks, blocking edges, estimate, scheduled date, deadline, priority values, state and revision. Blocks, reminders, actuals and past changes have their own identities.

Depends on [projects](projects.md), [goals](goals.md) for optional links and [business rules](../product/BUSINESS_RULES.md).

## Requirements and acceptance

| ID | Phase | Required behavior | Acceptance example |
|---|---|---|---|
| TASK-01 | 2 · P0 | Accept a title alone. Inherit editable project defaults. Show unresolved category separately. | Create “Read” before choosing a project. Save, reopen, add a checklist and a file without losing the title. |
| TASK-02 | 2 · P0 | Support Inbox, Later, Scheduled, Next, Waiting, Completed and Cancelled. Archive independently. Allow direct transitions. | Move Waiting to Doing, then cancel and archive. It appears in history, contributes no completions and can be restored. |
| TASK-03 | 2 · P0 | Persist exact integer Urgency on x and Importance on y, 0–100 inclusive. Allow deadline-based automatic urgency or manual pinning. | Drop at (83,62), reload and move by keyboard. The saved coordinates survive. A deadline edit leaves pinned urgency unchanged. |
| TASK-04 | 2 · P0 | Reject self-dependencies and indirect cycles. Surface blocked work and the blocking tasks. | With B blocked by A, adding the reverse edge fails without changing either task. |
| TASK-05 | 2 · P0 | Generate independent recurring occurrences with exceptions. Edit one, this and future, or all. Preserve outcomes. | Skip Saturday, postpone next Saturday and rename future instances. Regeneration duplicates none and retains both exceptions. |
| TASK-06 | 3 · P0 | At completion offer tracked time, quick duration, custom interval, planned interval, timeline selection or no time. Allow bypass. | Reusing an existing interval adds no duplicate minutes. Completing without time stamps completion only. Reopening retains history. |
| TASK-07 | 3 · P0 | Offer batch evening reconciliation and optional explicit rollover rules. Preserve the original plan and postponement reason. | Leave two tasks unfinished. Move only one to tomorrow. The other remains available without occupying tomorrow. |

## Exceptions and recovery

Keep automatic urgency and manual coordinates distinguishable. A drop switches urgency to manual. A quick duration needs a confirmed placement before it fills a gap. An unlinked timer needs explicit attribution. Show missing prerequisites before suggesting scheduling. Never silently treat a skipped occurrence as done.
