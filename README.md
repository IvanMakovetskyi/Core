# core

Next.js App Router, strict TypeScript, Tailwind and Outfit. With DATABASE_URL configured, start the personal backend below before opening the app on port 3000. Without DATABASE_URL (or with ORBIT_DEMO=1) the app runs a separate IndexedDB demonstration. Existing browser data stays at its original origin and is never uploaded automatically.

```sh
npm ci
npm run dev
```

Open [core](http://localhost:3000). Only the demonstration seeds example records. The approved [Graphite desktop handoff](docs/design/handoffs/app/README.md) defines the design. Each scene uses workspace data. Sample values and the reference clock stay in the design and test fixtures.

## Using the desktop

The bar opens Overview, Quicknote, Tasking, Rings, Calendar, Zettelkasten, Knowledge graph, Drawing, Agent, Projects and goals, Money, Review and Settings. Hover over a navigation icon for its name. Use the centre switch or number keys to change views. The same Graphite interface runs at every width. In narrow windows, scroll across the navigation bar and wide scenes.

- Press **N** to write. Try `gym at 21:15 for 20m` or `12.50 lunch`. Check the detected kind, then press Enter. On Overview, typing starts a draft.
- Press **Ctrl/⌘ K** or **/** to find a record, action or page. **Space** clears the view. **Escape** closes the top layer. **Ctrl/⌘ Z** reverses the latest available change.
- On Overview, use **Alt 1–5** for Money, Week, Goals, Energy and Notes. Use the divider to share space with the day. Arrow keys on a block move it in five-minute steps. Hold Shift to adjust its end. Overlaps are allowed.
- Press a task to edit it, hold to finish it or press Space on its row. Drag cards to plan the week or change their stage. Use Shift with arrows to move cards between columns.
- Sort incoming Quicknotes into tasks, notes, reminders or expenses. In Zettelkasten, use `[[Note title]]` for links. Drawing saves editable paths in notes.
- Agent uses local commands and the existing permissions. Try `briefing`, `search notes design`, `task Buy a notebook` or `open calendar`. Check the proposed change before approving it.
- Settings controls grain, shade, motion, shortcuts and colour. The operating system’s reduced-motion preference takes priority. Set the time zone in Time and permissions in Agent. Use [Data](http://localhost:3000/settings?section=data) for your profile and backups. Older backups retain their appearance fields, which Graphite ignores.
- Open [Money → Book](http://localhost:3000/finance?tab=3) to import transactions. Use signed decimal USD amounts and ISO dates when importing payments. Review duplicates and invalid rows before saving. Post recurring templates manually.
- Export an unencrypted JSON backup in Settings before clearing site data. Restoring replaces the workspace. Keep the same browser profile and origin, including the port, and edit in one tab at a time.

## Checks

```sh
npm run typecheck
npm run lint
npm run build
npm test
```

Tests launch the production build on port 3147 using installed Chrome. For Playwright Chromium run `npx playwright install chromium` and set `ORBIT_BROWSER=chromium`. Playwright writes desktop screenshots under `test-results/graphite/` and responsive views under `test-results/views/`. Use `?tab=2`, `?state=empty`, `?state=loading`, `?state=error` and `?still` to inspect the handoff states. Use `npm start` to serve the production build.

See [implementation status](IMPLEMENTATION_STATUS.md) for boundaries and integration work.

## Personal backend

Use Python 3.12+ with uv. Set DATABASE_URL in the root .env and optionally TELEGRAM_BOT_TOKEN and ADMIN_TELEGRAM_ID. Keep the API on loopback on a trusted single-user computer. Never expose it through a proxy or tunnel. Browser origin checks do not authenticate local processes.

```sh
uv sync
uv run alembic upgrade head
uv run uvicorn backend.api:app --host 127.0.0.1 --port 8741
# Separate terminal, one Telegram poller per bot
uv run python -m backend.worker
uv run python -m pytest backend
```

Use /start in the private admin chat for the button menu. Browse /tasks, /tasks followed by a category or search text, /today, /notes and /rings from any device while the worker is running. Use /cancel to exit a prompt. Reminders also accept a local clock time or YYYY-MM-DD HH:mm. Acknowledge or snooze directly on the Telegram alert. Private admin messages become Quicknotes. Send /task Title or /remind 30m Title (m, h or d) for tasks and one-time reminders. Captions are supported, media downloads are not. Outgoing reminders default to off. Delivery retries after failures and may repeat if a send succeeds just before a crash. Acknowledge in Rings to advance recurring reminders.

## Review your data

- [Tasking](http://localhost:3000/tasks) shows the task list, priorities, week and board. Open a task for its date, deadline, details and focus timer.
- Use [Review](http://localhost:3000/review) for statistics, Sunday planning and the wall.
- With the personal backend connected, manage Telegram delivery under Settings → Notices and Obsidian sync under [Settings → Data](http://localhost:3000/settings?section=data) → Notes vault. Import habits reads selected front matter in Daily/Diary or Daily/Dairy. Diary prose stays in the vault.

## Obsidian

Set ORBIT_VAULT in .env to override the desktop vault path. The API reads the configured directory directly. Use Settings → Data → Notes vault. For desktop commands, copy obsidian/orbit-sync into the vault's .obsidian/plugins and enable core Sync. Run each sync separately or toggle the corresponding two-minute interval in the command palette. Automatic sync starts off.

- Tasks scan the vault for Markdown checkboxes, excluding hidden folders, templates and fenced examples. Daily/Goals/Kanban/*.md provides the board categories. Project checkboxes stay in their original documents. Diary and Notes checkboxes are imported without automatic writeback. New tasks default to Other. The sync exchanges checkbox, title (including inline tags), column, category, ⏳ schedule, 📅 deadline and ✅ completion. App-only fields such as estimates and dependencies remain in PostgreSQL.
- Notes use Notes/**/*.md. The first H1 is the title or the filename supplies it. Edits preserve existing filenames and YAML. New app notes use safe filenames. Attachments, collection changes, structured tags, drawings and review metadata stay in core. Convert a Quicknote to a note to include it.
- Sync compares the last matched state. Resolve simultaneous changes by bringing both copies into agreement. Missing items are reported, never deleted automatically. For cards without block IDs, avoid renaming and moving several similar cards between syncs. File writes check the original bytes and keep local pre-edit copies in .local/vault-history. File operations and PostgreSQL cannot share one atomic commit. Inspect both sides after an interrupted sync.
