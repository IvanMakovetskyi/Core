# ORBIT implementation

- [x] Inspect workspace and preserve source reference
- [x] Foundation and storage
- [x] Daily operations and scheduling
- [x] Knowledge, graph and recall
- [x] Finance, review and context
- [x] Commands, automations and settings
- [x] Integration and browser verification

## Workspace features

- Mission Control shows orbital life areas, a daily briefing, priorities, workload, agenda, goals, shortcuts and focus heatmap. Alex is an editable example profile.
- Quicknote supports files, links, pasted images, audio, filters and bulk conversions. Telegram demo records are confined to IndexedDB. Tasking includes subtasks, dependencies, board, matrix, timeline and goal/project context. Auto urgency uses a two-day deadline window.
- Rings supports one-time, daily, weekday, weekly and monthly schedules, task-open conditions, ten-minute snooze and history. The next occurrence advances on acknowledgment. Calendar shows the current reminder occurrence, scheduled tasks, blocks and recorded focus. Free time excludes overlapping reservations from 08:00 to 22:00.
- Knowledge includes editable collections, reference illustrations, Markdown, images, drawing strokes, spaced review, links, backlinks and a live SVG graph. Recall uses simple intervals. The graph uses deterministic positions. Large clusters can overlap. Markdown is text interchange. Use a complete backup to preserve drawings and attachments.
- Money Flow uses signed integer USD cents, manual recurring templates, monthly budgets, trends and CSV mapping. Duplicate checks use date, normalized description and amount. Review compares task, note and focus activity, supports planning and stores decisions.
- JARVIS has a deterministic command registry, permission checks, approvals, history and local memory. The waveform is decorative. Recordings are saved in the workspace without transcription. Explicit automation rules can log, add tasks or create reminders on capture, completion or focus finish. Settings manages preferences and full JSON replacement.

## Boundaries and next steps

The demo uses IndexedDB. With DATABASE_URL, the same typed boundary loads PostgreSQL and checks for external edits every 12 seconds while idle. A stale write fails visibly and keeps the in-memory draft available for export. Writes are serialized within one tab. Concurrent tab conflict resolution, incremental synchronization and large-library performance tuning remain open. Backups are unencrypted and browser storage is subject to quota and eviction. Instant timestamps are UTC. Calendar dates and the ledger use date-only values.

- Settings shows Telegram worker health and controls outgoing reminder delivery independently of in-app alerts. Google Calendar, bank connections and model inference still need connectors.
- Browser coverage uses Chrome at desktop and mobile viewport sizes with a simulated recording device. Physical microphone behavior, other browsers and real touch input remain unverified.

## Verification

TypeScript, zero-warning ESLint and the production build passed. All 22 Playwright tests passed, including all 11 routes at 1440 and 390 pixels. Chrome also loaded the PostgreSQL workspace and its charts at both widths. The Python suite checks admin filtering, dates, conflicts, Markdown round trips, diary parsing and validation.

## Personal backend

FastAPI validates the workspace with Pydantic. SQLAlchemy and Alembic persist tasks, subtasks and reminders in separate typed PostgreSQL tables. Other workspace fields share a revisioned JSONB row. A single transaction covers all four tables. Worker state is private. The Telegram worker accepts private admin text and captions, /note, /task and /remind 15m messages. The admin chat has a scoped command menu, guided prompts, paginated task review and Ring acknowledgment and snooze controls. Telegram delivery is controlled in Integrations. Due reminders use the same inline button format as command replies. The worker records the latest Telegram acceptance receipt separately from in-app alerts. This is a loopback service for one trusted OS user. It has no public authentication or tenant isolation.

Task sync reads Kanban category files and columns, preserves block IDs, imports completion dates as calendar dates and tracks checked cards without dates separately. Matching uses block IDs, card content, unique titles and finally board position. Concurrent edits and missing counterparts are reported. No automatic deletion. The sync service keeps pre-edit copies under ignored .local/vault-history.

Obsidian desktop commands and the web integration panel run separate task and Markdown note syncs. Automatic intervals are opt-in. Note title and body are synchronized. YAML remains on disk.

Review → Habits shows selectable diary dates and months, self-perception, sleep, recorded habit ratios and day details. Import habits reads front matter only from Daily/Diary (fallback Daily/Dairy). Missing values remain unknown. The importer never writes diary files.

Tasking → Archive lists completed tasks with search, filters and reopening. Active task lists and project task rows exclude completed records. Tasking → Statistics derives all-time streaks, dated completions and active-day averages, week totals and tags, category progress and a selectable annual heatmap from current records. Dated cards are independent of profile time zone. Only timed app completions are converted.

Sync also checks for an already-written app card or identical Markdown after an interrupted export. Explicit task statuses survive round trips through scheduled Kanban columns.

Vault task import now also covers ordinary Markdown checkboxes, skipping templates, hidden folders and fenced code. Project files retain their paths. The task connector can exclude whole project directories and standalone Kanban links to them while leaving the original Markdown in place. Sync patches matching project and root checkboxes in place. Daily and Notes checkboxes are import-only to avoid overwriting diary or note content. Tasking → Timeline displays editable local time ranges from leading HH:mm - HH:mm text, including overnight intervals. A lone leading start time uses the task estimate. Scheduled intervals are stored as UTC. A planner time edit saves the revision in PostgreSQL and updates only the matching Obsidian checkbox. Concurrent or ambiguous Markdown edits leave the database save intact and show a sync warning. Calendar Day, Week and Month display open timed tasks and optional completed history. Use Jump to a task to scroll to a timed block. Drag and resize open blocks in Day, Week and the task timeline. Arrow keys move the block, Shift adjusts its end and Alt adjusts its start. Changes snap to five-minute increments. The upcoming agenda stays open-only. Day, Week and today's Tasking timeline mark the current local time. Calendar availability merges overlapping blocks. Untimed cards remain untimed.

Connected task history and diary views start October 1, 2026. Older records stay in PostgreSQL and full backups. Period presets, custom date ranges, daily markers and chart averages support review. Habit charts show routine, silence, walking, desire, sleep and self-perception.

The app uses the supplied logo and lets you select Phosphor duotone or Lucide outline icons and Outfit, Space Grotesk or Manrope in Appearance. The lightning button opens task, capture, event and reminder actions. Motion responds to interface preferences and system reduced motion.
