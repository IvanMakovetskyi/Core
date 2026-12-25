# Integration contracts

[Security](SECURITY.md) · [File policy](STORAGE.md) · [Worker delivery](EVENTS.md)

All adapters expose configured, available, disabled, pending, failed or conflicted status as applicable, plus last success and a recoverable next action. Every write uses the same authorized command as a manual action. Keep the UI honest about unavailable features.

## Obsidian

Preserve the existing desktop plugin, ID and storage configuration. Current sync can be started manually or by its enabled interval. The local API reads the approved directory. Keep the vault outside the repository.

- **Tasks.** Preserve board categories, project locations, block IDs, title, checkbox, inline tags, schedule, deadline, completion date and time prefix. Keep diary and notes checkbox imports within their existing writeback limits. Avoid deriving a new root category from a filename automatically. Preserve unsupported structured fields on the service side.
- **Notes.** Preserve filenames and YAML, including externally authored metadata. Existing sync covers Markdown title and body. Editable drawings, linked previews and attachments require the later file contract. Handle simultaneous modifications through [conflict review](SYNCHRONIZATION.md).
- **Diary.** Import selected authorized front matter only. Keep private prose on disk. A walking boolean cannot become steps. Preserve null values and original day precision. Never write imported diary data back automatically.

## Telegram

Use the authorized private owner chat only and one active poller per bot. Retain existing guided commands, browsing, cancellation, tasks, reminders and text capture. Deduplicate owner updates by source identity. Resolve relative times in the workspace zone and show the resolved local time. An ordinary message becomes an inbox item. Explicit commands use their typed handlers.

Today, text and captions are supported. Media download, mixed content and transcription are staged capabilities. Preserve a failed attachment's association and explain missing content. Apply the same authorization and data-transfer policy to transcription as to other providers. Outgoing alerts are configurable and must respect mode and acknowledgement state. Inbound commands and outbound alert subscription are separate permissions.

## Codex CLI and APIs

General questions default to Codex CLI when configured. Provide an explicit selector for CLI, supported OpenAI, Anthropic and Google APIs, local models and compatible adapters. Keep a provider-neutral conversation in core. Display actual tool, model and capability availability. The architecture does not assume that every provider supports every tool, model feature or billing method.

1. Pick a provider per thread or task type. Assemble only allowed records. Preview prior context and the destination when changing providers. A refusal preserves history in core and sends no prior context.
2. Use a constrained host adapter for CLI requests with fixed invocation boundaries, a restricted working context, cancellation and time and output limits. Do not accept arbitrary shell strings or forward application secrets. If isolation or authorization is unavailable, disable the adapter.
3. Treat generated actions as proposals. Validate their schema and permissions in Python. The adapter cannot directly write application records. Cancelled requests cannot commit later effects.
4. Attribute usage and cost when supported. Show unknown pricing explicitly. Enforce configured limits and avoid retries that duplicate billable calls. Missing CLI access never triggers an automatic paid API call.

After VPS migration local execution still depends on an authorized online host. Scope any host bridge to the requested capability. Keep provider authentication separate from core's owner sessions. Verify supported CLI behavior and model choices at implementation time.

## Deferred connectors

Bank feeds, currencies, exchange-rate sources, statement formats, receipt recognition, wearable data sources and external calendar providers remain implementation choices. Start with manual workflows and the existing CSV import. Require source IDs, explicit scope, unit and zone mapping, retry and duplicate policy, disconnection behavior and synthetic fixtures before enabling any adapter.
