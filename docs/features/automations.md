# Automation builder

[Requirements](../product/REQUIREMENTS.md) · [Roadmap](../implementation/ROADMAP.md) · [Acceptance](../implementation/ACCEPTANCE_CRITERIA.md)

**Decisions** Q73, Q75–76 · **Surface** Agent Automations `/jarvis` · AG and background workers

## User flow

Build a Sunday trigger, check mode, gather open work, prepare priorities, request approval for delivery and open a routine. Simulate it against sample inputs. Enable only after inspecting the effect.

## Records and dependencies

Versioned workflow, trigger, condition tree, branches, actions, run ID, step attempts, due times, lineage, approval and redacted results.

Depends on [events](../architecture/EVENTS.md), [permissions](../architecture/SECURITY.md) and mode policy.

## Requirements and acceptance

| ID | Phase | Required behavior | Acceptance example |
|---|---|---|---|
| AUTO-01 | 10 · P1 | Support time, events, completions and thresholds, AND/OR branches, conditions, create/update, calculations, proposals, notifications, optional AI, delays, retries and cooldowns. | A disabled rule produces no work. A test explains selected branches and produces zero real external or record changes. |
| AUTO-02 | 10 · P1 | Run on the host independent of the browser. Persist step state and resume waits safely across restarts. | Restart during approval. The same pending step resumes with no duplicate task or delivery. |
| AUTO-03 | 10 · P1 | Authorize each step and its context, recheck current mode and prevent cycles, runaway fan-out and stale approvals. | A rule creating its own trigger stops with a visible reason. An approved plan changed meanwhile must be reviewed again. |
| AUTO-04 | 10 · P1 | Keep execution history and support pause, cancel, scoped retry and failure diagnosis. | A failed send can be retried without rerunning successful classification. Cancellation removes pending work but preserves receipts. |

## Exceptions and recovery

Prefer explicit rules over guessed instructions. A preauthorized reminder subscription covers only that configured channel and purpose. New outbound messages, financial mutations and plan edits require the applicable confirmation. Do not claim that sent messages can be undone.
