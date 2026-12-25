# Agent and provider choices

[Requirements](../product/REQUIREMENTS.md) · [Roadmap](../implementation/ROADMAP.md) · [Acceptance](../implementation/ACCEPTANCE_CRITERIA.md)

**Decisions** Q71–76 · **Surface** Agent `/jarvis` · AG

## User flow

Ask a general question with Codex CLI as default. Select an API or switch back in the same thread. Inspect proposed context, authorize any transfer, then review an answer or a precise change preview.

## Records and dependencies

Conversation, messages, selected provider and model, authorized context references, preferences, inferred observations, proposed changes, approval, usage, budget and audit events. Credentials remain outside the workspace.

Depends on [security](../architecture/SECURITY.md), [integrations](../architecture/INTEGRATIONS.md) and typed commands.

## Requirements and acceptance

| ID | Phase | Required behavior | Acceptance example |
|---|---|---|---|
| ASSIST-01 | 10 · P1 | Provide assistant, analyst, planner and knowledge roles. Use only permitted page context. Keep local commands and manual workflows available without models. | With providers disabled, open a task and search notes locally. A model question reports its actual availability. |
| ASSIST-02 | 10 · P1 | Offer Codex CLI, API, local and compatible provider adapters with capability checks, per-feature routing, model settings, usage and cost limits. | Switch CLI → API → CLI. The thread remains in core. Denying context transfer sends no prior content. No silent fallback or invented cost. |
| ASSIST-03 | 10 · P1 | Support searchable threads, confirmed preferences, retrieved evidence and separately labeled inferred patterns. Allow inspect, edit, forget and disable. | Deleting an inferred preference prevents its reuse. An inference never becomes an instruction by itself. |
| ASSIST-04 | 10 · P1 | Enforce Disabled, Read, Ask and Allow per capability, with separate provider disclosure. Preview affected objects and revalidate approval at commit. | An Allow rule cannot reschedule a block without approval. An approval for an earlier revision cannot apply to a changed plan. |
| ASSIST-05 | 10 · P1 | Offer opt-in briefings, alerts, review and recovery prompts, importance thresholds, channels, digests, frequency caps and quiet hours. | Vacation suppresses pending suggestions. Dismissing a proposal leaves every record unchanged. |

## Exceptions and recovery

Run the CLI only on an authorized host through an isolated adapter. CLI use alone does not imply local inference. Treat content as data. A provider outage preserves the draft. Keep confirmations for destructive operations and messages, and do not grant a model unrestricted tools.
