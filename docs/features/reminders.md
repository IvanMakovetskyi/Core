# Reminders and notifications

[Requirements](../product/REQUIREMENTS.md) · [Roadmap](../implementation/ROADMAP.md) · [Acceptance](../implementation/ACCEPTANCE_CRITERIA.md)

**Decisions** Q21, Q34, Q44, Q76 · **Surface** Rings `/reminders` · RG, worker and Telegram

## User flow

Set a time or link a reminder to a commitment. Preview occurrences. At due time check the latest condition and applicable mode. Offer acknowledge, snooze, dismiss, reschedule or explicitly complete a linked task.

## Records and dependencies

Reminder rule, local anchor and zone, optional task or event condition, occurrence, channel attempts, provider receipt, snooze and acknowledgement. Keep each occurrence separate from its task.

Depends on [events and jobs](../architecture/EVENTS.md), task state and delivery policy.

## Requirements and acceptance

| ID | Phase | Required behavior | Acceptance example |
|---|---|---|---|
| REM-01 | 4 · P0 | Support absolute, relative, event and deadline offsets, unfinished conditions, intervals, selected weekdays, monthly rules, yearly dates and bounded escalation until acknowledged. | Move an event. Its pending offset follows the new time. A completed linked task suppresses the conditional alert. |
| REM-02 | 4 · P0 | Deliver in-app and through configured Telegram. Keep occurrence history and deduplicate attempts per channel. Respect quiet hours and user priorities. | Acknowledge from Telegram while the app is closed. Reopening shows one acknowledgement and the next eligible occurrence. |
| REM-03 | 4 · P0 | Separate acknowledgement from completion. Recheck eligibility at send and after snooze. Handle late jobs after restart. | Acknowledging leaves the task open. Completing it during snooze prevents the conditional resend. |
| REM-04 | 5 · P0 | Apply mode restrictions before dispatch, including already queued escalations. | Enter Vacation just before delivery. No routine prompt leaks through or floods the inbox on return. |
| REM-05 | 12 · P2 | Add native desktop delivery when supported and permitted. | Revoking permission disables that channel without losing the occurrence. |
| REM-06 | 13 · P2 | Add phone notifications and quick actions with the same occurrence identity. | Two devices acting on one alert produce one terminal outcome. |

## Exceptions and recovery

Do not report acceptance by a provider as a human response. Surface uncertain delivery after a lost receipt. Limit retries, keep a manual resolution path and avoid promising reliable dispatch while the PC is asleep. See [open decisions](../product/OPEN_QUESTIONS.md) for late-send policy.
